// Checks the probability book's answers a second way: by listing every outcome, by running a chain or a walk step by
// step, by numerical integration, by numerical maximising, or (three counting questions) by simulation. Numbers are
// read from the words and tables shown to the player where that is practical, and otherwise from the problem's `data`.
// Every rung has a check. These are weaker than the rest, because they repeat the book's own reasoning in another form:
// closure[0] and modes[0] (the rule for each case is written here by hand), dutch-book[0], countable-additivity[0],
// higher-moments[0], and the three proof rungs (tail-proof, optional-stopping[1], limit-swap), where the planted faults
// are recognised by their wording and only the number claimed is worked out again.
import test from 'node:test';
import assert from 'node:assert/strict';
import book from '../../site/books/probability-book.js';
import { seeded } from '../../site/books/kit.js';

// ---------- Tools
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), add = (xs) => xs.reduce((a, b) => a + b, 0);
const C = (n, k) => { if (k < 0 || k > n) return 0; let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; };
const hcf = (a, b) => (b ? hcf(b, a % b) : Math.abs(a));
const area = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = 0; for (let i = 0; i <= n; i++) s += f(a + i * h) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); return (s * h) / 3; };
const middle = (f, a, b, n = 20000) => { const h = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h); return s * h; };
const bell = (x, m = 0, v = 1) => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v), Phi = (z) => 0.5 + area(bell, 0, z, 400);
const overBell = (f, m = 0, v = 1) => area((x) => f(x) * bell(x, m, v), m - 12 * Math.sqrt(v), m + 12 * Math.sqrt(v));
/** Where f is greatest between lo and hi, for f with one hump. */
const peak = (f, lo, hi) => { for (let i = 0; i < 200; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (f(a) < f(b)) lo = a; else hi = b; } return (lo + hi) / 2; };
const solve = (A, b) => { const n = b.length, M = A.map((row, i) => [...row, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let i = c; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; [M[c], M[p]] = [M[p], M[c]]; for (let i = 0; i < n; i++) if (i !== c && M[i][c]) { const f = M[i][c] / M[c][c]; for (let j = c; j <= n; j++) M[i][j] -= f * M[c][j]; } } return M.map((row, i) => row[n] / row[i]); };
/** Expected total cost until absorption: cost while away from `ends`, given one-step probabilities. value at ends fixed. */
const absorb = (P, ends, cost) => { const n = P.length; return solve(P.map((row, i) => row.map((p, j) => (i in ends ? +(i === j) : (i === j ? 1 : 0) - p))), range(0, n - 1).map((i) => (i in ends ? ends[i] : cost))); };
const walkP = (N, p, stay = 0) => range(0, N).map((i) => range(0, N).map((j) => (j === i + 1 ? (1 - stay) * p : j === i - 1 ? (1 - stay) * (1 - p) : j === i ? stay : 0)));
/** Fair or biased walk on 0..N, one step at a time, from i: [chance of N, mean steps]. */
const ruin = (N, i, p) => { let v = Array(N + 1).fill(0), top = 0, t = 0, left = 1; v[i] = 1; while (left > 1e-11) { t += left; const w = Array(N + 1).fill(0); for (let k = 1; k < N; k++) { w[k + 1] += p * v[k]; w[k - 1] += (1 - p) * v[k]; } top += w[N]; w[N] = w[0] = 0; v = w; left = add(v); } return [top, t]; };
const spread = (d) => { const m = add(d.map(([x, p]) => x * p)); return [m, add(d.map(([x, p]) => p * (x - m) ** 2))]; };
const tosses = (n, p) => { let v = [1]; for (let i = 0; i < n; i++) { const w = Array(v.length + 1).fill(0); v.forEach((x, k) => { w[k] += x * (1 - p); w[k + 1] += x * p; }); v = w; } return v; };
/** Distribution of a named discrete model, built one trial or draw at a time. */
const law = (d) => {
  if (d.t === 'bin') return tosses(d.n, d.p).map((p, k) => [k, p]);
  if (d.t === 'hyp') { let v = { 0: 1 }; for (let i = 0; i < d.n; i++) { const w = {}; for (const k in v) { const p = (d.K - k) / (d.N - i); w[k] = (w[k] ?? 0) + v[k] * (1 - p); w[+k + 1] = (w[+k + 1] ?? 0) + v[k] * p; } v = w; } return Object.entries(v).map(([k, p]) => [+k, p]); }
  let v = Array(d.k).fill(0); v[0] = 1; const out = []; for (let t = 1; add(v) > 1e-13; t++) { out.push([t, v[d.k - 1] * d.p]); v = v.map((x, i) => x * (1 - d.p) + (i ? v[i - 1] * d.p : 0)); } return out;
};
const step = (v, P) => P[0].map((_, j) => add(v.map((x, i) => x * P[i][j])));
/** Simulated mean, with the size of its error. */
const simulate = (r, f, n = 3000) => { let s = 0, q = 0; for (let i = 0; i < n; i++) { const x = f(r); s += x; q += x * x; } const m = s / n; return { v: m, abs: 5.5 * Math.sqrt((q / n - m * m) / n) + 1e-9 }; };
const mix = (r, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- Reading the question
const plain = (s) => s.replace(/\\[dt]?frac\{(-?\d+)\}\{(\d+)\}/g, (_, a, b) => `${a / b}`);
const nums = (q) => (plain(q.ask).match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
const got = (q, re) => { const m = plain(q.ask).match(re); assert.ok(m, `${re} not found in ${plain(q.ask)}`); return m.slice(1).map((x) => (x !== undefined && x !== '' && !Number.isNaN(Number(x)) ? Number(x) : x)); };
/** A TeX formula in one letter, as a function. */
const fn = (tex, x = 'x') => {
  let s = plain(tex).replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\left|\\right|\\,/g, '').replace(/\\cdot/g, '*').replace(/\{/g, '(').replace(/\}/g, ')').replace(/\be\b|e(?=\^)/g, 'E').replace(/\^/g, '**');
  s = s.replace(new RegExp(`([\\d${x})])\\s*(?=[${x}(E])`, 'g'), '$1*'); if (s.trim().startsWith('-')) s = `0 ${s.trim()}`; return new Function(x, 'E', `return ${s}`) && ((f) => (v) => f(v, Math.E))(new Function(x, 'E', `return ${s}`));
};
const rows = (q) => q.show.table.rows.map((row) => row.map((x) => { const m = String(x).match(/^\$?\\frac\{(\d+)\}\{(\d+)\}\$?$/); return m ? m[1] / m[2] : Number.isNaN(Number(x)) ? x : Number(x); }));
const matrix = (q) => rows(q).map((row) => row.slice(1));
const NTH = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5 }, TIMES = { once: 1, twice: 2, 'three times': 3 };
const answer = (q) => (q.kind === 'num' ? [q.answer] : q.fields[0].label === 'Numerator' ? [q.fields[0].answer / q.fields[1].answer] : q.fields.map((f) => f.answer));
/** Two dice: what the words say. */
const dice = (s) => { const k = Number(s.match(/(\d+)\s*$/)[1]); return /at least \d/.test(s) ? (x, y) => x + y >= k : /sum is exactly/.test(s) ? (x, y) => x + y === k : /larger/.test(s) ? (x, y) => Math.max(x, y) === k : /smaller/.test(s) ? (x, y) => Math.min(x, y) === k : /differ/.test(s) ? (x, y) => Math.abs(x - y) === k : /product/.test(s) ? (x, y) => (x * y) % k === 0 : /at least one/.test(s) ? (x, y) => x === k || y === k : assert.fail(s); };
/** Cumulants: mean and variance from the log of a generating function near x0. */
const logSlopes = (G, x0, h = 1e-4) => { const [a, b, c] = [x0 - h, x0, x0 + h].map((x) => Math.log(G(x))); return [(c - a) / (2 * h), (c - 2 * b + a) / (h * h)]; };
const faultAt = (q, signs) => { const at = q.lines.findIndex((l) => signs.some((s) => s.test(l))); assert.equal(q.bad, at); if (at >= 0) assert.ok(q.right >= 0 && q.because[q.right]); else assert.equal(q.right, -1); };
const strings = (count, last, ban) => { let t = 0; const left = Object.values(count).reduce((a, b) => a + b, 0); if (!left) return 1; for (const c in count) if (count[c] && !(c === ban && last === ban)) t += strings({ ...count, [c]: count[c] - 1 }, c === ban ? ban : '', ban); return t; };
const memo = (f) => { const seen = new Map(); return (...a) => { const k = a.join(); if (!seen.has(k)) seen.set(k, f(...a)); return seen.get(k); }; };
const tallyOf = (q) => { const t = {}; for (const c of q.ask.split('letters ')[1].match(/\b[A-Z]\b/g)) t[c] = (t[c] ?? 0) + 1; return t; };
const runsMean = memo((a, b, last) => (a + b === 0 ? 0 : (a ? (a / (a + b)) * (runsMean(a - 1, b, 1) + (last !== 1)) : 0) + (b ? (b / (a + b)) * (runsMean(a, b - 1, 2) + (last !== 2)) : 0)));
const goldWait = memo((a, b, j) => (j === 0 ? 0 : 1 + (a / (a + b)) * goldWait(a - 1, b, j - 1) + (b ? (b / (a + b)) * goldWait(a, b - 1, j) : 0)));
const race = (a, b, p) => (a <= 0 ? 1 : b <= 0 ? 0 : p * race(a - 1, b, p) + (1 - p) * race(a, b - 1, p));
const closureOf = (sets, n) => { const all = 2 ** n - 1, have = new Set([0, all, ...sets.map((s) => add(s.map((x) => 2 ** (x - 1))))]); for (let grew = true; grew; ) { grew = false; for (const a of [...have]) for (const b of [...have]) for (const c of [all & ~a, a | b]) if (!have.has(c)) { have.add(c); grew = true; } } return have.size; };
const smallest = (ok, from = 1) => { let n = from; while (!ok(n)) n++; return n; };

// ---------- One check for each rung. It returns the answer worked out again: a number, a list (one per box),
// { v, tol } or { v, abs } to allow for a rough method, or true/false when it tested the given answer directly.
const CHECK = {
  'at-least-one': [
    (q) => { const [, s, w, g, m] = nums(q), k = TIMES[q.ask.match(/ (twice|three times), then/)[1]]; let hit = 0; for (let x = 0; x < s ** k; x++) for (let z = 1; z <= w; z++) if (z <= g || range(0, k - 1).some((i) => (Math.floor(x / s ** i) % s) + 1 >= m)) hit++; return hit / (s ** k * w); },
    (q) => { const [p, t] = nums(q); return smallest((n) => 1 - (1 - p) ** n > t); },
  ],
  'fair-shares': [
    (q) => { const [N, x, y, pot] = nums(q); return pot * race(N - x, N - y, 0.5); },
    (q) => { const [N, p, x, y] = nums(q); return race(N - x, N - y, p); },
  ],
  'dutch-book': [
    (q) => { const [k, S, ...cost] = nums(q); assert.equal(cost.length, k); return Math.abs(add(cost) - S); },
    (q) => { const [, a, b, i, u] = nums(q), pay = [[0, 0, 0, 0], [1, 0, 0, 1], [0, 1, 0, 1], [1, 1, 1, 1]], cost = [a, b, i, u]; let best = 0; for (let z = 0; z < 81; z++) { const t = range(0, 3).map((j) => (Math.floor(z / 3 ** j) % 3) - 1); best = Math.max(best, Math.min(...pay.map((s) => add(t.map((x, j) => x * (100 * s[j] - cost[j])))))); } return best; },
  ],
  arrangements: [(q) => strings(tallyOf(q)), (q) => strings(tallyOf(q), '', q.ask.match(/no two (.)s/)[1])],
  'stars-bars': [
    (q) => { const k = got(q, /= (\d+)\$/)[0], low = [...q.ask.matchAll(/\\ge (\d+)/g)].map((m) => +m[1]), go = (i, left) => (i === low.length - 1 ? +(left >= low[i]) : add(range(low[i], left).map((x) => go(i + 1, left - x)))); return go(0, k); },
    (q) => { const [k, n, cap] = nums(q), go = memo((i, left) => (i === 0 ? +(left === 0) : add(range(0, Math.min(cap, left)).map((x) => go(i - 1, left - x))))); return go(n, k); },
  ],
  committees: [
    (q) => { const [k, a, b, lo, least] = nums(q); return add(range(0, k).map((i) => (i >= lo && k - i >= least ? C(a, i) * C(b, k - i) : 0))); },
    (q) => { const [a, b, c, k] = nums(q); let t = 0; for (let i = 1; i <= k; i++) for (let j = 1; i + j < k; j++) t += C(a, i) * C(b, j) * C(c, k - i - j); return t / C(a + b + c, k); },
  ],
  'inclusion-exclusion': [
    (q) => { const [, N, a, b] = nums(q); return range(1, N).filter((x) => x % a === 0 || x % b === 0).length; },
    (q) => { const [, N, ...s] = nums(q), want = /exactly one/.test(q.ask) ? 1 : 0; return range(1, N).filter((x) => s.filter((a) => x % a === 0).length === want).length; },
  ],
  'event-algebra': [
    (q) => { const [a, b, w] = nums(q), both = a + b + w - 1; return /exactly one/.test(q.ask) ? a + b - 2 * both : /but B does not/.test(q.ask) ? a - both : /fails to happen/.test(q.ask) ? 1 - both : /B happens or A does not/.test(q.ask) ? 1 - (a - both) : null; },
    (q) => { const [A, B, D, ab, ad, bd, none] = nums(q), k = { one: 1, two: 2, three: 3 }[q.ask.match(/exactly (\w+)/)[1]], fits = range(0, 100).filter((t) => { const o = [A - ab - ad + t, B - ab - bd + t, D - ad - bd + t, ab - t, ad - t, bd - t, t]; return add(o) + none === 100; }); assert.equal(fits.length, 1); const t = fits[0]; return [0, A + B + D - 2 * (ab + ad + bd) + 3 * t, ab + ad + bd - 3 * t, t][k]; },
  ],
  'probability-bounds': [
    (q) => { const [a, b] = nums(q).map((x) => Math.round(100 * x)), or = q.ask.includes('\\cup'), can = range(0, 100).filter((x) => x <= a && x <= b && a + b - x <= 100).map((x) => (or ? a + b - x : x) / 100); return [Math.min(...can), Math.max(...can)]; },
    (q) => { const [a, b, i, c] = nums(q).map((x) => Math.round(100 * x)), all = !q.ask.includes('\\cup'), can = []; for (let x = 0; x <= 100; x++) { const d = all ? i : a + b - i; if (x <= d && x <= c && d + c - x <= 100) can.push((all ? x : d + c - x) / 100); } return [Math.min(...can), Math.max(...can)]; },
  ],
  'countable-additivity': [
    (q) => { const [n, p, s] = nums(q); let lo = 0; for (let i = 0; i < n; i++) lo += p - i * s; return [lo, n * p]; },
    (q) => { const x = q.data.x, [first] = got(q, /the set \$\\\{(\d+)/), [m] = got(q, /steps of (\d+)/), past = Number(q.ask.match(/is above (\d+)/)?.[1] ?? 0); let top = 0, all = 0; for (let k = 1; k < 3000; k++) if (k > past) { const w = x ** k; all += w; if (k >= first && (k - first) % m === 0) top += w; } return top / all; },
  ],
  conditioning: [
    (q) => { const [a, b] = nums(q), [, t, s] = q.ask.match(/Given that (.*), what is the probability that (.*)\?/), g = dice(t), f = dice(s); let n = 0, k = 0; for (let x = 1; x <= a; x++) for (let y = 1; y <= b; y++) if (g(x, y)) { n++; if (f(x, y)) k++; } return k / n; },
    (q) => { const [p, m] = nums(q); let n = 0, k = 0; for (let z = 0; z < 16; z++) { const [w1, x1, w2, x2] = [z & 1, z & 2, z & 4, z & 8].map(Boolean), pr = (w1 ? p : 1 - p) * (w2 ? p : 1 - p) * (x1 ? m : 1 - m) * (x2 ? m : 1 - m); if ((w1 && x1) || (w2 && x2)) { n += pr; if (w1 && w2) k += pr; } } return k / n; },
  ],
  'total-probability': [
    (q) => { const [, a, b, , c, d] = nums(q); let hit = 0; for (let i = 0; i < a + b; i++) for (let j = 0; j < c + d + 1; j++) if (j < c || (j === c + d && i < a)) hit++; return hit / ((a + b) * (c + d + 1)); },
    (q) => { const [, a, b, , c, d] = nums(q), want = /both white/.test(q.ask) ? 0 : /one of each/.test(q.ask) ? 1 : 2; let n = 0, k = 0; for (let i = 0; i < a + b; i++) for (let j = i + 1; j < a + b; j++) { const red = (i < a) + (j < a); n += c + red; if (red === want) k += c + red; } return k / n; },
  ],
  independence: [
    (q) => { const [a, u] = nums(q); return q.ask.includes('\\cup') ? (u - a) / (1 - a) : /B does not/.test(q.ask) ? 1 - u / a : (u - a) / (1 - 2 * a); },
    (q) => { const [a, b, c, t] = nums(q), only = [a - a * b - a * c + t, b - a * b - b * c + t, c - a * c - b * c + t], two = [a * b - t, a * c - t, b * c - t]; for (const x of [...only, ...two]) assert.ok(x > -1e-9); return 1 - add(only) - add(two) - t; },
  ],
  bayes: [
    (q) => { const n = nums(q), i = 'ABC'.indexOf(q.ask.match(/that machine (.)/)[1]); return (n[i] * n[i + 3]) / add([0, 1, 2].map((j) => n[j] * n[j + 3])); },
    (q) => { const [K] = got(q, /person in (\d+)/), [s, f] = got(q, /positive for (\d+)%.*? and (\d+)%/).map((x) => x / 100), [pos] = got(q, /has (\d+) positive/), neg = / 1 negative/.test(q.ask) ? 1 : 0, a = s ** pos * (1 - s) ** neg, b = (K - 1) * f ** pos * (1 - f) ** neg; return a / (a + b); },
  ],
  'monty-hall': [
    (q) => { const [a, b] = got(q, /ratio (\d+) : (\d+) : (\d+)/), two = /behind door 2\?/.test(q.ask), w = [a * 0.5, b]; return w[two ? 1 : 0] / add(w); },
    (q) => { const [d] = got(q, /(\d+)% of the time/).map((x) => x / 100), [p] = got(q, /door 3 in (\d+)%/).map((x) => x / 100), like = { 1: 0, 2: 0 }; for (const forget of [0, 1]) for (const prize of [1, 2]) like[prize] += (forget ? d : 1 - d) * (forget ? 0.5 : prize === 1 ? p : 1); return like[2] / (like[1] + like[2]); },
  ],
  'hidden-coin': [(q) => { const [a, b, p] = nums(q), k = TIMES[q.ask.match(/toss it (.*?), getting/)[1]]; return (a * 0.5 ** (k + 1) + b * p ** (k + 1)) / (a * 0.5 ** k + b * p ** k); }],
  'reading-cdf': [
    (q) => { const [, lo, l, h, hi] = q.ask.match(/P\((-?\d+) (\\le|<) X (\\le|<) (-?\d+)\)/); let before = 0, t = 0; for (const [x, F] of rows(q)) { if ((l === '<' ? x > +lo : x >= +lo) && (h === '<' ? x < +hi : x <= +hi)) t += F - before; before = F; } return t; },
    (q) => { const [, s, n] = nums(q); let v = new Map([['99,0', 1]]); for (let i = 0; i < n; i++) { const w = new Map(); for (const [k, p] of v) { const [a, b] = k.split(',').map(Number); for (let x = 1; x <= s; x++) { const z = `${Math.min(a, x)},${Math.max(b, x)}`; w.set(z, (w.get(z) ?? 0) + p / s); } } v = w; } const both = q.ask.match(/smallest is exactly (\d+) and the largest exactly (\d+)/), one = q.ask.match(/the (largest|smallest) is exactly (\d+)\?/); let t = 0; for (const [k, p] of v) { const [a, b] = k.split(',').map(Number); if (both ? a === +both[1] && b === +both[2] : (one[1] === 'largest' ? b : a) === +one[2]) t += p; } return t; },
  ],
  'function-of-rv': [
    (q) => { const { lo, hi, c, sq, y } = q.data; let n = 0, k = 0; for (let x = lo; x <= hi; x++) { const w = Math.abs(x) + 1; n += w; if ((sq ? x * x + c * x : Math.abs(2 * x - c)) === y) k += w; } return k / n; },
    (q) => { const h = { max: Math.max, gap: (x, y) => Math.abs(x - y), prod: (x, y) => x * y }[q.data.kind]; let t = 0; for (const [x, p] of rows(q)) for (const [y, , g] of rows(q)) if (h(x, y) === q.data.v) t += p * g; return t; },
  ],
  'which-model': [(q) => spread(law(q.data))[1], (q) => law(q.data).find(([x]) => x === q.data.at)[1]],
  'discrete-links': [
    (q) => { const v = tosses(q.data.n, answer(q)[0]); return Math.abs(v[q.data.k] / v[q.data.k - 1] - q.data.ratio) < 1e-7 * q.data.ratio + 1e-9; },
    (q) => { const [a, b, n, k] = nums(q), po = (l, i) => Math.exp(-l) * l ** i / range(1, i).reduce((x, y) => x * y, 1); return (po(a, k) * po(b, n - k)) / add(range(0, n).map((i) => po(a, i) * po(b, n - i))); },
  ],
  'poisson-counts': [
    (q) => { const [per, n, k] = nums(q), l = n / per; let t = 1, s = 1; for (let i = 1; i <= k; i++) { t *= l / i; s += t; } return s; },
    (q) => { const [l, k] = nums(q), more = /more than/.test(q.ask); let t = Math.exp(-l), all = 0, hit = 0; for (let i = 1; i < 80; i++) { t *= l / i; all += t; if (more ? i > k : i === k) hit += t; } return hit / all; },
  ],
  indicators: [
    (q) => { const d = q.data; if (d.t === 'runs') return runsMean(d.a, d.b, 0); if (d.t === 'empty') { let v = [1, ...Array(d.m).fill(0)]; for (let i = 0; i < d.n; i++) v = v.map((x, k) => (x * k) / d.m + (k ? (v[k - 1] * (d.m - k + 1)) / d.m : 0)); return add(v.map((x, k) => x * (d.m - k))); } if (d.t === 'seats') { const go = memo((n, k, last) => (n === 0 ? 0 : (k ? (k / n) * go(n - 1, k - 1, 1) : 0) + (n > k ? ((n - k) / n) * (last + go(n - 1, k, 0)) : 0))); return go(d.n, d.k, 0); } return add(range(0, Math.floor(d.k / 2)).map((j) => (j * C(d.c, j) * C(d.c - j, d.k - 2 * j) * 2 ** (d.k - 2 * j)) / C(2 * d.c, d.k))); },
    (q, r) => { const d = q.data; if (d.t === 'first') return goldWait(d.a, d.b, d.j); if (d.t === 'circle') return simulate(r, () => { const c = range(1, d.n).map(() => Math.floor(r() * d.b)); return c.filter((x, i) => x !== c[(i + 1) % d.n] && x !== c.at(i - 1)).length; }); return simulate(r, () => { const a = mix(r, range(1, d.n)); let top = 0, t = 0; if (d.t === 'inc') { for (let i = 0; i + d.k <= d.n; i++) { let ok = 1; for (let j = 1; j < d.k; j++) if (a[i + j] < a[i + j - 1]) ok = 0; t += ok; } return t; } a.forEach((x, i) => { if (x > top) { top = x; if (i >= d.n - d.k) t++; } }); return t; }); },
  ],
  'waiting-sums': [
    (q) => { const d = q.data; if (d.c) { let t = 0, go = 1; for (let k = 1; k <= d.c; k++) { const stop = k === d.c ? 1 : d.p; t += k * go * stop; go *= 1 - stop; } return t; } let t = 0; for (let x = 1; x <= d.a; x++) for (let y = 1; y <= d.b; y++) t += d.max ? Math.max(x, y) : Math.min(x, y); return t / (d.a * d.b); },
    (q) => { const { n, i, j, ok } = q.data; let v = Array(j).fill(0), t = 0; v[i] = 1; while (add(v) > 1e-13) { t += add(v); v = v.map((x, m) => x * (1 - (ok * (n - m)) / n) + (m ? (v[m - 1] * ok * (n - m + 1)) / n : 0)); } return t; },
  ],
  variance: [
    (q) => { const [m, v, a] = nums(q), [sg, b] = got(q, /X ([+-]) (\d+)\)/), f = (x) => (a * x + (sg === '-' ? -b : b)) ** 2, u = Math.sqrt(v); return (f(m - u) + f(m + u)) / 2; },
    (q) => { const [p, m, s] = nums(q), [a, b] = answer(q), [mean, v] = spread([[a, p], [b, 1 - p]]); return a < b && Math.abs(mean - m) < 1e-7 && Math.abs(v - s * s) < 1e-6; },
  ],
  'higher-moments': [
    (q) => { const [a, , b, , c] = nums(q); return { v: c - 3 * a * b + 2 * a ** 3, tol: 1e-6 }; },
    (q) => { const [n] = got(q, /X_\{?(\d+)\}?\$ are/), [v] = got(q, /variance (\d+)/), [f] = got(q, /\^4\] = (\d+)/), p = (v * v) / f, s = Math.sqrt(f / v); let d = [1]; for (let i = 0; i < n; i++) { const w = Array(d.length + 2).fill(0); d.forEach((x, k) => { w[k] += (x * p) / 2; w[k + 1] += x * (1 - p); w[k + 2] += (x * p) / 2; }); d = w; } return add(d.map((x, k) => x * ((k - n) * s) ** 4)); },
  ],
  densities: [
    (q) => { const f = fn(q.ask.match(/c\\,\((.*?)\)\$ for/)[1]), [b] = got(q, /x \\le (\d+)\$/), [up, t] = got(q, /P\(X (>|\\le) ([\d.]+)\)/), low = area(f, 0, t) / area(f, 0, b); return up === '>' ? 1 - low : low; },
    (q) => { const f = fn(q.ask.match(/proportional to \$(.*?)\$ on/)[1]), [a, b] = got(q, /\[(\d+), (\d+)\]/), m = [0, 1, 2].map((k) => area((x) => x ** k * f(x), a, b)); return m[2] / m[0] - (m[1] / m[0]) ** 2; },
  ],
  quantiles: [
    (q) => { const p = /median/.test(q.ask) ? 0.5 : got(q, /its ([\d.]+) quantile/)[0]; let t = 0; for (const [where, h] of rows(q)) { const [a, b] = where.split(' to ').map(Number); if (t + h * (b - a) >= p - 1e-12) return a + (p - t) / h; t += h * (b - a); } return null; },
    (q) => { const f = fn(q.ask.match(/f\(x\) = (.*?)\$ for/)[1]), [u] = got(q, /U = ([\d.]+)/), from = Number(q.ask.match(/for \$(\d+) \\le x/)?.[1] ?? q.ask.match(/x \\ge (\d+)/)?.[1]), x = answer(q)[0]; return Math.abs(area(f, from, x) - u) < 1e-5; },
  ],
  exponentials: [
    (q) => { const [t1, p, , t2] = nums(q); return p ** (t2 / t1); },
    (q) => { const { a, b, c, chain } = q.data, far = 40 / Math.min(a, b, c ?? 99); if (chain) return solve([[a + b, -b], [0, c]], [1, 1])[0]; if (c) return area((t) => b * Math.exp(-(b + c) * t) * (1 - Math.exp(-a * t)), 0, far, 20000); return area((t) => 1 - (1 - Math.exp(-a * t)) * (1 - Math.exp(-b * t)), 0, far, 20000); },
  ],
  'gamma-beta': [
    (q) => { const [m, v] = nums(q), [a, b] = answer(q); if (/gamma/.test(q.ask)) return Math.abs(a / b - m) < 1e-7 && Math.abs(a / b / b - v) < 1e-7; const M = [0, 1, 2].map((k) => area((x) => x ** (a - 1 + k) * (1 - x) ** (b - 1), 0, 1)); return Math.abs(M[1] / M[0] - m) < 1e-6 && Math.abs(M[2] / M[0] - (M[1] / M[0]) ** 2 - v) < 1e-6; },
    (q) => { const [a, b] = got(q, /Beta\}\((\d+), (\d+)\)/), f = fn(q.ask.match(/E\\left\[(.*?)\\right\]/)[1].replace(/X/g, 'x')), w = (x) => x ** (a - 1) * (1 - x) ** (b - 1); return area((x) => f(x) * w(x), 0, 1) / area(w, 0, 1); },
  ],
  'normal-table': [
    (q) => { const [m, v, a, b] = nums(q), s = Math.sqrt(v); return { v: Phi((b - m) / s) - Phi((a - m) / s), abs: 2e-4 }; },
    (q) => { const [p, a, u, b] = nums(q), [m, s] = answer(q); return Math.abs(Phi((a - m) / s) - p / 100) < 1e-4 && Math.abs(1 - Phi((b - m) / s) - u / 100) < 1e-4; },
  ],
  'normal-combinations': [
    (q) => { const [m1, v1, m2, v2, c] = nums(q), cut = /more than/.test(q.ask) ? c : -c; return { v: overBell((x) => 1 - Phi((x + cut - m1) / Math.sqrt(v1)), m2, v2), abs: 3e-4 }; },
    (q) => { const [rho, mx, sx, my, sy, x] = nums(q), z = (x - mx) / sx, f = (y) => { const w = (y - my) / sy; return Math.exp(-(z * z - 2 * rho * z * w + w * w) / (2 * (1 - rho * rho))); }, M = [0, 1, 2].map((k) => area((y) => (y - my) ** k * f(y), my - 12 * sy, my + 12 * sy, 6000)); return { v: [my + M[1] / M[0], Math.sqrt(M[2] / M[0] - (M[1] / M[0]) ** 2)], tol: 1e-4 }; },
  ],
  'joint-tables': [
    (q) => { const [V, i, U, at] = got(q, /P\((\w) = (\d) \\mid (\w) \\ge (\d)\)/); let n = 0, k = 0; matrix(q).forEach((row, x) => row.forEach((c, y) => { const s = { X: x, Y: y }; if (s[U] >= at) { n += c; if (s[V] === i) k += c; } })); return k / n; },
    (q) => { const [[a, b], [c]] = matrix(q), [j] = got(q, /Y = (\d)\)/), p0 = a / (a + c), y = [a / p0, b / p0]; return (1 - p0) * (j === 1 ? y[1] : 1 - y[0] - y[1]); },
  ],
  'joint-densities': [
    (q) => { const { a, b, m, n, s } = q.data; return { v: middle((x) => Math.min(b, Math.max(0, (s - m * x) / n)), 0, a) / (a * b), abs: 1e-5 }; },
    (q) => { const { i, j, t, x, hi } = q.data, f = (u, v) => u ** i * v ** j, over = (to) => area((u) => area((v) => f(u, v), 0, u, 60), 0, to, 300); if (t) return { v: [1 / over(1), area((v) => v * f(t, v), 0, t) / area((v) => f(t, v), 0, t)], tol: 1e-5 }; const p = over(x) / over(1); return { v: hi ? 1 - p : p, abs: 1e-6 }; },
  ],
  covariance: [
    (q) => { const [vx, vy, c] = nums(q), [, one, two] = q.ask.match(/Cov\}\(([^,]*),\\; (.*?)\)\$\?/), k = (s, l) => { const m = s.replace(/ /g, '').match(new RegExp(`([+-]?)(\\d*)${l}`)); return (m[1] === '-' ? -1 : 1) * (m[2] ? +m[2] : 1); }, u = [k(one, 'X'), k(one, 'Y')], v = [k(two, 'X'), k(two, 'Y')], S = [[vx, c], [c, vy]]; return add(u.flatMap((x, i) => v.map((y, j) => x * y * S[i][j]))); },
    (q) => { const { xs, w } = q.data, c = answer(q)[0], E = (f) => add(xs.map((x, i) => (w[i] * f(x)) / 6)), y = (x) => x * x + c * x; return Math.abs(E((x) => x * y(x)) - E((x) => x) * E(y)) < 1e-8; },
  ],
  correlation: [
    (q) => { const d = rows(q), m = [0, 1].map((k) => add(d.map((x) => x[k])) / d.length), s = (i, j) => add(d.map((x) => (x[i] - m[i]) * (x[j] - m[j]))); return s(0, 1) / Math.sqrt(s(0, 0) * s(1, 1)); },
    (q) => { const [sx, , sz, a, b] = nums(q), det = (c) => 1 + 2 * a * b * c - a * a - b * b - c * c, edge = (out) => { let i = a * b, o = out; for (let k = 0; k < 80; k++) { const m = (i + o) / 2; if (det(m) >= 0) i = m; else o = m; } return i * sx * sz; }; return { v: [edge(-1.01), edge(1.01)], tol: 1e-6 }; },
  ],
  'total-variance': [
    (q) => { const say = q.ask, [m, v] = got(q, /Each claim has mean (\d+) and variance (\d+)/); let d; if (/Poisson/.test(say)) { const [l] = nums(q); let p = Math.exp(-l); d = [[0, p]]; for (let n = 1; n < 120; n++) { p *= l / n; d.push([n, p]); } } else if (/anything from/.test(say)) { const [, s] = nums(q); d = range(1, s).map((n) => [n, 1 / s]); } else { const [n, w] = nums(q), u = Math.sqrt(w); d = [[n - u, 0.5], [n + u, 0.5]]; } const e = add(d.map(([n, p]) => p * n * m)), e2 = add(d.map(([n, p]) => p * (n * v + (n * m) ** 2))); return [e, e2 - e * e]; },
    (q) => { const d = q.data; if (d.t === 'mix') { const u = tosses(d.n, d.p), v = tosses(d.n, d.c); return spread(u.map((x, k) => [k, d.w * x + (1 - d.w) * v[k]]))[1]; } const [lo, hi, w, m1, m2] = d.t === 'stick' ? [d.a, d.b, () => 1, (x) => x / 2, (x) => (x * x) / 3] : [0, 1, (p) => p ** (d.a - 1) * (1 - p) ** (d.b - 1), (p) => d.n * p, (p) => d.n * p * (1 - p) + (d.n * p) ** 2], all = area(w, lo, hi), E = (f) => area((x) => w(x) * f(x), lo, hi) / all; return E(m2) - E(m1) ** 2; },
  ],
  'first-step': [
    (q) => { const n = nums(q); let m = 0; for (let i = 0; i < 5000; i++) m = n[0] * n[3] + n[1] * (n[4] + m) + n[2] * (n[5] + m); return m; },
    (q) => { const { s, p } = q.data, n = s.length, next = (k, c) => { const t = s.slice(0, k) + c; let l = Math.min(n, t.length); while (!t.endsWith(s.slice(0, l))) l--; return l; }, P = range(0, n).map((k) => { const row = Array(n + 1).fill(0); if (k < n) { row[next(k, 'H')] += p; row[next(k, 'T')] += 1 - p; } return row; }); return absorb(P, { [n]: 0 }, 1)[0]; },
  ],
  'change-of-variable': [
    (q) => { const { n, x, kind, m, a } = q.data, [g, back] = [[(u) => u ** m, (y) => y ** (1 / m)], [(u) => 1 / u, (y) => 1 / y], [(u) => -a * u, (y) => -y / a]][kind], y = g(x), h = 1e-5 * Math.abs(y); return { v: Math.abs(back(y + h) ** n - back(y - h) ** n) / (2 * h), tol: 1e-4 }; },
    (q) => { const { a, b, slope, t } = q.data, w = a + b, F = (x) => { const u = Math.min(1, Math.max(0, (x + a) / w)); return slope ? u * u : u; }, G = (y) => F(Math.sqrt(y)) - F(-Math.sqrt(y)), h = 1e-6 * t * t; return { v: (G(t * t + h) - G(t * t - h)) / (2 * h), tol: 1e-4 }; },
  ],
  jacobian: [(q) => { const { a, b, c, d, prod } = q.data, [u, v] = got(q, /at \$\\left\((-?[\d.]+), (-?[\d.]+)\\right\)/), [x, y] = solve([[a, b], [c, d]], [u, v]), P = [[0, 0], [a, c], [a + b, c + d], [b, d]], size = Math.abs(add(P.map(([s, t], i) => s * P[(i + 1) % 4][1] - t * P[(i + 1) % 4][0]))) / 2; return (prod ? 4 * x * y : x + y) / size; }],
  'order-statistics': [
    (q) => { const [n, , L] = nums(q), [t] = got(q, /by time \$([\d.]+)\$/), k = NTH[q.ask.match(/that the (\w+) to arrive/)[1]]; return add(tosses(n, t / L).slice(k)); },
    (q) => { const [n, mean] = nums(q), [k] = got(q, /failure number (\d+)\?/), i = Number(q.ask.match(/between failure number (\d+)/)?.[1] ?? 0), wait = (j) => (j ? area((t) => add(tosses(n, 1 - Math.exp(-t)).slice(0, j)), 0, 40, 1500) : 0); return { v: mean * (wait(k) - wait(i)), tol: 1e-4 }; },
  ],
  convolution: [
    (q) => { let t = 0; for (const [x, p] of rows(q)) for (const [, , y, g] of rows(q)) if (x + q.data.k * y === q.data.s) t += p * g; return t; },
    (q) => { const { a, b, s, cdf } = q.data; return { v: middle((x) => (cdf ? Math.min(b, Math.max(0, s - x)) : +(s - x > 0 && s - x < b)) / (a * b), 0, a, 40000), abs: 2e-4 }; },
  ],
  closure: [
    (q) => { const [a, b, c, d] = nums(q), right = plain(q.options[q.right]), n = (right.match(/-?\d+(\.\d+)?/g) ?? []).map(Number), f = q.data.fam; if (f === 'poi') return n[0] === a + b; if (f === 'nor') return n[0] === a + c && n[1] === b + d; return b === d ? n[0] === a + c && n[1] === b : /Not a member/.test(right); },
    (q) => { const [v, w, c] = nums(q); return { v: peak((a) => -(v * a * a + w * (1 - a) ** 2 + 2 * c * a * (1 - a)), -30, 30), tol: 1e-6 }; },
  ],
  pgf: [
    (q) => { const [m, k2] = logSlopes(fn(q.ask.match(/G\(s\) = (.*?)\$\. What/)[1], 's'), 1); return { v: [m, k2 + m], tol: 1e-3 }; },
    (q) => { const { top, sh, a, b, sq2, at } = q.data, den = sq2 ? [a * a, -2 * a * b, b * b] : [a, -b], out = []; for (let k = 0; k <= at; k++) { let x = k === sh ? top : 0; for (let j = 1; j < den.length; j++) if (k >= j) x -= den[j] * out[k - j]; out.push(x / den[0]); } return out[at]; },
  ],
  mgf: [
    (q) => ({ v: logSlopes(fn(q.ask.match(/M\(t\) = (.*?)\$ for \$t\$/)[1], 't'), 0), tol: 1e-3 }),
    (q) => { const { nor, gam, pts, n } = q.data; if (nor) return { v: overBell((x) => x ** n, ...nor), tol: 1e-6 }; if (pts) return add(pts.map(([x, w]) => (w * x ** n) / 10)); const [a, b] = gam, f = (k) => area((x) => x ** (a - 1 + k) * Math.exp(-b * x), 0, 60 / b, 20000); return { v: f(n) / f(0), tol: 1e-6 }; },
  ],
  branching: [
    (q) => { const { kids, p, k, only } = q.data; let v = new Map([[0, 1]]); for (let i = 0; i < k; i++) { const w = new Map(); for (const [z, x] of v) kids.forEach((c, j) => w.set(z + c, (w.get(z + c) ?? 0) + x * p[j])); v = w; } return add([...v].map(([z, x]) => (only && z === 0 ? 0 : x * p[0] ** z))); },
    (q) => { const { p, k } = q.data; let s = 0; for (let i = 0; i < 20000; i++) s = p[0] + p[1] * s + p[2] * s * s; return { v: s ** k, abs: p[0] === p[2] ? 5e-3 : 1e-5 }; },
  ],
  'markov-chebyshev': [
    (q) => { const [m, s, a] = nums(q); return Math.min(1, m / a, (s / (a - m)) ** 2); },
    (q) => { const { lo, hi, m, a } = q.data, up = /upper/.test(q.ask), xs = [...range(lo, hi), a - 1e-9]; let best = up ? 0 : 1; for (const x of xs) for (const y of xs) if (x <= m && y >= m && x < y) { const p = (y - m) / (y - x), t = (x >= a ? p : 0) + (y >= a ? 1 - p : 0); best = up ? Math.max(best, t) : Math.min(best, t); } return best; },
  ],
  'chernoff-hoeffding': [
    (q) => { const [lo, hi, e, p] = nums(q); return smallest((n) => 2 * Math.exp((-2 * n * e * e) / (hi - lo) ** 2) <= 1 - p + 1e-12); },
    (q) => { const d = q.data, K = { bin: (t) => d.n * Math.log(1 - d.p + d.p * Math.exp(t)), poi: (t) => d.l * (Math.exp(t) - 1), gam: (t) => d.n * Math.log(d.b / (d.b - t)) }[d.t], t = peak((x) => d.a * x - K(x), 0, d.t === 'gam' ? d.b - 1e-9 : 8); return { v: d.t === 'gam' ? t : Math.exp(t), tol: 1e-5 }; },
  ],
  'tail-proof': [(q) => { const { m, v, k, s } = q.data, B = Number(plain(q.claim).match(/\\le ([\d.]+)\$/)[1]); assert.ok(q.claim.includes(`mean ${m} and variance ${v}`) && q.claim.includes(`\\ge ${m + k}`)); assert.ok(Math.abs(B - (v + s * s) / (k + s) ** 2) < 1e-9 && B >= v / (v + k * k) - 1e-12); faultAt(q, [/E\[Y\^2\] = \d+ - /, /happens exactly when/, /is at most \$E\[Y \+ \d+\] \//, /= \(E\[Y\] \+/]); return true; }],
  'lln-rate': [
    (q) => { const n = nums(q), [v, e, p] = /poll/.test(q.ask) ? [0.25, ...n] : [n[0] ** 2, n[1], n[2]]; return smallest((k) => v / (k * e * e) <= 1 - p + 1e-9 * (1 - p), 1); },
    (q) => { const [p, k, h, n] = nums(q), at = (N) => (h + (N - k) * p) / N; return /After how many/.test(q.ask) ? smallest((N) => Math.abs(at(N) - p) <= n + 1e-10, k) : at(n); },
  ],
  'long-run-growth': [(q) => { const [, u, d] = nums(q), n = 400, f = tosses(n, 0.5), mean = add(f.map((p, k) => p * (k * Math.log(u) + (n - k) * Math.log(d)))) / n; return { v: [add([u, d]) / 2, Math.exp(mean)], tol: 1e-6 }; }],
  clt: [
    (q) => { const n = nums(q); if (/weights/.test(q.ask)) return { v: 1 - Phi((n[3] - n[0] * n[1]) / (n[2] * Math.sqrt(n[0]))), abs: 2e-4 }; const [p, N, k] = n, s = Math.sqrt(N * p * (1 - p)), least = /at least/.test(q.ask), v = least ? 1 - Phi((k - 0.5 - N * p) / s) : Phi((k + 0.5 - N * p) / s), true_ = add(tosses(N, p).filter((_, i) => (least ? i >= k : i <= k))); assert.ok(Math.abs(true_ - v) < 0.03); return { v, abs: 2.5e-3 }; },
    (q) => { const [p, c, pc, z] = nums(q).map((x, i) => (i < 3 ? x / 100 : x)); assert.ok(Math.abs(1 - Phi(z) - pc) < 5e-4); return smallest((n) => Math.abs(p - c) / Math.sqrt((p * (1 - p)) / n) >= z - 1e-9); },
  ],
  'berry-esseen': [(q) => { const { p, n } = q.data, E = (f) => p * f(1) + (1 - p) * f(0), s2 = E((x) => (x - p) ** 2), rho = E((x) => Math.abs(x - p) ** 3); return (0.4748 * rho) / (s2 ** 1.5 * Math.sqrt(n)); }],
  modes: [
    (q) => { const { a, b } = q.data, t = q.options[q.right], as = b > 1 + 1e-9, l1 = a < b - 1e-9, l2 = 2 * a < b - 1e-9; return /^In probability/.test(t) && !/not almost surely/.test(t) === as && /in \$L\^2\$$|and in \$L\^2\$/.test(t.replace(/but not in \$L\^2\$/, '')) === l2 && !/not in \$L\^1\$/.test(t) === l1; },
    (q) => { const { a, b, h } = q.data, [lo, hi] = got(q, /from (\d+) to (\d+) has/), hits = range(lo, hi).filter((n) => { const m = Math.floor(Math.log2(n)), j = n - 2 ** m; return a / b >= j / 2 ** m && a / b < (j + 1) / 2 ** m; }), size = (p, m) => 2 ** (h * p * m - m), pc = answer(q)[1]; assert.equal(hits.length, 1); return hits[0] === answer(q)[0] && size(pc * 0.99, 9000) < 1e-3 && size(pc * 1.01, 9000) > 1e3; },
  ],
  'delta-slutsky': [
    (q) => { const d = q.data, [g, x, v] = d.p ? [d.o ? (u) => u / (1 - u) : (u) => Math.log(u / (1 - u)), d.p, d.p * (1 - d.p)] : [[Math.log, (u) => u ** d.n, (u) => 1 / u, Math.sqrt][d.k], d.th, d.s2], N = 1e10, y = (z) => Math.sqrt(N) * (g(x + z * Math.sqrt(v / N)) - g(x)), slope = (y(1) - y(-1)) / 2; return { v: slope * slope, tol: 2e-3 }; },
    (q) => { const { m, s, a, b, kind } = q.data, N = 1e13, Y = (z) => { const x = m + (s * z) / Math.sqrt(N); return [a * z + b * x * x, x * z - b, (s * z) / x + b][kind]; }, e = overBell(Y), v = overBell((z) => (Y(z) - e) ** 2); return { v: [e, v], tol: 1e-3 }; },
  ],
  'chain-steps': [
    (q) => { const P = matrix(q), [i, j] = got(q, /in state (\d) now.*in state (\d) two/); let v = P.map((_, k) => +(k === i - 1)); v = step(step(v, P), P); return v[j - 1]; },
    (q) => { const [a, b, n] = nums(q), [x] = got(q, /is (\w+) or/), P = [[1 - a, a], [b, 1 - b]]; let v = got(q, /Today is (\w+)/)[0] === x ? [1, 0] : [0, 1]; for (let i = 0; i < n; i++) v = step(v, P); return v[0]; },
  ],
  'chain-structure': [
    (q) => { const out = q.show.table.rows.map((row) => String(row[1]).split(', ').map((x) => x - 1)), n = out.length, R = out.map((_, i) => range(0, n - 1).map((j) => i === j)); for (let t = 0; t < n; t++) for (let i = 0; i < n; i++) for (const j of out[i]) for (let k = 0; k < n; k++) R[i][k] ||= R[j][k]; const cls = new Set(R.map((row, i) => row.map((x, j) => +(x && R[j][i])).join(''))); return [cls.size, R.filter((row, i) => row.every((x, j) => !x || R[j][i])).length]; },
    (q) => { const out = q.show.table.rows.map((row) => String(row[1]).split(', ').map((x) => x - 1)), [s] = got(q, /of state (\d+)/); let v = new Set([s - 1]), g = 0; for (let t = 1; t < 200; t++) { v = new Set([...v].flatMap((i) => out[i])); if (v.has(s - 1)) g = hcf(g, t); } return g; },
  ],
  stationary: [
    (q) => { const P = matrix(q), { i, ret } = q.data; if (ret) return 1 + add(absorb(P, { [i]: 0 }, 1).map((h, j) => h * P[i][j])); let v = P.map(() => 0.25); for (let t = 0; t < 20000; t++) { const w = step(v, P); v = v.map((x, k) => (x + w[k]) / 2); } return v[i]; },
    (q) => { const P = matrix(q); let v = P.map(() => 1 / 3); for (let t = 0; t < 5000; t++) v = step(v, P); return v[got(q, /of state (\d)/)[0] - 1]; },
  ],
  mixing: [
    (q) => { const w = q.ask.match(/weights (.*?) on states/)[1].match(/\d+/g).map(Number), n = w.length, P = w.map((x, i) => w.map((y, j) => (i === j ? 0 : Math.min(1, y / x) / (n - 1)))); P.forEach((row, i) => { row[i] = 1 - add(row); }); const all = add(w), v = step(w.map((x) => x / all), P); v.forEach((x, i) => assert.ok(Math.abs(x - w[i] / all) < 1e-12)); const stay = q.ask.match(/staying at state (\d)/), go = q.ask.match(/from state (\d) to state (\d)/); return stay ? P[stay[1] - 1][stay[1] - 1] : P[go[1] - 1][go[2] - 1]; },
    (q) => { const { a, b, eps } = q.data, pi = b / (a + b); let u = 1, v = 0, n = 0; while (Math.max(Math.abs(u - pi), Math.abs(v - pi)) > eps) { [u, v] = [u, v].map((x) => x * (1 - a) + (1 - x) * b); n++; } return n; },
  ],
  'poisson-process': [
    (q) => { const [l, i] = nums(q), a = Number(q.ask.match(/first (\d+) hours/)?.[1] ?? 1), b = Number(q.ask.match(/following (\d+) hours/)?.[1] ?? 1), [j] = got(q, /and exactly (\d+)/), slots = 1; let c = slots; for (let k = 1; k <= i; k++) c *= (l * a) / k; for (let k = 1; k <= j; k++) c *= (l * b) / k; return c; },
    (q) => { const [n, H] = nums(q), t = Number(q.ask.match(/came in the first (\d+) minutes/)?.[1] ?? 1), po = (m, k) => { let p = Math.exp(-m); for (let i = 1; i <= k; i++) p *= m / i; return p; }, rate = 0.13, f = (k) => (po(rate * t, k) * po(rate * (H - t), n - k)) / po(rate * H, n), ev = q.ask.match(/event number (\d+)/); return ev ? add(range(+ev[1], n).map(f)) : f(got(q, /exactly (\d+) of them/)[0]); },
  ],
  thinning: [
    (q) => { const [a, b] = nums(q), [, x, y] = q.ask.match(/the (\w+) of the .*? arrives before the (\w+) of/); return race(NTH[x], NTH[y], a / (a + b)); },
    (q) => { const { a, b, t1, t2, v, s } = q.data, m = area((t) => a + b * t, t1, t2, 10); let p = Math.exp(-m), e = 0, e2 = 0; for (let n = 0; n < 700; n++) { e += p * n * v; e2 += p * (n * s * s + (n * v) ** 2); p *= m / (n + 1); } return { v: [e, e2 - e * e], tol: 1e-6 }; },
  ],
  reflection: [
    (q) => { const { n, L, st, en, miss } = q.data; let v = new Map([[`${st},0`, 1]]); for (let i = 0; i < n; i++) { const w = new Map(); for (const [k, c] of v) { const [h, hit] = k.split(',').map(Number); for (const d of [1, -1]) { const z = `${h + d},${hit || h + d === L ? 1 : 0}`; w.set(z, (w.get(z) ?? 0) + c); } } v = w; } return v.get(`${en},${miss ? 0 : 1}`) ?? 0; },
    (q) => { const { n, a, kind } = q.data; let v = new Map([['0,0', 1]]); for (let i = 0; i < n; i++) { const w = new Map(); for (const [k, c] of v) { const [h, m] = k.split(',').map(Number); for (const d of [1, -1]) { const z = `${h + d},${Math.max(m, h + d)}`; w.set(z, (w.get(z) ?? 0) + c / 2); } } v = w; } return add([...v].map(([k, c]) => { const m = Number(k.split(',')[1]); return (kind === 0 ? m === a : kind === 1 ? m >= a : m < a) ? c : 0; })); },
    (q) => { const { a, b, strict } = q.data, go = memo((x, y) => { if (strict ? x <= y && x + y > 0 : x < y) return 0; if (x === a && y === b) return 1; const l = a + b - x - y; return (x < a ? ((a - x) / l) * go(x + 1, y) : 0) + (y < b ? ((b - y) / l) * go(x, y + 1) : 0); }); return go(0, 0); },
  ],
  'gamblers-ruin': [
    (q) => { const { p, N, i, lose } = q.data; return ruin(N, i, p)[0] * (lose ? -1 : 1) + (lose ? 1 : 0); },
    (q) => { const { p, N, i, lazy } = q.data; return absorb(walkP(N, p, lazy), { 0: 0, [N]: 0 }, 1)[i]; },
  ],
  generators: [
    (q) => { const G = matrix(q), { i, t } = q.data; G.forEach((row) => assert.ok(Math.abs(add(row)) < 1e-9)); return solve(G.map((row, x) => (x === t ? row.map((_, j) => +(j === t)) : row)), G.map((_, x) => (x === t ? 0 : -1)))[i]; },
    (q) => { const { up, dn, i } = q.data, G = range(0, 3).map((x) => range(0, 3).map((y) => (y === x + 1 ? up[x] : y === x - 1 ? dn[y] : 0))); G.forEach((row, x) => { row[x] = -add(row); }); return solve(range(0, 3).map((y) => (y === 3 ? [1, 1, 1, 1] : range(0, 3).map((x) => G[x][y]))), [0, 0, 0, 1])[i]; },
  ],
  queues: [
    (q) => { const { l, m, kind, k } = q.data, v = [1]; while (v.at(-1) > 1e-16 && v.length < 3000) v.push((v.at(-1) * l) / m); const all = add(v), E = (f) => add(v.map((x, n) => (x * f(n)) / all)); return { v: [E((n) => n), (60 * E((n) => Math.max(0, n - 1))) / l, E((n) => +(n > k)), (60 * E((n) => n)) / l][kind], tol: 1e-6 }; },
    (q) => { const { l, m, K, kind } = q.data, v = [1]; for (let n = 0; n < K; n++) v.push((v[n] * l) / m); const all = add(v); return kind ? add(v.map((x, n) => (x * n) / all)) : m * (1 - v[0] / all); },
  ],
  compensators: [(q) => { const d = q.data, E = (f) => d.p * f(d.a) + (1 - d.p) * f(-d.b); if (d.t === 'mean') return E((x) => x); if (d.t === 'var') return E((x) => (x - E((y) => y)) ** 2); if (d.t === 'exp') return E((x) => d.z ** x); const [n] = got(q, /after (\d+) turns/); let v = [1]; for (let i = 0; i < n; i++) { const N = d.a + d.b + i * d.c, w = Array(v.length + 1).fill(0); v.forEach((x, k) => { const red = (d.a + k * d.c) / N; w[k + 1] += x * red; w[k] += x * (1 - red); }); v = w; } return add(v.map((x, k) => (x * (d.a + k * d.c)) / (d.a + d.b + n * d.c))); }],
  'optional-stopping': [
    (q) => { if (/fair game/.test(q.ask)) { const [, down, up] = nums(q), h = hcf(down, up); return { v: ruin((down + up) / h, down / h, 0.5)[0], tol: 1e-6 }; } if (/expected number of steps/.test(q.ask)) { const { a, b } = q.data; return { v: ruin(a + b, a, 0.5)[1], tol: 1e-6 }; } const [, p] = nums(q), [b, a] = got(q, /reaching (\d+) or \$-(\d+)/); return ruin(a + b, a, p)[0]; },
    (q) => { const { a, b, s } = q.data; assert.ok(q.claim.includes(`reaches ${b * s} or $-${a * s}$`)); assert.equal(Number(q.claim.match(/E\[T\] = (\d+)/)[1]), Math.round(ruin(a + b, a, 0.5)[1])); faultAt(q, [/so \$S_n\^2\$ is a martingale/, /at any finite random time/, /equally likely because/]); return true; },
  ],
  brownian: [
    (q) => { const k = [...q.ask.split('variance of')[1].matchAll(/([+-]?) ?(\d*)W\((\d+)\)/g)].map((m) => [(m[1] === '-' ? -1 : 1) * (m[2] ? +m[2] : 1), +m[3]]); return add(k.flatMap(([a, s]) => k.map(([b, t]) => a * b * Math.min(s, t)))); },
    (q) => { const { sg, T0, a, miss } = q.data, v = sg * sg * T0, stay = area((x) => bell(x, 0, v) - bell(2 * a - x, 0, v), a - 14 * Math.sqrt(v), a, 6000); return { v: miss ? stay : 1 - stay, abs: 2e-4 }; },
  ],
  'bridge-ito': [
    (q) => { const [, , t, w, s] = nums(q), f = (x) => bell(x, 0, s) * bell(w - x, 0, t - s), M = [0, 1, 2].map((k) => area((x) => (x - (s * w) / t) ** k * f(x), (s * w) / t - 40, (s * w) / t + 40, 8000)); return { v: [(s * w) / t + M[1] / M[0], M[2] / M[0] - (M[1] / M[0]) ** 2], tol: 1e-5 }; },
    (q) => { const d = q.data; if (d.c) return { v: overBell((x) => (d.c + d.k * x) ** d.n, 0, d.t), tol: 1e-6 }; const m = d.mu - (d.sg * d.sg) / 2; return Math.log(overBell((x) => Math.exp(d.p * x), m, d.sg * d.sg)); },
  ],
  likelihood: [
    (q) => { const { k, a, xs } = q.data, one = [(t, x) => (x - 1) * Math.log(1 - t) + Math.log(t), (t, x) => Math.log(t) - t * x, (t, x) => a * Math.log(t) - t * x, (t, x) => -0.5 * Math.log(t) - (x * x) / (2 * t), (t, x) => a * Math.log(t) + (x - a) * Math.log(1 - t)][k]; for (const x of xs) assert.ok(q.ask.includes(String(x))); return { v: peak((t) => add(xs.map((x) => one(t, x))), 1e-9, k === 0 || k === 4 ? 1 - 1e-9 : k === 3 ? 400 : 60), tol: 1e-5 }; },
    (q) => { const { n, th, c } = q.data; if (c === 'mom') return (4 * area((x) => (x - th / 2) ** 2 / th, 0, th)) / n; const k = { mle: 1, fix: (n + 1) / n, min: n + 1 }[c], f = (x) => (n * (c === 'min' ? th - x : x) ** (n - 1)) / th ** n; return { v: area((x) => (k * x - th) ** 2 * f(x), 0, th), tol: 1e-6 }; },
  ],
  fisher: [(q) => { const { k, n, p, l } = q.data, th = k === 0 || k === 3 ? p : l, h = 1e-5, info = (pmf, xs) => add(xs.map((x) => pmf(th, x) * ((Math.log(pmf(th + h, x)) - Math.log(pmf(th - h, x))) / (2 * h)) ** 2)); const I = k === 0 ? info((t, x) => (x ? t : 1 - t), [0, 1]) : k === 1 ? info((t, x) => { let v = Math.exp(-t); for (let i = 1; i <= x; i++) v *= t / i; return v; }, range(0, 60)) : k === 3 ? info((t, x) => t * (1 - t) ** (x - 1), range(1, 400)) : area((x) => th * Math.exp(-th * x) * (1 / th - x) ** 2, 0, 40 / th, 8000); return { v: 1 / (n * I), tol: 1e-4 }; }],
  conjugate: [
    (q) => { const { a, b, h, n, kind } = q.data, f = (p) => p ** (a - 1 + h) * (1 - p) ** (b - 1 + n - h); if (kind === 1) return { v: peak((p) => (a - 1 + h) * Math.log(p) + (b - 1 + n - h) * Math.log(1 - p), 1e-12, 1 - 1e-12), abs: 1e-6 }; return { v: area((p) => p ** (kind ? 2 : 1) * f(p), 0, 1) / area(f, 0, 1), tol: 1e-6 }; },
    (q) => { if (/normal with mean/.test(q.ask)) { const [m, t2, n, s2, x] = nums(q), f = (u) => Math.exp(-((u - m) ** 2) / (2 * t2) - (n * (x - u) ** 2) / (2 * s2) + ((x - m) ** 2) / (2 * (t2 + s2 / n))), M = [0, 1, 2].map((k) => area((u) => (u - m) ** k * f(u), Math.min(m, x) - 60, Math.max(m, x) + 60, 20000)); return { v: [m + M[1] / M[0], M[2] / M[0] - (M[1] / M[0]) ** 2], tol: 1e-5 }; } const [a, b, ...xs] = nums({ ask: q.ask.split('. What')[0] }), A = a + add(xs), top = 1.5 * A + 40, w = (l) => Math.exp((A - 1) * Math.log(l + 1e-300) - (b + xs.length) * l), E = (f) => area((l) => f(l) * w(l), 0, top, 20000) / area(w, 0, top, 20000), e = E((l) => l); return { v: /variance of the next/.test(q.ask) ? E((l) => l + l * l) - e * e : e, tol: 1e-5 }; },
  ],
  intervals: [
    (q) => { const n = nums(q); let m, se, z; if (/said yes/.test(q.ask)) { m = n[1] / n[0]; se = Math.sqrt((m * (1 - m)) / n[0]); } else { m = n[2]; se = n[1] / Math.sqrt(n[0]); } [z] = got(q, /z = ([\d.]+)/); const [level] = got(q, /a (\d+)% confidence/); assert.ok(Math.abs(2 * Phi(z) - 1 - level / 100) < 5e-4); return [m - z * se, m + z * se]; },
    (q) => { const [n0, l0, a, b, l1, n1] = nums(q), z = { 90: 1.645, 95: 1.96, 99: 2.576 }, sd = ((b - a) / 2 / z[l0]) * Math.sqrt(n0); return (2 * z[l1] * sd) / Math.sqrt(n1); },
  ],
  testing: [
    (q) => { const [m, s, n, x] = nums(q), z = (x - m) / (s / Math.sqrt(n)); return { v: /different from/.test(q.ask) ? 2 * (1 - Phi(Math.abs(z))) : /greater than/.test(q.ask) ? 1 - Phi(z) : Phi(z), abs: 3e-4 }; },
    (q) => { const { s, d, za, tw } = q.data, [pw] = got(q, /probability (0\.\d+) of rejecting/), n = smallest((k) => Phi((d * Math.sqrt(k / tw)) / s - za) >= pw); return { v: n, abs: 1.01 + n / 300 }; },
  ],
  entropy: [
    (q) => { const p = rows(q).map((x) => x[1]), n = /entropy/.test(q.ask) ? 1 : got(q, /message of (\d+)/)[0]; assert.ok(Math.abs(add(p) - 1) < 1e-12); return -n * add(p.map((x) => x * Math.log2(x))); },
    (q) => { const w = rows(q).map((x) => x[1] / 100).sort((a, b) => b - a); let best = 99; const go = (i, last, room, cost) => { if (i === w.length) { best = Math.min(best, cost); return; } for (let l = last; l <= 6; l++) if (2 ** -l <= room + 1e-12) go(i + 1, l, room - 2 ** -l, cost + w[i] * l); }; go(0, 1, 1, 0); return best; },
  ],
  divergence: [
    (q) => { const t = rows(q), code = /you use a code/.test(q.ask), [, a] = q.ask.match(code ? /follow (\w),/ : /D\((\w)/), pq = t.map(([, p, s]) => (a === 'P' ? [p, s] : [s, p])); return add(pq.map(([p, s]) => (code ? -p * Math.log2(s) : p * Math.log2(p / s)))); },
    (q) => { const d = q.data ?? {}, inf = (J) => { const r = J.map(add), c = J[0].map((_, j) => add(J.map((row) => row[j]))); return add(J.flatMap((row, i) => row.map((x, j) => (x ? x * Math.log2(x / (r[i] * c[j])) : 0)))); }; if (d.er) return d.m * inf(range(0, d.n - 1).map((i) => [...range(0, d.n - 1).map((j) => (i === j ? (1 - d.er) / d.n : 0)), d.er / d.n])); if (d.e) return d.m * inf([[(1 - d.e) / 2, d.e / 2], [d.e / 2, (1 - d.e) / 2]]); return inf(matrix(q)); },
  ],
  'naive-bayes': [(q) => { const [pr] = nums(q), [V] = got(q, /has (\d+) words/), [a] = got(q, /adding (\d+)/), f = ([x, y, n]) => ((x + a) * (y + a)) / (n + a * V) ** 2, [s, h] = matrix(q); return (pr * f(s)) / (pr * f(s) + (1 - pr) * f(h)); }],
  'ml-estimation': [
    (q) => { if (/logistic/.test(q.ask)) { const [p, , k, c] = nums(q), b = Math.log(p / (1 - p)) + c * Math.log(k); return 1 / (1 + Math.exp(-b)); } const { xs, ys, s2, t2 } = q.data; return { v: peak((w) => -add(xs.map((x, i) => (ys[i] - w * x) ** 2)) / (2 * s2) - (w * w) / (2 * t2), -50, 50), abs: 1e-6 }; },
    (q) => { const { n, h1, h2, a, b } = q.data, seq = (h) => range(1, n).map((i) => i <= h), like = (p, h) => seq(h).reduce((x, up) => x * (up ? p : 1 - p), 1), g = [h1, h2].map((h) => like(a, h) / (like(a, h) + like(b, h))), Q = (t) => g[0] * Math.log(like(t, h1)) + g[1] * Math.log(like(t, h2)); return { v: peak(Q, 1e-9, 1 - 1e-9), abs: 1e-5 }; },
  ],
  'monte-carlo': [(q) => { const d = q.data; if (!d) { const [A, n, k] = nums(q); return A * Math.sqrt(((k / n) * (1 - k / n)) / n); } const f = (x) => d.c * x ** d.k, m = area(f, 0, d.L) / d.L, v = area((x) => (f(x) - m) ** 2, 0, d.L) / d.L; return d.L * Math.sqrt(v / d.n); }],
  'sampling-methods': [
    (q) => { if (/propose X uniform/.test(q.ask)) { const { c, b, k } = q.data, f = (x) => add(c.map((a, i) => a * x ** i)), top = Math.max(...range(0, 5000).map((i) => f((b * i) / 5000))); return { v: (k * b * top) / area(f, 0, b), tol: 1e-5 }; } const t = rows(q), w = t.map(([, p, s, m]) => (m * p) / s), tot = add(t.map(([x], i) => x * w[i])); return tot / (/divided by their total/.test(q.ask) ? add(w) : add(t.map((x) => x[3]))); },
    (q) => { const f = fn(q.ask.match(/f\(u\) = (.*?)\$ with/)[1], 'u'), v = (g) => { const m = area(g, 0, 1); return area((x) => (g(x) - m) ** 2, 0, 1); }; return { v: v(f) / 2 / v((x) => (f(x) + f(1 - x)) / 2), tol: 1e-6 }; },
  ],
  'sigma-algebras': [(q) => { const n = closureOf(q.data.sets, q.data.n); return /How many events/.test(q.ask) ? n : Math.log2(n); }],
  'mixed-laws': [(q) => { const { low, jump, at, b, kind, c } = q.data, [f1, f2] = [...plain(q.ask).matchAll(/F\(x\) = (.*?)\$ for/g)].map((m) => fn(m[1])), F = (x) => (x < 0 ? 0 : x < at ? f1(x) : x <= b ? f2(x) : 1); assert.ok(Math.abs(F(b) - 1) < 1e-9 && Math.abs(f1(0) - low / 10) < 1e-9 && Math.abs(f2(at) - f1(at) - jump / 10) < 1e-9); if (kind === 0) return F(at) - F(at - 1); if (kind === 1) return { v: middle((x) => 1 - F(x), 0, at) + middle((x) => 1 - F(x), at, b), tol: 1e-7 }; return { v: F(c - 1e-10), abs: 1e-8 }; }],
  'measure-zero': [
    (q) => area(fn(q.ask.match(/f\(x\) = ([^$]*)\$ at every irrational/)[1]), 0, got(q, /\[0, (\d+)\]\$\?/)[0], 200),
    (q) => { const d = q.data; if (d.keep) { let left = 1; for (let i = 0; i < d.m; i++) left -= left * (1 - d.keep); return d.y ? left : 1 - left; } let left = 1, n = 1; for (let i = 1; i < 2000; i++) { const cut = d.c * d.w ** i; left -= n * cut; n *= 2; if (n * cut < 1e-15) break; } return left; },
  ],
  'lebesgue-integral': [
    (q) => { const d = q.data; if (d.P !== undefined) return add(range(0, 40).map((x) => ((x >= d.p && x < d.P ? d.a : 0) + (x >= d.u && x < d.U ? d.b : 0)) ** 2)); if (d.n) return middle((x) => d.c * Math.floor(d.n * x) ** d.k, 0, 1, d.n * 10); return middle((x) => Math.floor(d.c * x), 0, d.b, d.c * d.b * 10); },
    (q) => { const { kind, a, b, c, k, p } = q.data; const n = 1e6; if (kind === 0) return { v: area((x) => a * x ** k, 0, 1) + middle(() => b * c * n, 0, 1 / (c * n), 10), tol: 1e-6 }; if (kind === 1) return { v: area((u) => a * ((n + 1) / n) * Math.exp(-u) * (1 + b * Math.exp((-u * k) / n)), 0, 60, 6000), tol: 1e-4 }; if (kind === 2) return { v: middle((x) => (a * n * x ** k) / (c + n * x), 0, b, 200000), tol: 1e-3 }; return { v: area((u) => a * ((b * u) / n) ** p * (1 - u / n) ** n * n ** (p + 1) * (b / n), 0, 80, 8000), tol: 1e-3 }; },
  ],
  'limit-swap': [(q) => { const { a, b, k } = q.data, n = 1e7, v = area((x) => b * Math.exp(-a * x) * Math.cos(x ** k / n), 0, 40 / a, 6000); assert.ok(Math.abs(v - Number(plain(q.claim).match(/= ([\d.]+)\$$/)[1])) < 1e-4); faultAt(q, [/uniformly in/, /constant bound is integrable/, /increases with \$n\$/, /on its own/]); return true; }],
  'given-sigma-algebra': [
    (q) => { const [, n] = nums(q), prop = /proportional/.test(q.ask), [sg, c, at] = got(q, /\\omega\^2 ([+-]) (\d*)\\omega\$.*\\omega = (\d+)\$\?/), say = q.ask, k = (re) => { const m = say.match(re); return m && +m[1]; }, md = k(/divided by (\d+)/), le = k(/is at most (\d+)/), ab = k(/\|\\omega - (\d+)\|/), mx = k(/larger of \$\\omega\$ and (\d+)/), cell = (w) => (md ? w % md : le ? w <= le : ab ? Math.abs(w - ab) : Math.max(w, mx)); let s = 0, t = 0; for (let w = 1; w <= n; w++) if (cell(w) === cell(at)) { const p = prop ? w : 1; t += p; s += p * (w * w + (sg === '-' ? -1 : 1) * (c || 1) * w); } return s / t; },
    (q) => { const pts = rows(q).flatMap(([p, m, s]) => [[m - s, p / 2, m], [m + s, p / 2, m]]), E = (f) => add(pts.map(([x, p, m]) => p * f(x, m))), mean = E((x) => x); return [E((x, m) => (x - m) ** 2), E((x, m) => (m - mean) ** 2), E((x) => (x - mean) ** 2)][q.data.kind]; },
  ],
  doob: [
    (q) => { const d = q.data; if (d.need) return add(tosses(d.left, d.p).slice(d.need)); if (d.v) { const l = d.n - d.k, u = Math.sqrt(d.v); return add(tosses(l, 0.5).map((p, i) => p * (d.s + l * d.m + (2 * i - l) * u) ** 2)); } const w = [0.1, 0.3, 0.05, 0.25, 0.3], conv = (v) => { const o = Array(v.length + 4).fill(0); v.forEach((x, i) => w.forEach((y, j) => { o[i + j] += x * y; })); return o; }, sumOf = (n) => { let v = [1]; for (let i = 0; i < n; i++) v = conv(v); return v; }, A = sumOf(d.k), B = sumOf(d.n - d.k), s = Math.min(d.s, 4 * d.n - 1); let t = 0, all = 0; A.forEach((x, i) => { const p = x * (B[s - i] ?? 0); all += p; t += p * i; }); return ((t / all) * d.s) / s; },
    (q) => { const { k, l, ratio, c, extra } = q.data, e = 1e-4, F = (y) => Math.min(1, Math.max(0, y)) ** (l + 1), w = (x) => (k + 1) * x ** k * (ratio ? F(x * (1 + e)) - F(x * (1 - e)) : F(x + e) - F(x - e)); return { v: c * (middle((x) => x * w(x), 0, 1) / middle(w, 0, 1)) + extra, tol: 1e-3 }; },
  ],
  'sum-identities': [
    (q) => { const { x, a, b, m } = q.data; let t = 0; for (let k = m; k < 3000; k++) t += (a + b * k) * x ** k; return t; },
    (q) => { const { kind, n, c, a, b, k, pw } = q.data; return kind === 0 ? add(range(0, n).map((j) => j * C(n, j) * c ** j)) : kind === 1 ? add(range(0, k).map((j) => C(a, j) * C(b, k - j))) : kind === 2 ? add(range(k, n + k).map((j) => C(j, k))) : kind === 3 ? add(range(0, n).map((j) => j * (j - 1) * C(n, j) * pw ** j)) : add(range(0, k).map((j) => j * C(a, j) * C(b, k - j))); },
  ],
  'key-integrals': [(q) => { const d = q.data; if (d.al) { const m = d.bb / (2 * d.al), f = (x) => Math.exp(-d.al * (x - m) ** 2), r = 12 / Math.sqrt(d.al), M = [0, 2].map((k) => area((x) => x ** k * f(x), m - r, m + r, 4000)); return { v: M[1] / M[0], tol: 1e-6 }; } if (d.a) return { v: area((x) => (d.b * x ** d.p + d.c * x ** d.m) * Math.exp(-d.a * x), 0, 70 / d.a, 20000), tol: 1e-6 }; const tail = (s, X) => { const e = s - d.p + 1; return (X ** e - 1) / e; }, s = answer(q)[0]; return tail(s - 0.05, 1e300) < 21 && tail(s + 0.05, 1e300) > 1e6; }],
  'covariance-matrices': [
    (q) => { const { v, a, b } = q.data, ok = (c) => v[0] * (v[1] * v[2] - c * c) - a * (a * v[2] - b * c) + b * (a * c - b * v[1]) >= 0, edge = (out) => { let i = (a * b) / v[0], o = out; for (let k = 0; k < 90; k++) { const m = (i + o) / 2; if (ok(m)) i = m; else o = m; } return i; }; return { v: [edge(-40), edge(40)], tol: 1e-6 }; },
    (q) => { const { A, B, D } = q.data; let hi = -1e9, lo = 1e9; const f = (t) => A * Math.cos(t) ** 2 + 2 * B * Math.cos(t) * Math.sin(t) + D * Math.sin(t) ** 2; for (let i = 0; i < 40000; i++) { const y = f((Math.PI * i) / 40000); hi = Math.max(hi, y); lo = Math.min(lo, y); } return { v: /What fraction/.test(q.ask) ? hi / (hi + lo) : [hi, lo], abs: 1e-4 }; },
  ],
};

for (const chapter of book.chapters) for (const skill of chapter.skills) test(`${chapter.n} ${skill.name}`, () => {
  assert.equal(CHECK[skill.id]?.length, skill.rungs.length, `${skill.id} needs one check for each rung`);
  skill.rungs.forEach(([, , make], k) => { for (let i = 0; i < 40; i++) {
    const r = seeded(50021 + 7919 * i + k); let q; while (!(q = make(r)));
    const again = CHECK[skill.id][k](q, r), say = `${skill.id}[${k}] ${q.ask}${q.show ? ` ${JSON.stringify(q.show)}` : ''}`;
    if (typeof again === 'boolean') { assert.ok(again, `${say}\nbook: ${q.kind === 'pick' ? q.options[q.right] : q.kind === 'flaw' ? q.bad : answer(q)}`); continue; }
    const { v, tol = 1e-7, abs = 0 } = again !== null && typeof again === 'object' && !Array.isArray(again) ? again : { v: again }, want = [v].flat(), have = answer(q); assert.equal(have.length, want.length, say);
    have.forEach((x, j) => assert.ok(Number.isFinite(want[j]) && Math.abs(x - want[j]) <= Math.max(abs, tol * (1 + Math.abs(x))), `${say}\nbook ${x}, worked out again ${want[j]}`));
  } });
});
