// Chapter 15. Each world is built and averaged over: lists of equally likely cases, tables of joint probabilities, or fine grids.
// Line order in best-guess[2] is by reading; its claim is checked on an example.
import { assert, range, add, close, area, C, sameClaims, ordered, tuples } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-7) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
const two = (q, a, b, tol = 1e-7) => { assert.ok(Math.abs(q.fields[0].answer - a) < tol && Math.abs(q.fields[1].answer - b) < tol, `${q.ask}: ${a}, ${b}`); return true; };
const mean = (a) => add(a) / a.length, cov = (a, b) => { const p = mean(a), q = mean(b); return mean(a.map((x, i) => (x - p) * (b[i] - q))); }, vr = (a) => cov(a, a);
const lowest = (f, a, b) => { for (let i = 0; i < 120; i++) { const p = a + (b - a) / 3, q = b - (b - a) / 3; f(p) < f(q) ? (b = q) : (a = p); } return (a + b) / 2; };
const grid = (n) => range(0, n - 1).map((i) => (i + 0.5) / n);
/** Mean and variance of a list of [value, weight]. */
const mv = (L) => { const w = add(L.map((t) => t[1])), m = add(L.map((t) => t[0] * t[1])) / w; return [m, add(L.map((t) => (t[0] - m) ** 2 * t[1])) / w]; };
const pois = (l, top) => { const p = [Math.exp(-l)]; for (let i = 1; i <= top; i++) p.push((p[i - 1] * l) / i); return p; };
/** Counts that are Poisson given a rate drawn from [rate, weight]. */
const mixed = (rates, top) => mv(rates.flatMap(([l, w]) => pois(l, top).map((p, n) => [n, p * w])));
const read = (s) => s.replace(/\\frac\{(\w+)\}\{(\w+)\}/g, '($1/$2)').replace(/([XS])\^2/g, '$1*$1').replace(/(\d|\))([XS])/g, '$1*$2').replace(/^-(.*)$/, '0-$1');
const worth = (s, X, S) => { const t = read(s).split(/([-+])/).map((x) => x.trim()); let v = 0, g = 1; t.forEach((x) => { if (x === '+') g = 1; else if (x === '-') g = -1; else v += g * x.replace(/[()]/g, '').split('*').reduce((p, f) => p * f.split('/').map((u) => (u === 'X' ? X : u === 'S' ? S : Number(u))).reduce((a, b) => a / b), 1); }); return v; };

export default {
  'averages-of-averages': [
    (q) => { const { M, m0 } = q.data, G = M.map((row) => row.flatMap((n, y) => Array(n).fill(y))), all = G.flat(), cond = G.flatMap((g) => g.map(() => mean(g))); return sameClaims(q, (s) => ({ m1: mean(G[1]), EY: mean(all), P: cond.filter((x) => close(x, m0)).length / all.length, num: false, v0: vr(G[0]), bet: vr(cond) })[s]); },
    (q) => { const { kind, a, b, m, mu, v, G, x, y } = q.data; if (kind === 'share') return is({ kind: 'num', answer: val(q) * a + (1 - val(q)) * b, ask: q.ask }, m); if (kind === 'lin') { const X = [1, 1, -1, -1].map((s) => mu + s * Math.sqrt(v)), Y = X.map((t, i) => a * t + b + (i % 2 ? 3 : -3)); return two(q, mean(Y), cov(X, Y)); } return close((G[0] * x + G[1] * y + G[2] * q.answer) / add(G), m, 1e-7); },
    (q) => { const { kind, s, q: p, L, k } = q.data; if (kind === 'bin') { const J = range(1, s).flatMap((x) => range(0, x).map((y) => [x, y, (C(x, y) * p ** y * (1 - p) ** (x - y)) / s])), E = (f) => add(J.map((t) => t[2] * f(t[0], t[1]))); return is(q, E((x, y) => x * y) - E((x) => x) * E((x, y) => y)); } if (kind === 'unif') return is(q, area((x) => (x ? area((y) => (x * y) / (k * x) / L, 0, k * x, 8) : 0), 0, L, 100)); const e1 = area((u) => u, 0, 1, 10), e2 = area((u) => u * u, 0, 1, 10); let a = L, b = L * L; range(1, k).forEach(() => { a *= e1; b *= e2; }); return is(q, b - a * a, 1e-6); },
  ],
  'known-and-unknown': [
    (q) => {
      const { s, a } = q.data, all = tuples(range(1, s), 2), given = (key, f) => { const o = {}; all.forEach(([x, y]) => { const k = key(x, y); (o[k] ??= []).push(f(x, y)); }); return o; }, X = (x) => x, S = (x, y) => x + y, what = { XS: [S, X], SX: [X, S], XY: [X, (x, y) => x * y], X2: [X, (x) => x * x], VS: [X, S, vr], D: [S, (x, y) => a * x - a * y], Yind: [X, (x, y) => y], lin: [X, (x, y) => a * (x + y)] };
      return sameClaims(q, (name) => { const [n, u = '\\frac{S}{2}'] = name.split('|'), [key, f, stat = mean] = what[n], o = given(key, f); return Object.entries(o).every(([k, l]) => { const known = Number(k), onS = key === S; if (onS ? /X/.test(u) : /S/.test(u)) return false; return close(stat(l), worth(u, known, known), 1e-7); }); });
    },
    // With Poisson parts a known total is shared out like independent throws, so means can be summed term by term.
    (q) => { const { kind, n, k, s, a, b, mu, extra } = q.data, part = (p) => { let m = 0, w = (1 - p) ** s; for (let j = 0; j <= s; j++) { m += j * w; w *= ((s - j) / (j + 1)) * (p / (1 - p)); } return m; }; return is(q, kind === 'part' ? part(k / n) : kind === 'mix' ? (a + b) * part(1 / n) : part(1 / n) + extra * mu, 1e-6); },
    (q) => { const { a, b, mu, v, L, k, version } = q.data, bad = q.bad < 0 ? '' : q.lines[q.bad]; if (version === 0) { const X = [Math.sqrt(v), -Math.sqrt(v)]; return q.bad === -1 && close(cov(X, X.map((x) => a * x + b)), a * v, 1e-7) && q.claim.includes(`= ${a * v}$`); } if (version === 1) { const X = [mu / 2, 1.5 * mu]; return !close(mean(X.map((x) => a + b / x)), (a * mu + b) / mu) && /E\[Y\]\}\{E\[X\]/.test(bad); } if (version === 2) { const e2 = area((x) => (k * k * x * x) / 3 / L, 0, L, 50), e1 = area((x) => (k * x) / 2 / L, 0, L, 50), t = 7 * k * k * L * L; assert.ok(close(e2 - e1 * e1, t / 144, 1e-6)); return /average of the variances/.test(bad) && (t % 144 > 0 || q.steps.join().includes(`total of $${t / 144}$`)); } const P = range(1, 2 * L - 1).map((x) => x * (2 * L - x)); return !close(mean(P), L * L, 1e-6) && bad.includes('\\times') && q.bad === 2; },
  ],
  'seeing-and-doing': [
    null,
    (q) => { const { A, B } = q.data.D, who = [0, 1].flatMap((g) => Array(A[g][1] + B[g][1]).fill(g)); return two(q, ...[A, B].map((G) => 100 * mean(who.map((g) => G[g][0] / G[g][1]))), 1e-6); },
    (q) => { const { a, b, w } = q.data, x = val(q), A = (s) => s * a[0] + (1 - s) * a[1], B = (w * b[0] + (100 - w) * b[1]) / 100; return close(A(x), B, 1e-6) && A(x + 0.01) > B && A(x - 0.01) < B; },
  ],
  'best-guess': [
    (q) => { const { ms, v, k } = q.data, P = ms.flatMap((m, x) => [[x, m + Math.sqrt(v)], [x, m - Math.sqrt(v)]]), cost = (f) => mean(P.map(([x, y]) => (y - f(x)) ** 2)), free = (b) => vr(P.map(([x, y]) => y - b * x)), b = lowest(free, -30, 30), c = lowest((t) => cost(() => t), -30, 30), slices = [0, 1, 2].map((x) => lowest((t) => add(P.filter((p) => p[0] === x).map((p) => (p[1] - t) ** 2)), -30, 30)); return sameClaims(q, (s) => ({ best: cost((x) => slices[x]), const: cost(() => c), line: free(b), slope: b, fix: cost(() => k), share: 1 - cost((x) => slices[x]) / cost(() => c) })[s], 1e-5); },
    (q) => { const { kind, L, c, d, t } = q.data, xs = grid(1500).map((u) => u * L), ys = xs.map((x) => c * x * x + d), b = cov(xs, ys) / vr(xs), a = mean(ys) - b * mean(xs); return kind === 'line' ? two(q, a, b, 2e-3) : kind === 'cost' ? is(q, vr(ys.map((y, i) => y - b * xs[i])), 1e-4) : is(q, c * t * t + d); },
    (q) => { const { v, w } = q.data, all = tuples([1, -1], 3); return ordered(q, close(mean(all.map(([a, b, e]) => (a + Math.sqrt(v) * e - (a + Math.sqrt(w) * b)) ** 2)), v + w, 1e-7) && q.claim.includes(String(v + w))); },
  ],
  'random-parameters': [
    null,
    (q) => { const { kind, L, q: p, d } = q.data, N = pois(L, Math.ceil(L + 11 * Math.sqrt(L) + 12)), J = N.flatMap((w, n) => { const row = []; let t = (1 - p) ** n; for (let k = 0; k <= n; k++) { row.push([n, k, w * t]); t *= ((n - k) / (k + 1)) * (p / (1 - p)); } return row; }), E = (f) => add(J.map((t) => t[2] * f(t[0], t[1]))); if (kind === 'back') { const s = J.filter((t) => t[1] === d); return is(q, add(s.map((t) => t[0] * t[2])) / add(s.map((t) => t[2])), 1e-5); } const cv = E((n, k) => n * k) - E((n) => n) * E((n, k) => k), vk = E((n, k) => k * k) - E((n, k) => k) ** 2, vn = E((n) => n * n) - E((n) => n) ** 2; return is(q, kind === 'cov' ? cv : (cv * cv) / vn / vk, 1e-5); },
    (q) => { const { kind, n, p, q: s, a, b } = q.data; if (kind === 'coins') return is(q, mv([p, s].flatMap((t) => range(0, n).map((k) => [k, C(n, k) * t ** k * (1 - t) ** (n - k)])))[1], 1e-7); return is(q, mixed(grid(300).map((u) => [n * u, u ** (a - 1) * (1 - u) ** (b - 1)]), 80)[1], 2e-3); },
  ],
};
