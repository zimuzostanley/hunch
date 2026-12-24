// Checks for site/books/probability-book/deep-c.js. The numbers are read from the question's words; the answers are listed, solved for or
// integrated here.
import { range, add, C, area, bell, subsets, numsIn, plain, sameClaims, sameLetters, ordered, close, solve, assert } from './tools.js';

const got = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer), near = (a, b, d = 1e-6) => { assert.ok(Math.abs(a - b) <= d, `${a} against ${b}`); return true; };
const two = (q, a, b, d = 1e-6) => near(q.fields[0].answer, a, d * (1 + Math.abs(a))) && near(q.fields[1].answer, b, d * (1 + Math.abs(b)));
const cells = (q, k) => q.show.table.rows[k].slice(1).map((x) => numsIn(x)[0]);
const half = (f, y, a, b) => { for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (f(m) < y) a = m; else b = m; } return a; };
const slope = (f, x, h = 1e-4) => (8 * (f(x + h) - f(x - h)) - (f(x + 2 * h) - f(x - 2 * h))) / (12 * h);
/** Reads a formula in x made of numbers, x, brackets, powers and e^{...}. */
const formula = (t) => { let i = 0; const peek = () => { while (t[i] === ' ') i++; return t[i]; };
  const atom = () => { const c = peek(); if (c === '(' || c === '{') { i++; const v = sum(); peek(); i++; return v; } if (c === 'x') { i++; return (x) => x; } if (c === 'e') { i++; return () => Math.E; } const m = t.slice(i).match(/^\d+(\.\d+)?/); assert.ok(m, `cannot read ${t} at ${t.slice(i)}`); i += m[0].length; return () => Number(m[0]); };
  const power = () => { const b = atom(); if (peek() === '^') { i++; const e = '({'.includes(peek()) ? atom() : ((d) => { i++; return () => Number(d); })(t[i]); return (x) => b(x) ** e(x); } return b; };
  const product = () => { let v = power(); for (;;) { const c = peek(); if (c === undefined || ')}+-'.includes(c)) return v; const a = v; if (c === '/') { i++; const b = power(); v = (x) => a(x) / b(x); } else { const b = power(); v = (x) => a(x) * b(x); } } };
  const sum = () => { let v; if (peek() === '-') { i++; const a = product(); v = (x) => -a(x); } else v = product(); for (;;) { const c = peek(); if (c !== '+' && c !== '-') return v; i++; const a = v, b = product(); v = c === '+' ? (x) => a(x) + b(x) : (x) => a(x) - b(x); } };
  const f = sum(); peek(); assert.equal(i, t.length, t); return f; };
const matrices = (q) => [...q.ask.matchAll(/\\begin\{pmatrix\}(.*?)\\end\{pmatrix\}/g)].map((m) => m[1].split('\\\\').map((row) => row.split('&').map(Number)));
const apply = (M, v) => M.map((row) => add(row.map((x, j) => x * v[j])));

export default {
  'which-interval': [
    // Every set of values is tried, from small to large.
    (q) => { const p = q.show.table.rows.map((r) => numsIn(r[2])[0]), c = numsIn(q.ask.split('at least ')[1])[0]; near(add(p), 100); for (let k = 1; k <= 6; k++) { const good = subsets(range(0, 5), k).filter((s) => add(s.map((i) => p[i])) >= c); if (!good.length) continue; const best = good.reduce((a, b) => (add(b.map((i) => p[i])) > add(a.map((i) => p[i])) ? b : a)); return sameLetters(q, range(0, 5).map((i) => best.includes(i))); } return false; },
    // The shortest interval is searched for by sliding its left end.
    (q) => { const { kind } = q.data, c = Number(q.ask.match(/length of the (\d+)%/)[1]) / 100, m = plain(q.ask).match(/\$(\d+)(?:e\^|p\b|p\^)/), a = Number(m[1]), top = kind ? 1 : 40 / a, dens = kind ? (x) => a * x ** (a - 1) : (x) => a * Math.exp(-a * x), F = (x) => area(dens, 0, x, 300), at = (y) => half(F, y, 0, top), t = (1 - c) / 2, even = at(1 - t) - at(t); let best = 9; for (let i = 0; i <= 20; i++) { const s = ((1 - c) * i) / 20; best = Math.min(best, (i === 20 && kind ? top : at(s + c)) - at(s)); } const k = kind ? 1 : 10; return near(q.fields[0].answer, k * even, 2e-3 * k) && near(q.fields[1].answer, k * best, 2e-3 * k); },
  ],
  'does-stopping-matter': [
    // Followed flip by flip: Bob's experiment goes on until the wanted tail.
    (q) => { const [h, t] = numsIn(q.ask), pv = both(h, t, numsIn(q.ask.split('\\text{heads}) = ')[1])[0]); return near(q.fields[0].answer, pv[0], 1e-9) && near(q.fields[1].answer, pv[1], 1e-7); },
    (q) => { const [h, t] = numsIn(q.ask), pv = both(h, t), p = q.data.q[0] / q.data.q[1], r3 = (x) => Math.round(x * 1000) / 1000, L = (x) => x ** h * (1 - x) ** t, mean = area((x) => x * L(x), 0, 1) / area(L, 0, 1), ratio = r3(L(p) / L(0.5)); return sameClaims(q, (n) => ({ ann: r3(pv[0]), bob: r3(pv[1]), annL: ratio, bobL: ratio, annP: mean, bobP: mean })[n], 1e-7); },
  ],
  'pairs-and-groups': [
    (q) => { const d = cells(q, 1).map((x, i) => x - cells(q, 0)[i]), n = d.length; let s = 0; for (const x of d) for (const y of d) s += (x - y) ** 2; const v = s / (2 * n * (n - 1)); return near(q.answer, add(d) / Math.sqrt(n * v), 1e-7); },
    (q) => { const [n1, m1, s1, n2, m2, s2] = numsIn(q.ask), v = add(range(1, n1).map(() => (s1 / n1) ** 2)) + add(range(1, n2).map(() => (s2 / n2) ** 2)); return two(q, Math.sqrt(v), (m2 - m1) / Math.sqrt(v)); },
    // The squared test value is the chi-squared of the two-by-two table.
    (q) => { const [x1, n1, x2, n2] = numsIn(q.ask), N = n1 + n2, X = x1 + x2, chi = add([[x1, n1, X], [n1 - x1, n1, N - X], [x2, n2, X], [n2 - x2, n2, N - X]].map(([o, a, b]) => (o - (a * b) / N) ** 2 / ((a * b) / N))); return near(q.answer ** 2, chi, 1e-6) && Math.sign(q.answer) === Math.sign(x2 * n1 - x1 * n2); },
  ],
  'crowd-or-border': [
    // Bayes with the two bells at several places.
    (q) => { const [m0, m1, s, w] = numsIn(q.ask), [k, b] = q.fields.map((f) => f.answer); return [-3, 0, 1, 4].every((x) => { const A = (w / 100) * bell(x, m1, s * s), B = (1 - w / 100) * bell(x, m0, s * s); return A + B < 1e-200 || Math.abs(A / (A + B) - 1 / (1 + Math.exp(-(k * x + b)))) < 1e-7; }); },
    (q) => { const [m0, m1, s, a, c] = numsIn(q.ask), at = (w) => half((x) => Math.log(w / (100 - w)) - (x - m1) ** 2 / (2 * s * s) + (x - m0) ** 2 / (2 * s * s), 0, -200, 300); return two(q, at(a), at(c)); },
  ],
  'darts-under-a-curve': [
    (q) => { const f = formula(q.ask.split('$f(x) = ')[1].split('$')[0]), N = numsIn(q.ask.split('how many throws do ')[1])[0]; near(area(f, 0, 1), 1, 1e-6); let M = 0; for (let i = 0; i <= 20000; i++) M = Math.max(M, f(i / 20000)); return near(q.fields[0].answer, M, 1e-5) && near(q.fields[1].answer, N * M, 0.02); },
    (q) => { const p = cells(q, 0), w = cells(q, 1), i = 'ABCD'.indexOf(q.fields[0].label[0]); let M = 1; for (const [j, x] of p.entries()) M = Math.max(M, x / w[j]); const keep = p.map((x, j) => x / (M * w[j])), rate = add(keep.map((x, j) => (x * w[j]) / 100)); assert.ok(keep.every((x) => x <= 1 + 1e-12)); return two(q, keep[i], 1 / rate); },
  ],
  'built-from-intervals': [
    // Lengths far out in the unions and intersections.
    (q) => { const { a, b, c, d, e } = q.data, n = 1e12; assert.ok(b > a && q.ask.includes('Borel')); return sameClaims(q, (k) => ({ shrink: e / n, outer: b + e / n - (a - e / n), geo: add(range(1, 60).map((i) => c / d ** i)), irr: b - a, rat: 0, harm: b - 1 / n })[k], 1e-9); },
    (q) => { const I = [...q.ask.matchAll(/\$([[(])(\d+), (\d+)([\])])\$/g)].map((m) => [m[1], Number(m[2]), Number(m[3]), m[4]]); const seen = new Set(); for (let x = -2; x <= 30; x += 0.5) seen.add(I.map(([l, a, b, h]) => (l === '[' ? x >= a : x > a) && (h === ']' ? x <= b : x < b)).join()); return I.length > 1 && q.fields[0].answer === seen.size && q.fields[1].answer === add(range(0, seen.size).map((k) => C(seen.size, k))); },
  ],
  'out-of-the-bracket': [
    // World by world, without taking anything out.
    (q) => { const X = cells(q, 0), Y = cells(q, 1), k = numsIn(q.ask).at(0), xy = X.map((x, i) => x * Y[i]), only = /mid \\mathcal\{G\}\]\$ in the first/.test(q.ask) ? xy.slice(0, k) : xy; assert.ok(new Set(Y.slice(0, k)).size === 1 && new Set(Y.slice(k)).size === 1); return near(got(q), add(only) / only.length, 1e-9); },
    // Tried on eight worlds in four blocks: totals of XY and of YM agree over every event.
    (q) => { const [y1, y2] = numsIn(q.claim), X = [3, -1, 4, 1, -5, 9, 2, 6], M = X.map((_, i) => (X[i - (i % 2)] + X[i - (i % 2) + 1]) / 2), Y = X.map((_, i) => (i < 4 ? y1 : y2)); return ordered(q, y1 !== y2 && range(1, 15).every((G) => { const on = X.map((_, i) => (G >> Math.floor(i / 2)) & 1); return close(add(X.map((x, i) => on[i] * x * Y[i])), add(M.map((m, i) => on[i] * m * Y[i]))); })); },
  ],
  'adding-up-squares': [
    (q) => { const { kind, d } = q.data, t = plain(q.ask); if (kind === 0) { const v = numsIn(t), a = v[0], n = v.at(-2); return near(q.answer, add(range(a, n).map((k) => k * k))); } if (kind === 1) { const m = t.match(/k=1\}\^\{(\d+)\} \((\d*)k\^2 \+ (\d*)k - (\d+)\)/); return near(q.answer, add(range(1, Number(m[1])).map((k) => Number(m[2] || 1) * k * k + Number(m[3] || 1) * k - Number(m[4])))); } const [n, w] = numsIn(t); let c = 0; assert.equal(w - n, d); for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) c += Math.min(n - i, w - j); return q.answer === c; },
    (q) => { const { n, a, h, kind } = q.data; if (kind) { const v = range(0, n - 1).map((i) => a + h * i), m = add(v) / n; assert.ok(q.ask.includes(`$${v[0]}, ${v[1]}, \\dots, ${v.at(-1)}$`)); return near(got(q), add(v.map((x) => (x - m) ** 2)) / n, 1e-7); } const plus = Number(q.ask.match(/E\[K \+ (\d+)\]/)?.[1] ?? 0); assert.ok(q.ask.includes(`from 1 to ${n} `)); return near(got(q), add(range(1, n).map((k) => (k + plus) * k)) / add(range(1, n)), 1e-9); },
  ],
  'brackets-multiplied': [
    // The brackets are multiplied out one by one.
    (q) => { const m = q.ask.replace(/x\$ when/, 'x^1$ when').match(/x\^(\d+)\$ when \$\((-?\d*)x ([+-]) (\d+)\)\^(\d+)\$/), a = m[2] === '' ? 1 : m[2] === '-' ? -1 : Number(m[2]), b = Number(`${m[3]}${m[4]}`); let p = [1]; for (let i = 0; i < Number(m[5]); i++) { const w = Array(p.length + 1).fill(0); p.forEach((c, k) => { w[k] += c * b; w[k + 1] += c * a; }); p = w; } return q.answer === p[Number(m[1])]; },
    (q) => { const { kind } = q.data, m = q.ask.match(/\\binom\{(\d+)\}\{k\} (\(-1\)\^k )?(\d+)\^k(?: \\cdot (\d+))?/), n = Number(m[1]), b = Number(m[4] || 1), a = Number(m[3]) * (m[2] ? -1 : 1); return near(q.answer, add(range(kind === 1 ? 1 : 0, n).filter((k) => kind !== 3 || k % 2 === 0).map((k) => C(n, k) * a ** k * b ** (n - k))), 1e-3) && (kind === 1) === /k=1/.test(q.ask) && (kind === 3) === /even/.test(q.ask); },
  ],
  'slopes-by-rule': [
    (q) => { const f = formula(q.ask.split('$f(x) = ')[1].split('$')[0]), x = Number(q.ask.match(/at \$x = (-?\d+)\$/)[1]); return near(q.answer, slope(f, x), 1e-5 * (1 + Math.abs(q.answer))); },
    (q) => { const f = formula(q.ask.split('$f(x) = ')[1].split('$')[0]); if (q.data.kind === 2) { const x = Number(q.ask.match(/g\((-?\d+)\)/)[1]); return near(q.answer, slope((y) => Math.log(f(y)), x), 1e-6); } const x = got(q), top = q.data.kind === 0 ? q.data.c : 4 * x, g = (y) => Math.log(f(y)); return x > 0 && range(1, 199).every((i) => g((top * i) / 200) <= g(x) + 1e-9); },
  ],
  'one-after-another': [
    (q) => { const [A, B] = matrices(q), v = q.ask.match(/point \$\((-?\d+), (-?\d+)\)\$/).slice(1).map(Number), w = apply(A, apply(B, v)); return q.fields[0].answer === w[0] && q.fields[1].answer === w[1]; },
    (q) => { const [A, B] = matrices(q), AB = [[1, 0], [0, 1]].map((e) => apply(A, apply(B, e))), BA = [[1, 0], [0, 1]].map((e) => apply(B, apply(A, e))), cross = ([u, v]) => u[0] * v[1] - u[1] * v[0], { said } = q.data; return sameClaims(q, (n) => ({ first: String(said.first) === String(AB[0]), second: String(said.second) === String(BA[1]), det: cross(AB), comm: String(AB) === String(BA), area: Math.abs(cross(BA)), trace: AB[0][0] + AB[1][1] })[n]); },
  ],
};
/** p-values of both plans, by following every stage of the flips. */
function both(h, t, p = 0.5) { const n = h + t; let w = [1]; const seen = []; for (let i = 0; i < n; i++) { seen.push(w); const y = Array(w.length + 1).fill(0); w.forEach((x, k) => { y[k] += x * p; y[k + 1] += x * (1 - p); }); w = y; } const ann = add(w.filter((_, tails) => tails <= t)); const late = 1 - add(seen.map((v, i) => (i + 1 < n ? (v[t - 1] ?? 0) * (1 - p) : 0))); void solve; return [ann, late]; }
