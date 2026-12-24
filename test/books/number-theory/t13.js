// Chapter 13. Partitions are counted by listing them or by a recursion on the largest part, products are multiplied out,
// sequences are run term by term (or by matrix powers for huge indices), periods are found by walking until the pair (0, 1) returns.
import { I, R, assert, cap, caps, hcf, md, nums, prime, primes } from './lib.js';
const { floor, log, PI, sqrt } = Math, B = BigInt, one = (s) => (s === '' || s === '+' ? 1 : s === '-' ? -1 : Number(s.replace(/\s/g, '')));
const once = (f) => { let v; return () => (v ??= f()); };
const drop = (q, f) => { if (q.data.mode === 'drop') q.options.forEach((o, i) => assert.equal(Boolean(f(o)), i === q.right, `${q.ask}: ${o}`)); return true; };
/** Partitions of n into parts k with ok(k), each used at most `most` times, by the largest part. */
const pc = (n, ok = () => true, most = Infinity) => { const memo = new Map(), go = (m, k) => { if (m === 0) return 1; if (k === 0) return 0; const key = m * 4096 + k; if (memo.has(key)) return memo.get(key); let s = go(m, k - 1); if (ok(k)) for (let j = 1; j <= most && j * k <= m; j++) s += go(m - j * k, k - 1); memo.set(key, s); return s; }; return go(n, n); };
const LIST = [], list = (n) => (LIST[n] ??= n === 0 ? [[]] : (() => { const o = []; const go = (m, k, t) => { if (m === 0) { o.push(t); return; } for (let a = Math.min(m, k); a >= 1; a--) go(m - a, a, [...t, a]); }; go(n, n, []); return o; })());
/** Counts the partitions of n with parts at most max that pass allow, and the whole list pass pred; one at a time, nothing kept. */
const count = (n, pred = () => true, max = n, allow = () => true, strict = false) => { let c = 0; const t = [], go = (m, k) => { if (m === 0) { if (pred(t)) c++; return; } for (let a = Math.min(m, k); a >= 1; a--) if (allow(a)) { t.push(a); go(m - a, strict ? a - 1 : a); t.pop(); } }; go(n, max); return c; };
const box = (n, k, m) => count(n, (l) => l.length <= k, m);
/** Partitions with neighbouring parts at least 2 apart, the largest part at most k. */
const GAP = new Map(), gap = (n, k) => { if (n === 0) return 1; if (k <= 0) return 0; const key = n * 1000 + k; if (!GAP.has(key)) { let s = 0; for (let a = Math.min(n, k); a >= 1; a--) s += gap(n - a, a - 2); GAP.set(key, s); } return GAP.get(key); }, gaps = (n) => gap(n, n);
const P = R(201, (n) => pc(n));
/** Multiplies a series by (1 + c q^e), in place, up to its length. */
const MP = 2147483647, times = (s, c, e) => { for (let i = s.length - 1; i >= e; i--) s[i] = md(s[i] + c * s[i - e], MP); return s; }, signed = (s) => s.map((x) => (x > MP / 2 ? x - MP : x));
const FB = (() => { const f = [0n, 1n]; while (f.length < 310) f.push(f.at(-1) + f.at(-2)); return f; })();
const walk = (P_, Q, m) => { let [a, b, k, z] = [0, 1 % m, 0, 0]; do { [a, b] = [b, md(P_ * b - Q * a, m)]; k++; if (!z && a === 0) z = k; } while (a !== 0 || b !== 1 % m); return [z, k]; };
const mpow = (M, n, m) => { const mul = (X, Y) => [[(X[0][0] * Y[0][0] + X[0][1] * Y[1][0]) % m, (X[0][0] * Y[0][1] + X[0][1] * Y[1][1]) % m], [(X[1][0] * Y[0][0] + X[1][1] * Y[1][0]) % m, (X[1][0] * Y[0][1] + X[1][1] * Y[1][1]) % m]]; let Rr = [[1n, 0n], [0n, 1n]]; for (let k = n; k > 0n; k /= 2n) { if (k % 2n) Rr = mul(Rr, M); M = mul(M, M); } return Rr; };
const fibMod = (n, m) => Number(mpow([[1n, 1n], [1n, 0n]], B(n), B(m))[0][1]);
const jacobi = (a, n) => { a = md(a, n); let t = 1; while (a) { while (a % 2 === 0) { a /= 2; if ([3, 5].includes(n % 8)) t = -t; } [a, n] = [n, a]; if (a % 4 === 3 && n % 4 === 3) t = -t; a %= n; } return n === 1 ? t : 0; };
/** The right side of u_{n+2} = a u_{n+1} + b u_n, read back as [a, b]. */
const rec = (s, u = 'u') => { const t = s.replace(/\s/g, ''), m = t.match(new RegExp(`^(-?\\d*)${u}_\\{n\\+1\\}(?:([+-])(\\d*)${u}_n)?$`)); if (m) return [one(m[1]), m[2] ? one(m[2] + (m[3] || '1')) : 0]; const k = t.match(new RegExp(`^(-?\\d*)${u}_n$`)); assert.ok(k, s); return [0, one(k[1])]; };
const run = (a, b, u0, u1, n) => { let [x, y] = [u0, u1]; for (let i = 0; i < n; i++) [x, y] = [y, a * y + b * x]; return x; };
const KINDS = [[/k=1\}\^\{4\}\(1 \+/, (k) => k <= 4, 1], [/k=1\}\^\{4\}\\frac/, (k) => k <= 4, Infinity], [/3 \\nmid k/, (k) => k % 3, Infinity], [/x\^k \+ x\^\{2k\}/, () => true, 2], [/\(1 \+ x\^\{2k-1\}\)/, (k) => k % 2, 1], [/x\^\{2k-1\}\}/, (k) => k % 2, Infinity], [/x\^\{2k\}\}/, (k) => k % 2 === 0, Infinity], [/\(1 \+ x\^k\)/, () => true, 1], [/\\frac\{1\}\{1 - x\^k\}/, () => true, Infinity]];
const DESC = [[/distinct parts at most \$4\$/, (l) => new Set(l).size === l.length && l.every((a) => a <= 4)], [/distinct odd parts/, (l) => new Set(l).size === l.length && l.every((a) => a % 2)], [/distinct parts/, (l) => new Set(l).size === l.length], [/into odd parts/, (l) => l.every((a) => a % 2)], [/into even parts/, (l) => l.every((a) => a % 2 === 0)], [/three times or more/, (l) => l.every((a) => l.filter((b) => b === a).length < 3)], [/divisible by \$3\$/, (l) => l.every((a) => a % 3)], [/parts at most \$4\$/, (l) => l.every((a) => a <= 4)], [/without any condition/, () => true]];
const series = (ok, most, N) => { const s = R(N + 1, (i) => (i ? 0 : 1)); for (let k = 1; k <= N; k++) if (ok(k)) { if (most === 1) times(s, 1, k); else if (most === 2) { const c = s.slice(); for (let i = N; i >= k; i--) s[i] += c[i - k] + (i >= 2 * k ? c[i - 2 * k] : 0); } else for (let i = k; i <= N; i++) s[i] += s[i - k]; } return s; };
const THETA2 = once(() => { const s = R(301, (i) => (i ? 0 : 1)); for (let k = 1; k <= 150; k++) { times(s, -1, 2 * k); times(s, -1, 2 * k); for (let j = 0; j < 4; j++) times(s, 1, 2 * k - 1); } return signed(s); });
const CUBE = once(() => { const s = R(5001, (i) => (i ? 0 : 1)); for (let k = 1; k <= 5000; k++) for (let j = 0; j < 3; j++) times(s, -1, k); return signed(s); });
/** q times the fourth power of the product, multiplied out; and the partition numbers up to 2000, exactly. */
const FOURTH = once(() => { const s = R(61, (i) => (i ? 0 : 1)); for (let k = 1; k <= 60; k++) for (let j = 0; j < 4; j++) times(s, -1, k); return [0, ...signed(s)]; });
const PBIG = once(() => { const s = R(2001, (i) => (i ? 0n : 1n)); for (let k = 1; k <= 2000; k++) for (let i = k; i <= 2000; i++) s[i] += s[i - k]; return s; });
const PMOD = {}, powMod = (p, E) => (PMOD[`${p} ${E}`] ??= (() => { const N = 1000, c = [1]; for (let j = 1; j <= E; j++) c.push((c[j - 1] * (E - j + 1)) / j); const s = R(N + 1, (i) => (i ? 0 : 1)); for (let k = 1; k <= N; k++) { const o = s.slice(); for (let i = k; i <= N; i++) { let t = 0; for (let j = 1; j <= E && j * k <= i; j++) t += (j % 2 ? -1 : 1) * md(c[j], p) * o[i - j * k]; s[i] = md(o[i] + t, p); } } return s; })());
const franklin = (l) => { const s = l.at(-1); let g = 1; while (g < l.length && l[g] === l[g - 1] - 1) g++; return s <= g ? l.slice(0, -1).map((a, i) => (i < s ? a + 1 : a)) : [...l.map((a, i) => (i < g ? a - 1 : a)), g]; };
const merge = (l) => { const c = {}; for (const u of l) c[u] = (c[u] ?? 0) + 1; const o = []; for (const [u, k] of Object.entries(c)) for (let a = 0; 2 ** a <= k; a++) if ((k >> a) & 1) o.push(2 ** a * u); return o; };
const per = (m) => walk(1, -1, m)[1], rk = (m) => walk(1, -1, m)[0];

export default {
  'partition-counts': [
    (q) => { const [n, S] = cap(q.ask, /can \$(\d+)\$ be written as a sum of parts from \$([\d, ]+)\$/), s = S.split(', ').map(Number); return count(+n, () => true, +n, (a) => s.includes(a)); },
    (q) => { const [n] = caps(q.ask, /n = (\d+)\$, into/); if (/distinct/.test(q.ask)) return count(n, (l) => new Set(l).size === l.length, n, () => true, true); if (/odd/.test(q.ask)) return count(n, () => true, n, (a) => a % 2); if (/parts at most/.test(q.ask)) return count(n, () => true, caps(q.ask, /at most \$(\d+)\$/)[0]); const [w, k] = cap(q.ask, /(exactly|at most) \$(\d+)\$ parts/); return count(n, (l) => (w === 'exactly' ? l.length === +k : l.length <= +k)); },
    (q) => { const [n, k, m] = caps(q.ask, /partitions of \$(\d+)\$ have at most \$(\d+)\$ parts, each at most \$(\d+)\$/); return box(n, k, m); },
  ],
  'generating-products': {
    0: (q) => { const [n, k0, K] = caps(q.ask, /x\^\{(\d+)\}\$ in \$\\prod_\{k=(\d+)\}\^\{(\d+)\}/), two = /x\^\{2k\}\)/.test(q.ask), s = R(n + 1, (i) => (i ? 0 : 1)); for (let k = k0; k <= K; k++) { const c = s.slice(); for (let i = n; i >= k; i--) s[i] = c[i] + c[i - k] + (two && i >= 2 * k ? c[i - 2 * k] : 0); } return s[n]; },
    says: (s) => { const [, ok, most] = KINDS.find(([re]) => re.test(s)), [, f] = DESC.find(([re]) => re.test(s.split('counts')[1])), g = series(ok, most, 22); return I(0, 22).every((n) => g[n] === list(n).filter(f).length); },
    2: (q) => { const [n] = caps(q.ask, /n = (\d+)/), far = (l) => l.every((a, i) => !i || l[i - 1] - a >= 2), x = count(n, (l) => far(l) && (!/no part/.test(q.ask) || l.at(-1) > 1), n, () => true, true); if (!/no part/.test(q.ask)) assert.equal(x, gaps(n)); return x; } },
  'partition-size': [
    (q) => { const [n] = caps(q.ask, /p\((\d+)\)/); return String(PBIG()[n]).length; },
    (q) => { const [n] = caps(q.ask, /n = (\d+)/), f = (t) => (PI * PI) / (6 * t) + n * t; let [a, b] = [1e-4, 5]; for (let i = 0; i < 200; i++) { const u = a + (b - a) / 3, v = b - (b - a) / 3; if (f(u) < f(v)) b = v; else a = u; } return [a, f(a)]; },
  ],
  'partition-congruences': {
    says: (s) => { const [M, N] = caps(s, /\$(\d+) \\mid p\((\d+)\)\$/), c = { 5: 4, 7: 5, 11: 6, 35: 19 }[M], yes = N % M === c; assert.equal(P[N] % M === 0, yes, s); return yes; },
    1: (q) => FOURTH()[caps(q.ask, /q\^\{(\d+)\}/)[0]],
    3: (q) => { const [N, E, p] = caps(q.ask, /q\^\{(\d+)\}\$ in \$\\prod_\{k \\ge 1\}\(1 - q\^k\)\^\{(\d+)\}\$ are not divisible by \$(\d+)\$/); return powMod(p, E).slice(0, N + 1).filter(Boolean).length; } },
  pentagonal: [
    (q) => { const [N] = caps(q.ask, /n \\le (\d+)\$/), [v] = cap(q.ask, /\$e_n (= -?\d+|\\ne 0)\$/), s = R(N + 1, (i) => (i ? 0 : 1)); for (let k = 1; k <= N; k++) times(s, -1, k); const l = signed(s).slice(1); return v === '\\ne 0' ? l.filter(Boolean).length : l.filter((x) => x === Number(v.slice(2))).length; },
    (q) => { const [n, d1, d2] = caps(q.ask, /partitions of \$(\d+)\$ have no part divisible by \$(\d+)\$, and how many have no part divisible by \$(\d+)\$/); for (const row of q.show.table.rows) for (let j = 0; j < 4; j += 2) if (row[j]) assert.equal(Number(row[j + 1].replace(/\$/g, '')), P[Number(row[j].replace(/\$/g, ''))]); return [d1, d2].map((d) => pc(n, (k) => k % d !== 0)); },
    (q) => { const [n, t] = cap(q.ask, /move to \$(\d+) = ([\d +]+)\$/), l = t.split(' + ').map(Number), o = franklin(l); assert.equal(o.reduce((a, b) => a + b, 0), +n); assert.deepEqual(franklin(o), l); assert.equal(Math.abs(o.length - l.length), 1); return o.join(' '); },
  ],
  'product-coefficients': [
    (q) => THETA2()[Number(cap(q.ask, /q(?:\^\{(\d+)\})?\$/)[0] ?? 1)],
    (q) => { const [N] = caps(q.ask, /q\^\{(\d+)\}\$ in/), [T] = caps(q.ask, /coefficient of \$q\^\{(\d+)\}\$\?/), c = CUBE(); return [c.slice(0, N + 1).filter(Boolean).length, c[T]]; },
  ],
  'recurrence-closed-forms': [
    (q) => { const [u0, u1] = caps(q.ask, /u_0 = (-?\d+)\$, \$u_1 = (-?\d+)\$/), [a, b] = rec(cap(q.ask, /u_\{n\+2\} = (.*?)\$/)[0]), [r, s] = caps(q.ask, /roots \$(-?\d+)\$ and \$(-?\d+)\$/), Bb = (u1 - r * u0) / (s - r), A = u0 - Bb; assert.ok(Number.isInteger(Bb)); I(0, 8).forEach((n) => assert.equal(run(a, b, u0, u1, n), A * r ** n + Bb * s ** n)); return [A, Bb]; },
    (q) => { const [u0, u1] = caps(q.ask, /u_0 = (-?\d+)\$, \$u_1 = (-?\d+)\$/), [a, b] = rec(cap(q.ask, /u_\{n\+2\} = (.*?)\$/)[0]), [N] = caps(q.ask, /Find \$u_\{(\d+)\}\$/); return run(a, b, u0, u1, N); },
    (q) => { const [u0, u1] = caps(q.ask, /u_0 = (-?\d+)\$, \$u_1 = (-?\d+)\$/), [a, b] = rec(cap(q.ask, /u_\{n\+2\} = (.*?)\$/)[0]), [n, m] = cap(q.ask, /u_\{(\d+)\}\$ mod \$(\d+)\$/), M = +m, seen = new Int32Array(M * M).fill(-1), vals = []; let [x, y] = [md(u0, M), md(u1, M)]; for (let i = 0; ; i++) { const key = x * M + y; if (seen[key] >= 0) { const s = seen[key], L = i - s, N = B(n); return N < B(s) ? vals[Number(N)] : vals[s + Number((N - B(s)) % B(L))]; } seen[key] = i; vals.push(x); [x, y] = [y, md(a * y + b * x, M)]; } },
  ],
  'fibonacci-divisibility': [
    (q) => { const [a, b] = caps(q.ask, /F_\{(\d+)\}, F_\{(\d+)\}/); let [x, y] = [FB[a], FB[b]]; while (y) [x, y] = [y, x % y]; return Number(x); },
    (q) => { const [m] = caps(q.ask, /m = (\d+)\$/); let [a, b, n] = [1 % m, 1 % m, 1]; while (a) { [a, b] = [b, (a + b) % m]; n++; } return n; },
    (q) => { const [N, w, m1, m2] = cap(q.ask, /n \\le (\d+)\$ is \$F_n\$ divisible by (both|at least one) of \$(\d+)\$ and \$(\d+)\$/); let c = 0, [a, b, x, y] = [1, 1, 1, 1]; for (let n = 1; n <= +N; n++) { const u = a % +m1 === 0, v = x % +m2 === 0; if (w === 'both' ? u && v : u || v) c++; [a, b] = [b, (a + b) % +m1]; [x, y] = [y, (x + y) % +m2]; } return c; },
  ],
  'pisano-periods': [
    (q) => per(caps(q.ask, /m = (\d+)\$/)[0]),
    (q) => { const [n, p] = cap(q.ask, /F_\{(\d+)\}\$ mod \$(\d+)\$/); assert.ok(prime(+p)); return fibMod(n, +p); },
    (q) => { const [n, m] = cap(q.ask, /F_\{(\d+)\}\$ mod \$(\d+)\$/); return fibMod(n, +m); },
  ],
  'lucas-sequences': [
    (q) => { const [P_, k, M] = caps(q.ask, /V_1 = (\d+)\$.*V_\{2\^\{(\d+)\}\}\$ mod \$(\d+)\$/), m = B(M), T = mpow([[B(P_), m - 1n], [1n, 0n]], 2n ** B(k), m); return Number((T[1][0] * B(P_) + T[1][1] * 2n) % m); },
    (q) => { const [a, b] = rec(cap(q.ask, /U_\{n\+2\} = (.*?)\$/)[0], 'U'), [p] = caps(q.ask, /\$(\d+) \\mid U_n\$/); let [x, y, n] = [0, 1, 0]; do { [x, y] = [y, md(a * y + b * x, p)]; n++; } while (x); return n; },
    (q) => { const [a, b] = rec(cap(q.ask, /U_\{n\+2\} = (.*?)\$/)[0], 'U'), [p] = caps(q.ask, /Mod \$(\d+)\$/); assert.ok(prime(p)); return walk(a, -b, p); },
  ],
  'finite-parts': [
    (q) => { const [n, a, b] = caps(q.ask, /\$(\d+)\$ be written as \$(\d+)x \+ (\d+)y\$/); return I(0, n).filter((x) => (n - a * x) >= 0 && (n - a * x) % b === 0).length; },
    (q) => { const [n] = caps(q.ask, /can \$(\d+)\$ be written/), s = R(n + 1, (i) => (i ? 0 : 1)); for (const k of [1, 2, 3]) for (let i = k; i <= n; i++) s[i] += s[i - k]; return s[n]; },
    (q) => { const p = caps(q.ask, /parts \$(\d+), (\d+), (\d+)\$/), ok = [true]; for (let i = 1; i < 6000; i++) ok[i] = p.some((d) => i >= d && ok[i - d]); assert.ok(ok.slice(5000).every(Boolean)); return ok.lastIndexOf(false); },
  ],
};

export const claims = {
  'product-counts': (s, q) => drop(q, (o) => /=1\}\^\{\d+\} \\frac/.test(o)) && I(0, 25).every((n) => series(() => true, Infinity, 25)[n] === list(n).length),
  'distinct-odd': (s, q) => drop(q, (o) => { const [t, d] = /twice/.test(o) ? [2, nums(o)[0]] : nums(o); return I(1, 22).every((n) => pc(n, () => true, t - 1) === pc(n, (k) => k % d !== 0)); }) && I(1, 40).every((n) => pc(n, () => true, 1) === pc(n, (k) => k % 2)),
  glaisher: (s, q) => drop(q, (o) => { const l = cap(o, /\$([\d +]+)\$/)[0].split(' + ').map(Number), m = merge(l); return new Set(m).size < m.length; }) && I(1, 20).every((n) => { const odd = list(n).filter((l) => l.every((a) => a % 2)), im = new Set(odd.map((l) => merge(l).sort((a, b) => b - a).join(' '))); return im.size === odd.length && [...im].every((t) => new Set(t.split(' ')).size === t.split(' ').length) && im.size === pc(n, () => true, 1); }),
  conjugate: (s, q) => drop(q, (o) => { const k = nums(o).at(-1); return I(k, 22).every((n) => { const L = list(n), want = L.filter((l) => l.length === k).length; if (/largest part exactly/.test(o)) return L.filter((l) => l[0] === k).length === want; if (/largest part at most/.test(o)) return L.filter((l) => l[0] <= k).length === want; if (/distinct/.test(o)) return L.filter((l) => l.length === k && new Set(l).size === k).length === want; return list(n - k).filter((l) => l.length === k).length === want; }); }) && I(1, 20).every((n) => I(1, 6).every((k) => list(n).filter((l) => l.length <= k).length === list(n).filter((l) => l[0] <= k).length)),
  'partition-bound': () => I(1, 200).every((n) => log(P[n]) <= PI * sqrt((2 * n) / 3)),
  'signed-count': (s, q) => drop(q, (o) => !o.includes('frac') && o.includes('(1 + ')) && (() => { let e = R(31, (i) => (i ? 0 : 1)); for (let k = 1; k <= 30; k++) times(e, -1, k); e = signed(e); return I(0, 30).every((n) => e[n] === list(n).filter((l) => new Set(l).size === l.length).reduce((t, l) => t + (l.length % 2 ? -1 : 1), 0)); })(),
  franklin: once(() => { let e = R(61, (i) => (i ? 0 : 1)); for (let k = 1; k <= 60; k++) times(e, -1, k); e = signed(e); return I(0, 60).every((n) => { const j = I(-10, 10).find((t) => (t * (3 * t - 1)) / 2 === n); return e[n] === (j === undefined ? 0 : (-1) ** j); }); }),
  'partition-recurrence': (s, q) => { const ok = (n) => P[n] === I(-12, 12).filter((j) => j).reduce((t, j) => { const m = n - (j * (3 * j - 1)) / 2; return t + (m >= 0 ? (-1) ** (j + 1) * P[m] : 0); }, 0); return drop(q, (o) => { const [s, m] = cap(o, /\$([+-]) p\(\w - (\d+)\)\$/), j = I(-12, 12).find((t) => t && (t * (3 * t - 1)) / 2 === +m); return j !== undefined && (s === '+') === (j % 2 !== 0); }) && I(1, 150).every(ok); },
  'triple-product': (s, q) => drop(q, (o) => /\(1 - \w\^\{2\w\}\)\(1 \+ \w\^\{2\w-1\}\)\^2/.test(o) && !o.includes('(-1)')) && [[1.7, 0.4], [-0.6, 0.55], [2.5, 0.3]].every(([z, x]) => { let L = 1; for (let n = 1; n < 400; n++) L *= (1 - x ** (2 * n)) * (1 + z * x ** (2 * n - 1)) * (1 + x ** (2 * n - 1) / z); const Rr = I(-60, 60).reduce((t, m) => t + z ** m * x ** (m * m), 0); return Math.abs(L - Rr) < 1e-9 * Math.abs(Rr); }),
  'jacobi-cubes': (s, q) => drop(q, (o) => { const [Tt] = caps(q.ask, /\w\^\{(\d+)\}\$ in/); return nums(o)[0] === CUBE()[Tt]; }) && I(0, 600).every((n) => { const m = I(0, 40).find((t) => (t * (t + 1)) / 2 === n); return CUBE()[n] === (m === undefined ? 0 : (-1) ** m * (2 * m + 1)); }),
  'ramanujan-five': (s, q) => drop(q, (o) => { const [M] = caps(q.ask, /p\((\d+)\w \+ c\)/), t = nums(o)[0]; return I(0, 40).every((n) => M * n + t > 200 || P[M * n + t] % M === 0); }) && I(0, 39).every((n) => P[5 * n + 4] % 5 === 0),
  'two-roots': (s, q) => drop(q, (o) => { const [a, b] = caps(o, /x\^2 - (\d+)x \+ (\d+)\$/); return a * a === 4 * b && /\w \\cdot/.test(o); }) && [[2, 3], [-1, 4], [5, -2]].every(([r, t]) => I(0, 10).every((n) => run(r + t, -r * t, 3 + 4, 3 * r + 4 * t, n) === 3 * r ** n + 4 * t ** n)),
  'double-root': (s, q) => drop(q, (o) => caps(o, /= (-?\d+)\$/)[0] === 0) && [2, -3, 5].every((r) => I(0, 12).every((n) => run(2 * r, -r * r, 4, (4 + 7) * r, n) === (4 + 7 * n) * r ** n)),
  'rational-series': (s, q) => drop(q, (o) => /F_\{\w\+1\}/.test(o)) && I(2, 100).every((n) => FB[n] - FB[n - 1] - FB[n - 2] === 0n) && FB[1] - FB[0] === 1n,
  'fib-addition': () => I(1, 50).every((m) => I(1, 50).every((n) => FB[m + n] === FB[m + 1] * FB[n] + FB[m] * FB[n - 1])),
  'fib-multiples': (s, q) => drop(q, (o) => { const [a, b] = nums(o); return FB[b] % FB[a] !== 0n; }) && I(1, 40).every((m) => I(1, 3).every((k) => FB[k * m] % FB[m] === 0n)),
  'fib-gcd': () => I(1, 60).every((m) => I(1, 60).every((n) => { let [x, y] = [FB[m], FB[n]]; while (y) [x, y] = [y, x % y]; return x === FB[hcf(m, n)]; })),
  'rank-divides': (s, q) => drop(q, (o) => { const [d, a] = nums(o); return rk(d) !== a; }) && I(2, 60).every((d) => I(1, 120).every((n) => (FB[n] % B(d) === 0n) === (n % rk(d) === 0))),
  'period-exists': (s, q) => drop(q, (o) => { const [M] = caps(q.ask, /mod \$(\d+)\$ repeats/), [a, b] = rec(cap(o, /u_\{k\+2\} = (.*?)\$/)[0].replace(/u_\{k\+1\}/g, 'u_{n+1}').replace(/u_k/g, 'u_n')); let [x, y] = [1, 1]; for (let i = 0; i < M * M + 2; i++) { [x, y] = [y, md(a * y + b * x, M)]; if (x === 1 && y === 1) return false; } return true; }) && I(2, 80).every((m) => per(m) <= m * m),
  'split-period': (s, q) => drop(q, (o) => { const p = nums(o)[0]; return (p - 1) % per(p) !== 0; }) && primes(3000).filter((p) => [1, 4].includes(p % 5)).every((p) => (p - 1) % per(p) === 0),
  'inert-period': (s, q) => drop(q, (o) => { const p = nums(o)[0]; return (2 * (p + 1)) % per(p) !== 0; }) && primes(3000).filter((p) => p > 2 && [2, 3].includes(p % 5)).every((p) => (2 * (p + 1)) % per(p) === 0),
  'fermat-fib': (s, q) => drop(q, (o) => { const n = nums(o)[0]; return fibMod(n, n) !== md(jacobi(5, n), n); }) && primes(3000).filter((p) => p > 5).every((p) => fibMod(p, p) === md(jacobi(5, p), p)),
};
