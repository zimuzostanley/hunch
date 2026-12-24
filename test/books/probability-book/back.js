// The checks for site/books/probability-book/back.js: one for each level, in the same order.
import assert from 'node:assert/strict';

const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), add = (xs) => xs.reduce((a, b) => a + b, 0);
const C = (n, k) => { if (k < 0 || k > n) return 0; let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; };
const hcf = (a, b) => (b ? hcf(b, a % b) : Math.abs(a));
const area = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = 0; for (let i = 0; i <= n; i++) s += f(a + i * h) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); return (s * h) / 3; };
const middle = (f, a, b, n = 20000) => { const h = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h); return s * h; };
const bell = (x, m = 0, v = 1) => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v), Phi = (z) => 0.5 + area(bell, 0, z, 400);
const overBell = (f, m = 0, v = 1) => area((x) => f(x) * bell(x, m, v), m - 12 * Math.sqrt(v), m + 12 * Math.sqrt(v));
const peak = (f, lo, hi) => { for (let i = 0; i < 200; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (f(a) < f(b)) lo = a; else hi = b; } return (lo + hi) / 2; };
const solve = (A, b) => { const n = b.length, M = A.map((row, i) => [...row, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let i = c; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; [M[c], M[p]] = [M[p], M[c]]; for (let i = 0; i < n; i++) if (i !== c && M[i][c]) { const f = M[i][c] / M[c][c]; for (let j = c; j <= n; j++) M[i][j] -= f * M[c][j]; } } return M.map((row, i) => row[n] / row[i]); };
const absorb = (P, ends, cost) => { const n = P.length; return solve(P.map((row, i) => row.map((p, j) => (i in ends ? +(i === j) : (i === j ? 1 : 0) - p))), range(0, n - 1).map((i) => (i in ends ? ends[i] : cost))); };
const walkP = (N, p, stay = 0) => range(0, N).map((i) => range(0, N).map((j) => (j === i + 1 ? (1 - stay) * p : j === i - 1 ? (1 - stay) * (1 - p) : j === i ? stay : 0)));
const ruin = (N, i, p) => { let v = Array(N + 1).fill(0), top = 0, t = 0, left = 1; v[i] = 1; while (left > 1e-11) { t += left; const w = Array(N + 1).fill(0); for (let k = 1; k < N; k++) { w[k + 1] += p * v[k]; w[k - 1] += (1 - p) * v[k]; } top += w[N]; w[N] = w[0] = 0; v = w; left = add(v); } return [top, t]; };
const spread = (d) => { const m = add(d.map(([x, p]) => x * p)); return [m, add(d.map(([x, p]) => p * (x - m) ** 2))]; };
const tosses = (n, p) => { let v = [1]; for (let i = 0; i < n; i++) { const w = Array(v.length + 1).fill(0); v.forEach((x, k) => { w[k] += x * (1 - p); w[k + 1] += x * p; }); v = w; } return v; };
const law = (d) => {
  if (d.t === 'bin') return tosses(d.n, d.p).map((p, k) => [k, p]);
  if (d.t === 'hyp') { let v = { 0: 1 }; for (let i = 0; i < d.n; i++) { const w = {}; for (const k in v) { const p = (d.K - k) / (d.N - i); w[k] = (w[k] ?? 0) + v[k] * (1 - p); w[+k + 1] = (w[+k + 1] ?? 0) + v[k] * p; } v = w; } return Object.entries(v).map(([k, p]) => [+k, p]); }
  let v = Array(d.k).fill(0); v[0] = 1; const out = []; for (let t = 1; add(v) > 1e-13; t++) { out.push([t, v[d.k - 1] * d.p]); v = v.map((x, i) => x * (1 - d.p) + (i ? v[i - 1] * d.p : 0)); } return out;
};
const step = (v, P) => P[0].map((_, j) => add(v.map((x, i) => x * P[i][j])));
const plain = (s) => s.replace(/\\[dt]?frac\{(-?\d+)\}\{(\d+)\}/g, (_, a, b) => `${a / b}`);
const nums = (q) => (plain(q.ask).match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
const got = (q, re) => { const m = plain(q.ask).match(re); assert.ok(m, `${re} not found in ${plain(q.ask)}`); return m.slice(1).map((x) => (x !== undefined && x !== '' && !Number.isNaN(Number(x)) ? Number(x) : x)); };
const fn = (tex, x = 'x') => {
  let s = plain(tex).replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\left|\\right|\\,/g, '').replace(/\\cdot/g, '*').replace(/\{/g, '(').replace(/\}/g, ')').replace(/\be\b|e(?=\^)/g, 'E').replace(/\^/g, '**');
  s = s.replace(new RegExp(`([\\d${x})])\\s*(?=[${x}(E])`, 'g'), '$1*'); if (s.trim().startsWith('-')) s = `0 ${s.trim()}`; return new Function(x, 'E', `return ${s}`) && ((f) => (v) => f(v, Math.E))(new Function(x, 'E', `return ${s}`));
};
const rows = (q) => q.show.table.rows.map((row) => row.map((x) => { const m = String(x).match(/^\$?\\frac\{(\d+)\}\{(\d+)\}\$?$/); return m ? m[1] / m[2] : Number.isNaN(Number(x)) ? x : Number(x); }));
const matrix = (q) => rows(q).map((row) => row.slice(1));
const NTH = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5 }, TIMES = { once: 1, twice: 2, 'three times': 3 };
const answer = (q) => (q.kind === 'num' ? [q.answer] : q.fields[0].label === 'Numerator' ? [q.fields[0].answer / q.fields[1].answer] : q.fields.map((f) => f.answer));
const logSlopes = (G, x0, h = 1e-4) => { const [a, b, c] = [x0 - h, x0, x0 + h].map((x) => Math.log(G(x))); return [(c - a) / (2 * h), (c - 2 * b + a) / (h * h)]; };
const memo = (f) => { const seen = new Map(); return (...a) => { const k = a.join(); if (!seen.has(k)) seen.set(k, f(...a)); return seen.get(k); }; };
const runsMean = memo((a, b, last) => (a + b === 0 ? 0 : (a ? (a / (a + b)) * (runsMean(a - 1, b, 1) + (last !== 1)) : 0) + (b ? (b / (a + b)) * (runsMean(a, b - 1, 2) + (last !== 2)) : 0)));
const race = (a, b, p) => (a <= 0 ? 1 : b <= 0 ? 0 : p * race(a - 1, b, p) + (1 - p) * race(a, b - 1, p));
const smallest = (ok, from = 1) => { let n = from; while (!ok(n)) n++; return n; };

export default {
  'at-least-one': [
    (q) => { const [p, t] = nums(q); return smallest((n) => 1 - (1 - p) ** n > t); },
  ],
  'fair-shares': [
    (q) => { const [N, x, y, pot] = nums(q); return pot * race(N - x, N - y, 0.5); },
  ],
  'dutch-book': [
    (q) => { const [k, S, ...cost] = nums(q); assert.equal(cost.length, k); const sure = (side) => Math.min(...range(1, k).map((won) => add(cost.map((c, i) => side * ((i + 1 === won ? S : 0) - c))))); return Math.max(sure(1), sure(-1)); },
  ],
  'stars-bars': [
    (q) => { const k = got(q, /= (\d+)\$/)[0], low = [...q.ask.matchAll(/\\ge (\d+)/g)].map((m) => +m[1]), go = (i, left) => (i === low.length - 1 ? +(left >= low[i]) : add(range(low[i], left).map((x) => go(i + 1, left - x)))); return go(0, k); },
  ],
  'committees': [
    (q) => { const [k, a, b, lo, least] = nums(q); return add(range(0, k).map((i) => (i >= lo && k - i >= least ? C(a, i) * C(b, k - i) : 0))); },
  ],
  'inclusion-exclusion': [
    (q) => { const [, N, a, b] = nums(q); return range(1, N).filter((x) => x % a === 0 || x % b === 0).length; },
  ],
  'event-algebra': [
    (q) => { const [a, b, w] = nums(q), both = a + b + w - 1; return /exactly one/.test(q.ask) ? a + b - 2 * both : /but B does not/.test(q.ask) ? a - both : /fails to happen/.test(q.ask) ? 1 - both : /B happens or A does not/.test(q.ask) ? 1 - (a - both) : null; },
  ],
  'probability-bounds': [
    (q) => { const [a, b] = nums(q).map((x) => Math.round(100 * x)), or = q.ask.includes('\\cup'), can = range(0, 100).filter((x) => x <= a && x <= b && a + b - x <= 100).map((x) => (or ? a + b - x : x) / 100); return [Math.min(...can), Math.max(...can)]; },
  ],
  'conditioning': [
    (q) => { const [p, m] = nums(q); let n = 0, k = 0; for (let z = 0; z < 16; z++) { const [w1, x1, w2, x2] = [z & 1, z & 2, z & 4, z & 8].map(Boolean), pr = (w1 ? p : 1 - p) * (w2 ? p : 1 - p) * (x1 ? m : 1 - m) * (x2 ? m : 1 - m); if ((w1 && x1) || (w2 && x2)) { n += pr; if (w1 && w2) k += pr; } } return k / n; },
  ],
  'total-probability': [
    (q) => { const [, a, b, , c, d] = nums(q); let hit = 0; for (let i = 0; i < a + b; i++) for (let j = 0; j < c + d + 1; j++) if (j < c || (j === c + d && i < a)) hit++; return hit / ((a + b) * (c + d + 1)); },
  ],
  'independence': [
    (q) => { const [a, u] = nums(q); return q.ask.includes('\\cup') ? (u - a) / (1 - a) : /B does not/.test(q.ask) ? 1 - u / a : (u - a) / (1 - 2 * a); },
  ],
  'bayes': [
    (q) => { const n = nums(q), i = 'ABC'.indexOf(q.ask.match(/that machine (.)/)[1]); return (n[i] * n[i + 3]) / add([0, 1, 2].map((j) => n[j] * n[j + 3])); },
  ],
  'monty-hall': [
    (q) => { const [a, b] = got(q, /ratio (\d+) : (\d+) : (\d+)/), two = /behind door 2\?/.test(q.ask), w = [a * 0.5, b]; return w[two ? 1 : 0] / add(w); },
  ],
  'reading-cdf': [
    (q) => { const [, lo, l, h, hi] = q.ask.match(/P\((-?\d+) (\\le|<) X (\\le|<) (-?\d+)\)/); let before = 0, t = 0; for (const [x, F] of rows(q)) { if ((l === '<' ? x > +lo : x >= +lo) && (h === '<' ? x < +hi : x <= +hi)) t += F - before; before = F; } return t; },
  ],
  'which-model': [
    (q) => spread(law(q.data))[1],
  ],
  'discrete-links': [
    (q) => { const v = tosses(q.data.n, answer(q)[0]); return Math.abs(v[q.data.k] / v[q.data.k - 1] - q.data.ratio) < 1e-7 * q.data.ratio + 1e-9; },
  ],
  'poisson-counts': [
    (q) => { const [per, n, k] = nums(q), l = n / per; let t = 1, s = 1; for (let i = 1; i <= k; i++) { t *= l / i; s += t; } return s; },
  ],
  'indicators': [
    (q) => { const d = q.data; if (d.t === 'runs') return runsMean(d.a, d.b, 0); if (d.t === 'empty') { let v = [1, ...Array(d.m).fill(0)]; for (let i = 0; i < d.n; i++) v = v.map((x, k) => (x * k) / d.m + (k ? (v[k - 1] * (d.m - k + 1)) / d.m : 0)); return add(v.map((x, k) => x * (d.m - k))); } if (d.t === 'seats') { const go = memo((n, k, last) => (n === 0 ? 0 : (k ? (k / n) * go(n - 1, k - 1, 1) : 0) + (n > k ? ((n - k) / n) * (last + go(n - 1, k, 0)) : 0))); return go(d.n, d.k, 0); } return add(range(0, Math.floor(d.k / 2)).map((j) => (j * C(d.c, j) * C(d.c - j, d.k - 2 * j) * 2 ** (d.k - 2 * j)) / C(2 * d.c, d.k))); },
  ],
  'waiting-sums': [
    (q) => { const { n, i, j, ok } = q.data; let v = Array(j).fill(0), t = 0; v[i] = 1; while (add(v) > 1e-13) { t += add(v); v = v.map((x, m) => x * (1 - (ok * (n - m)) / n) + (m ? (v[m - 1] * ok * (n - m + 1)) / n : 0)); } return t; },
  ],
  'higher-moments': [
    (q) => { const [a, , b, , c] = nums(q), at = [-3, 0, 2, 5], w = solve([0, 1, 2, 3].map((k) => at.map((x) => x ** k)), [1, a, b, c]); return { v: add(at.map((x, i) => w[i] * (x - a) ** 3)), tol: 1e-6 }; },
  ],
  'densities': [
    (q) => { const f = fn(q.ask.match(/c\\,\((.*?)\)\$ for/)[1]), [b] = got(q, /x \\le (\d+)\$/), [up, t] = got(q, /P\(X (>|\\le) ([\d.]+)\)/), low = area(f, 0, t) / area(f, 0, b); return up === '>' ? 1 - low : low; },
  ],
  'exponentials': [
    (q) => { const [t1, p, , t2] = nums(q); return p ** (t2 / t1); },
  ],
  'gamma-beta': [
    (q) => { const [m, v] = nums(q), [a, b] = answer(q); if (/gamma/.test(q.ask)) return Math.abs(a / b - m) < 1e-7 && Math.abs(a / b / b - v) < 1e-7; const M = [0, 1, 2].map((k) => area((x) => x ** (a - 1 + k) * (1 - x) ** (b - 1), 0, 1)); return Math.abs(M[1] / M[0] - m) < 1e-6 && Math.abs(M[2] / M[0] - (M[1] / M[0]) ** 2 - v) < 1e-6; },
  ],
  'correlation': [
    (q) => { const d = rows(q), m = [0, 1].map((k) => add(d.map((x) => x[k])) / d.length), s = (i, j) => add(d.map((x) => (x[i] - m[i]) * (x[j] - m[j]))); return s(0, 1) / Math.sqrt(s(0, 0) * s(1, 1)); },
  ],
  'total-variance': [
    (q) => { const say = q.ask, [m, v] = got(q, /Each claim has mean (\d+) and variance (\d+)/); let d; if (/Poisson/.test(say)) { const [l] = nums(q); let p = Math.exp(-l); d = [[0, p]]; for (let n = 1; n < 120; n++) { p *= l / n; d.push([n, p]); } } else if (/anything from/.test(say)) { const [, s] = nums(q); d = range(1, s).map((n) => [n, 1 / s]); } else { const [n, w] = nums(q), u = Math.sqrt(w); d = [[n - u, 0.5], [n + u, 0.5]]; } const e = add(d.map(([n, p]) => p * n * m)), e2 = add(d.map(([n, p]) => p * (n * v + (n * m) ** 2))); return [e, e2 - e * e]; },
  ],
  'first-step': [
    (q) => { const n = nums(q); let m = 0; for (let i = 0; i < 5000; i++) m = n[0] * n[3] + n[1] * (n[4] + m) + n[2] * (n[5] + m); return m; },
  ],
  'change-of-variable': [
    (q) => { const { n, x, kind, m, a } = q.data, [g, back] = [[(u) => u ** m, (y) => y ** (1 / m)], [(u) => 1 / u, (y) => 1 / y], [(u) => -a * u, (y) => -y / a]][kind], y = g(x), h = 1e-5 * Math.abs(y); return { v: Math.abs(back(y + h) ** n - back(y - h) ** n) / (2 * h), tol: 1e-4 }; },
  ],
  'jacobian': [
    (q) => { const { a, b, c, d, prod } = q.data, [u, v] = got(q, /at \$\\left\((-?[\d.]+), (-?[\d.]+)\\right\)/), [x, y] = solve([[a, b], [c, d]], [u, v]), P = [[0, 0], [a, c], [a + b, c + d], [b, d]], size = Math.abs(add(P.map(([s, t], i) => s * P[(i + 1) % 4][1] - t * P[(i + 1) % 4][0]))) / 2; return (prod ? 4 * x * y : x + y) / size; },
  ],
  'order-statistics': [
    (q) => { const [n, , L] = nums(q), [t] = got(q, /by time \$([\d.]+)\$/), k = NTH[q.ask.match(/that the (\w+) to arrive/)[1]]; return add(tosses(n, t / L).slice(k)); },
  ],
  'pgf': [
    (q) => { const [m, k2] = logSlopes(fn(q.ask.match(/G\(s\) = (.*?)\$\. What/)[1], 's'), 1); return { v: [m, k2 + m], tol: 1e-3 }; },
  ],
  'mgf': [
    (q) => { const { nor, gam, pts, n } = q.data; if (nor) return { v: overBell((x) => x ** n, ...nor), tol: 1e-6 }; if (pts) return add(pts.map(([x, w]) => (w * x ** n) / 10)); const [a, b] = gam, f = (k) => area((x) => x ** (a - 1 + k) * Math.exp(-b * x), 0, 60 / b, 20000); return { v: f(n) / f(0), tol: 1e-6 }; },
  ],
  'branching': [
    (q) => { const { kids, p, k, only } = q.data; let v = new Map([[0, 1]]); for (let i = 0; i < k; i++) { const w = new Map(); for (const [z, x] of v) kids.forEach((c, j) => w.set(z + c, (w.get(z + c) ?? 0) + x * p[j])); v = w; } return add([...v].map(([z, x]) => (only && z === 0 ? 0 : x * p[0] ** z))); },
  ],
  'markov-chebyshev': [
    (q) => { const [m, s, a] = nums(q); return Math.min(1, m / a, (s / (a - m)) ** 2); },
  ],
  'chernoff-hoeffding': [
    (q) => { const [lo, hi, e, p] = nums(q); return smallest((n) => 2 * Math.exp((-2 * n * e * e) / (hi - lo) ** 2) <= 1 - p + 1e-12); },
  ],
  'lln-rate': [
    (q) => { const n = nums(q), [v, e, p] = /poll/.test(q.ask) ? [0.25, ...n] : [n[0] ** 2, n[1], n[2]]; return smallest((k) => v / (k * e * e) <= 1 - p + 1e-9 * (1 - p), 1); },
    (q) => { const [p, k, h, n] = nums(q), at = (N) => (h + (N - k) * p) / N; return /After how many/.test(q.ask) ? smallest((N) => Math.abs(at(N) - p) <= n + 1e-10, k) : at(n); },
  ],
  'long-run-growth': [
    (q) => { const [, u, d] = nums(q), n = 400, f = tosses(n, 0.5), mean = add(f.map((p, k) => p * (k * Math.log(u) + (n - k) * Math.log(d)))) / n; return { v: [add([u, d]) / 2, Math.exp(mean)], tol: 1e-6 }; },
  ],
  'clt': [
    (q) => { const n = nums(q); if (/weights/.test(q.ask)) return { v: 1 - Phi((n[3] - n[0] * n[1]) / (n[2] * Math.sqrt(n[0]))), abs: 2e-4 }; const [p, N, k] = n, s = Math.sqrt(N * p * (1 - p)), least = /at least/.test(q.ask), v = least ? 1 - Phi((k - 0.5 - N * p) / s) : Phi((k + 0.5 - N * p) / s), true_ = add(tosses(N, p).filter((_, i) => (least ? i >= k : i <= k))); assert.ok(Math.abs(true_ - v) < 0.03); return { v, abs: 2.5e-3 }; },
  ],
  'berry-esseen': [
    (q) => { const { p, n } = q.data, E = (f) => p * f(1) + (1 - p) * f(0), s2 = E((x) => (x - p) ** 2), rho = E((x) => Math.abs(x - p) ** 3); return (0.4748 * rho) / (s2 ** 1.5 * Math.sqrt(n)); },
  ],
  'delta-slutsky': [
    (q) => { const d = q.data, [g, x, v] = d.p ? [d.o ? (u) => u / (1 - u) : (u) => Math.log(u / (1 - u)), d.p, d.p * (1 - d.p)] : [[Math.log, (u) => u ** d.n, (u) => 1 / u, Math.sqrt][d.k], d.th, d.s2], N = 1e10, y = (z) => Math.sqrt(N) * (g(x + z * Math.sqrt(v / N)) - g(x)), slope = (y(1) - y(-1)) / 2; return { v: slope * slope, tol: 2e-3 }; },
  ],
  'chain-steps': [
    (q) => { const P = matrix(q), [i, j] = got(q, /in state (\d) now.*in state (\d) two/); let v = P.map((_, k) => +(k === i - 1)); v = step(step(v, P), P); return v[j - 1]; },
  ],
  'chain-structure': [
    (q) => { const out = q.show.table.rows.map((row) => String(row[1]).split(', ').map((x) => x - 1)), n = out.length, R = out.map((_, i) => range(0, n - 1).map((j) => i === j)); for (let t = 0; t < n; t++) for (let i = 0; i < n; i++) for (const j of out[i]) for (let k = 0; k < n; k++) R[i][k] ||= R[j][k]; const cls = new Set(R.map((row, i) => row.map((x, j) => +(x && R[j][i])).join(''))); return [cls.size, R.filter((row, i) => row.every((x, j) => !x || R[j][i])).length]; },
  ],
  'stationary': [
    (q) => { const P = matrix(q); let v = P.map(() => 1 / 3); for (let t = 0; t < 5000; t++) v = step(v, P); return v[got(q, /of state (\d)/)[0] - 1]; },
  ],
  'mixing': [
    (q) => { const { a, b, eps } = q.data, pi = b / (a + b); let u = 1, v = 0, n = 0; while (Math.max(Math.abs(u - pi), Math.abs(v - pi)) > eps) { [u, v] = [u, v].map((x) => x * (1 - a) + (1 - x) * b); n++; } return n; },
  ],
  'poisson-process': [
    (q) => { const [l, i] = nums(q), a = Number(q.ask.match(/first (\d+) hours/)?.[1] ?? 1), b = Number(q.ask.match(/following (\d+) hours/)?.[1] ?? 1), [j] = got(q, /and exactly (\d+)/), slots = 1; let c = slots; for (let k = 1; k <= i; k++) c *= (l * a) / k; for (let k = 1; k <= j; k++) c *= (l * b) / k; return c; },
  ],
  'reflection': [
    (q) => { const { n, L, st, en, miss } = q.data; let v = new Map([[`${st},0`, 1]]); for (let i = 0; i < n; i++) { const w = new Map(); for (const [k, c] of v) { const [h, hit] = k.split(',').map(Number); for (const d of [1, -1]) { const z = `${h + d},${hit || h + d === L ? 1 : 0}`; w.set(z, (w.get(z) ?? 0) + c); } } v = w; } return v.get(`${en},${miss ? 0 : 1}`) ?? 0; },
    (q) => { const { n, a, kind } = q.data; let v = new Map([['0,0', 1]]); for (let i = 0; i < n; i++) { const w = new Map(); for (const [k, c] of v) { const [h, m] = k.split(',').map(Number); for (const d of [1, -1]) { const z = `${h + d},${Math.max(m, h + d)}`; w.set(z, (w.get(z) ?? 0) + c / 2); } } v = w; } return add([...v].map(([k, c]) => { const m = Number(k.split(',')[1]); return (kind === 0 ? m === a : kind === 1 ? m >= a : m < a) ? c : 0; })); },
    (q) => { const { a, b, strict } = q.data, go = memo((x, y) => { if (strict ? x <= y && x + y > 0 : x < y) return 0; if (x === a && y === b) return 1; const l = a + b - x - y; return (x < a ? ((a - x) / l) * go(x + 1, y) : 0) + (y < b ? ((b - y) / l) * go(x, y + 1) : 0); }); return go(0, 0); },
  ],
  'gamblers-ruin': [
    (q) => { const { p, N, i, lose } = q.data; return ruin(N, i, p)[0] * (lose ? -1 : 1) + (lose ? 1 : 0); },
    (q) => { const { p, N, i, lazy } = q.data; return absorb(walkP(N, p, lazy), { 0: 0, [N]: 0 }, 1)[i]; },
  ],
  'generators': [
    (q) => { const { up, dn, i } = q.data, G = range(0, 3).map((x) => range(0, 3).map((y) => (y === x + 1 ? up[x] : y === x - 1 ? dn[y] : 0))); G.forEach((row, x) => { row[x] = -add(row); }); return solve(range(0, 3).map((y) => (y === 3 ? [1, 1, 1, 1] : range(0, 3).map((x) => G[x][y]))), [0, 0, 0, 1])[i]; },
  ],
  'queues': [
    (q) => { const { l, m, kind, k } = q.data, v = [1]; while (v.at(-1) > 1e-16 && v.length < 3000) v.push((v.at(-1) * l) / m); const all = add(v), E = (f) => add(v.map((x, n) => (x * f(n)) / all)); return { v: [E((n) => n), (60 * E((n) => Math.max(0, n - 1))) / l, E((n) => +(n > k)), (60 * E((n) => n)) / l][kind], tol: 1e-6 }; },
  ],
  'compensators': [
    (q) => { const d = q.data, E = (f) => d.p * f(d.a) + (1 - d.p) * f(-d.b); if (d.t === 'mean') return E((x) => x); if (d.t === 'var') return E((x) => (x - E((y) => y)) ** 2); if (d.t === 'exp') return E((x) => d.z ** x); const [n] = got(q, /after (\d+) turns/); let v = [1]; for (let i = 0; i < n; i++) { const N = d.a + d.b + i * d.c, w = Array(v.length + 1).fill(0); v.forEach((x, k) => { const red = (d.a + k * d.c) / N; w[k + 1] += x * red; w[k] += x * (1 - red); }); v = w; } return add(v.map((x, k) => (x * (d.a + k * d.c)) / (d.a + d.b + n * d.c))); },
  ],
  'optional-stopping': [
    (q) => { if (/fair game/.test(q.ask)) { const [, down, up] = nums(q), h = hcf(down, up); return { v: ruin((down + up) / h, down / h, 0.5)[0], tol: 1e-6 }; } if (/expected number of steps/.test(q.ask)) { const { a, b } = q.data; return { v: ruin(a + b, a, 0.5)[1], tol: 1e-6 }; } const [, p] = nums(q), [b, a] = got(q, /reaching (\d+) or \$-(\d+)/); return ruin(a + b, a, p)[0]; },
  ],
  'brownian': [
    (q) => { const { sg, T0, a, miss } = q.data, v = sg * sg * T0, stay = area((x) => bell(x, 0, v) - bell(2 * a - x, 0, v), a - 14 * Math.sqrt(v), a, 6000); return { v: miss ? stay : 1 - stay, abs: 2e-4 }; },
  ],
  'bridge-ito': [
    (q) => { const d = q.data; if (d.c) return { v: overBell((x) => (d.c + d.k * x) ** d.n, 0, d.t), tol: 1e-6 }; const m = d.mu - (d.sg * d.sg) / 2; return Math.log(overBell((x) => Math.exp(d.p * x), m, d.sg * d.sg)); },
  ],
  'likelihood': [
    (q) => { const { k, a, xs } = q.data, one = [(t, x) => (x - 1) * Math.log(1 - t) + Math.log(t), (t, x) => Math.log(t) - t * x, (t, x) => a * Math.log(t) - t * x, (t, x) => -0.5 * Math.log(t) - (x * x) / (2 * t), (t, x) => a * Math.log(t) + (x - a) * Math.log(1 - t)][k]; for (const x of xs) assert.ok(q.ask.includes(String(x))); return { v: peak((t) => add(xs.map((x) => one(t, x))), 1e-9, k === 0 || k === 4 ? 1 - 1e-9 : k === 3 ? 400 : 60), tol: 1e-5 }; },
  ],
  'fisher': [
    (q) => { const { k, n, p, l } = q.data, th = k === 0 || k === 3 ? p : l, h = 1e-5, info = (pmf, xs) => add(xs.filter((x) => pmf(th + 1e-5, x) > 1e-200 && pmf(th, x) > 1e-200).map((x) => pmf(th, x) * ((Math.log(pmf(th + h, x)) - Math.log(pmf(th - h, x))) / (2 * h)) ** 2)); const I = k === 0 ? info((t, x) => (x ? t : 1 - t), [0, 1]) : k === 1 ? info((t, x) => { let v = Math.exp(-t); for (let i = 1; i <= x; i++) v *= t / i; return v; }, range(0, 60)) : k === 3 ? info((t, x) => t * (1 - t) ** (x - 1), range(1, 400)) : area((x) => th * Math.exp(-th * x) * (1 / th - x) ** 2, 0, 40 / th, 8000); return { v: 1 / (n * I), tol: 1e-4 }; },
  ],
  'conjugate': [
    (q) => { const { a, b, h, n, kind } = q.data, f = (p) => p ** (a - 1 + h) * (1 - p) ** (b - 1 + n - h); if (kind === 1) return { v: peak((p) => (a - 1 + h) * Math.log(p) + (b - 1 + n - h) * Math.log(1 - p), 1e-12, 1 - 1e-12), abs: 1e-6 }; return { v: area((p) => p ** (kind ? 2 : 1) * f(p), 0, 1) / area(f, 0, 1), tol: 1e-6 }; },
  ],
  'intervals': [
    (q) => { const [n0, l0, a, b, l1, n1] = nums(q), z = { 90: 1.645, 95: 1.96, 99: 2.576 }, sd = ((b - a) / 2 / z[l0]) * Math.sqrt(n0); return (2 * z[l1] * sd) / Math.sqrt(n1); },
  ],
  'testing': [
    (q) => { const [m, s, n, x] = nums(q), z = (x - m) / (s / Math.sqrt(n)); return { v: /different from/.test(q.ask) ? 2 * (1 - Phi(Math.abs(z))) : /greater than/.test(q.ask) ? 1 - Phi(z) : Phi(z), abs: 3e-4 }; },
  ],
  'entropy': [
    (q) => { const p = rows(q).map((x) => x[1]), n = /entropy/.test(q.ask) ? 1 : got(q, /message of (\d+)/)[0]; assert.ok(Math.abs(add(p) - 1) < 1e-12); return -n * add(p.map((x) => x * Math.log2(x))); },
  ],
  'divergence': [
    (q) => { const t = rows(q), code = /you use a code/.test(q.ask), [, a] = q.ask.match(code ? /follow (\w),/ : /D\((\w)/), pq = t.map(([, p, s]) => (a === 'P' ? [p, s] : [s, p])); return add(pq.map(([p, s]) => (code ? -p * Math.log2(s) : p * Math.log2(p / s)))); },
  ],
  'monte-carlo': [
    (q) => { const d = q.data; if (!d) { const [A, n, k] = nums(q); return A * Math.sqrt(((k / n) * (1 - k / n)) / n); } const f = (x) => d.c * x ** d.k, m = area(f, 0, d.L) / d.L, v = area((x) => (f(x) - m) ** 2, 0, d.L) / d.L; return d.L * Math.sqrt(v / d.n); },
  ],
  'sampling-methods': [
    (q) => { if (/propose X uniform/.test(q.ask)) { const { c, b, k } = q.data, f = (x) => add(c.map((a, i) => a * x ** i)), top = Math.max(...range(0, 5000).map((i) => f((b * i) / 5000))); return { v: (k * b * top) / area(f, 0, b), tol: 1e-5 }; } const t = rows(q), w = t.map(([, p, s, m]) => (m * p) / s), tot = add(t.map(([x], i) => x * w[i])); return tot / (/divided by their total/.test(q.ask) ? add(w) : add(t.map((x) => x[3]))); },
    (q) => { const f = fn(q.ask.match(/f\(u\) = (.*?)\$ with/)[1], 'u'), v = (g) => { const m = area(g, 0, 1); return area((x) => (g(x) - m) ** 2, 0, 1); }; return { v: v(f) / 2 / v((x) => (f(x) + f(1 - x)) / 2), tol: 1e-6 }; },
  ],
  'mixed-laws': [
    (q) => { const { low, jump, at, b, kind, c } = q.data, [f1, f2] = [...plain(q.ask).matchAll(/F\(x\) = (.*?)\$ for/g)].map((m) => fn(m[1])), F = (x) => (x < 0 ? 0 : x < at ? f1(x) : x <= b ? f2(x) : 1); assert.ok(Math.abs(F(b) - 1) < 1e-9 && Math.abs(f1(0) - low / 10) < 1e-9 && Math.abs(f2(at) - f1(at) - jump / 10) < 1e-9); if (kind === 0) return F(at) - F(at - 1); if (kind === 1) return { v: middle((x) => 1 - F(x), 0, at) + middle((x) => 1 - F(x), at, b), tol: 1e-7 }; return { v: F(c - 1e-10), abs: 1e-8 }; },
  ],
  'lebesgue-integral': [
    (q) => { const { kind, a, b, c, k, p } = q.data; const n = 1e6; if (kind === 0) return { v: area((x) => a * x ** k, 0, 1) + middle(() => b * c * n, 0, 1 / (c * n), 10), tol: 1e-6 }; if (kind === 1) return { v: area((u) => a * ((n + 1) / n) * Math.exp(-u) * (1 + b * Math.exp((-u * k) / n)), 0, 60, 6000), tol: 1e-4 }; if (kind === 2) return { v: middle((x) => (a * n * x ** k) / (c + n * x), 0, b, 200000), tol: 1e-3 }; return { v: area((u) => a * ((b * u) / n) ** p * (1 - u / n) ** n * n ** (p + 1) * (b / n), 0, 80, 8000), tol: 1e-3 }; },
  ],
  'given-sigma-algebra': [
    (q) => { const [, n] = nums(q), prop = /proportional/.test(q.ask), [sg, c, at] = got(q, /\\omega\^2 ([+-]) (\d*)\\omega\$.*\\omega = (\d+)\$\?/), say = q.ask, k = (re) => { const m = say.match(re); return m && +m[1]; }, md = k(/divided by (\d+)/), le = k(/is at most (\d+)/), ab = k(/\|\\omega - (\d+)\|/), mx = k(/larger of \$\\omega\$ and (\d+)/), cell = (w) => (md ? w % md : le ? w <= le : ab ? Math.abs(w - ab) : Math.max(w, mx)); let s = 0, t = 0; for (let w = 1; w <= n; w++) if (cell(w) === cell(at)) { const p = prop ? w : 1; t += p; s += p * (w * w + (sg === '-' ? -1 : 1) * (c || 1) * w); } return s / t; },
  ],
  'doob': [
    (q) => { const d = q.data; if (d.need) return add(tosses(d.left, d.p).slice(d.need)); if (d.v) { const l = d.n - d.k, u = Math.sqrt(d.v); return add(tosses(l, 0.5).map((p, i) => p * (d.s + l * d.m + (2 * i - l) * u) ** 2)); } const w = [0.1, 0.3, 0.05, 0.25, 0.3], conv = (v) => { const o = Array(v.length + 4).fill(0); v.forEach((x, i) => w.forEach((y, j) => { o[i + j] += x * y; })); return o; }, sumOf = (n) => { let v = [1]; for (let i = 0; i < n; i++) v = conv(v); return v; }, A = sumOf(d.k), B = sumOf(d.n - d.k), s = Math.min(d.s, 4 * d.n - 1); let t = 0, all = 0; A.forEach((x, i) => { const p = x * (B[s - i] ?? 0); all += p; t += p * i; }); return ((t / all) * d.s) / s; },
  ],
  'covariance-matrices': [
    (q) => { const { A, B, D } = q.data; let hi = -1e9, lo = 1e9; const f = (t) => A * Math.cos(t) ** 2 + 2 * B * Math.cos(t) * Math.sin(t) + D * Math.sin(t) ** 2; for (let i = 0; i < 40000; i++) { const y = f((Math.PI * i) / 40000); hi = Math.max(hi, y); lo = Math.min(lo, y); } return { v: /What fraction/.test(q.ask) ? hi / (hi + lo) : [hi, lo], abs: 1e-4 }; },
  ],
};
