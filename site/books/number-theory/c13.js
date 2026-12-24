// Chapter 13: partitions and recurrences. The proofs are in c13p.js.
import { BREAK, BUILD, both, co, gcd, int, isPrime, lcm, mat, mixedRungs, mod, num, nums, par, pick, pm, proof, range, sample, sum, text, tick, twoRungs } from './lib.js';
import { jac } from './nt.js';
import * as pr from './c13p.js';
const { abs, floor, max, sqrt } = Math, B = BigInt;
const some = (l, k = 12) => (l.length > k ? `${l.slice(0, k).join(', ')}, \\dots` : l.join(', ')), plus = (l) => l.join(' + ');
/** Partitions of n into parts k with ok(k), each used at most `most` times. */
const cnt = (n, ok = () => true, most = Infinity) => { let w = range(n + 1, (i) => (i ? 0 : 1)); for (let k = 1; k <= n; k++) if (ok(k)) { const v = w.slice(); for (let i = k; i <= n; i++) v[i] = v[i - k] + w[i] - (i >= k * (most + 1) ? w[i - k * (most + 1)] : 0); w = v; } return w[n]; };
/** Partitions of n into at most k parts, each at most m. */
const BOX = new Map(), box = (n, k, m) => { if (n < 0) return 0; if (n === 0) return 1; if (!k || !m) return 0; const key = `${n} ${k} ${m}`; if (!BOX.has(key)) BOX.set(key, box(n, k - 1, m) + box(n - k, k, m - 1)); return BOX.get(key); };
const PN = range(201, (n) => cnt(n));
/** The generalized pentagonal numbers j(3j - 1)/2 up to N with their signs (-1)^j, from 0 on. */
const pent = (N) => { const o = [[0, 1, 0]]; for (let j = 1; ; j++) { const a = (j * (3 * j - 1)) / 2, b = (j * (3 * j + 1)) / 2; if (a > N) break; o.push([a, (-1) ** j, j]); if (b <= N) o.push([b, (-1) ** j, -j]); } return o; };
const FB = (() => { const f = [0n, 1n]; while (f.length < 120) f.push(f.at(-1) + f.at(-2)); return f; })();
/** The counts of the partitions of n by their largest part, from the largest down, without the zeros. */
const byTop = (n, ok = () => true, most = Infinity) => range(n, (i) => n - i).filter(ok).map((a) => cnt(n, (k) => ok(k) && k <= a, most) - cnt(n, (k) => ok(k) && k < a, most)).filter(Boolean);
const adds = (l, x) => (l.length > 1 ? `$${l.join(' + ')} = ${x}$` : `$${x}$`);
/** Rank of appearance and period of U_0 = 0, U_1 = 1, U_{n+2} = P U_{n+1} - Q U_n mod m. */
const lucas = (P, Q, m) => { let [a, b, k, rk] = [0, 1 % m, 0, 0]; do { [a, b] = [b, mod(P * b - Q * a, m)]; k++; if (!rk && a === 0) rk = k; } while ((a !== 0 || b !== 1 % m) && k < 4 * m * m + 9); return [rk, k]; };
const period = (m) => lucas(1, -1, m)[1], rank = (m) => lucas(1, -1, m)[0];
const fibs10 = (m, k = 12) => { const o = []; let [a, b] = [0, 1 % m]; for (let i = 0; i <= k; i++) { o.push(a); [a, b] = [b, (a + b) % m]; } return o; };
const recT = (a, b, u = 'u', n = 'n') => (a ? `${co(a)}${u}_{${n}+1}${pm(b, `${u}_${n}`)}` : `${co(b)}${u}_${n}`);
const facs = (n) => { const o = []; for (let p = 2; p * p <= n; p++) if (n % p === 0) { let q = 1; while (n % p === 0) { n /= p; q *= p; } o.push(q); } if (n > 1) o.push(n); return o; };

const counts = [
  (r) => { const S = sample(r, range(12, (i) => i + 1), int(r, 3, 4)).sort((a, b) => a - b), n = int(r, 10, 45), L = S.at(-1), rest = S.slice(0, -1), x = cnt(n, (k) => S.includes(k)); if (x < 2 || x > 60 || n / L > 11) return null; const l = range(floor(n / L) + 1, (j) => cnt(n - j * L, (k) => rest.includes(k)));
    return num(`In how many ways can $${n}$ be written as a sum of parts from $${S.join(', ')}$? Each part may be used any number of times, and the order of the parts does not count.`, x, [`Sort the sums by how often the largest part $${L}$ is used: $0$ to $${floor(n / L)}$ times.`, `The rest is made of the parts $${rest.join(', ')}$. The numbers of ways are $${some(l)}$.`, `Together $${x}$.`]); },
  both((r) => { const n = int(r, 6, 40), k = int(r, 2, 5), t = pick(r, ['distinct', 'odd', 'most', 'most', 'largest', 'exactly', 'exactly']); if (t === 'exactly' && n - k < 2) return null;
    /** The rest n0 is made of parts up to k: sorted by how often k is used. */
    const byK = (n0) => { const l = range(floor(n0 / k) + 1, (j) => cnt(n0 - j * k, (i) => i < k)); return k === 2 ? `The part $2$ is used $0$ to $${l.length - 1}$ times, and $1$s fill the rest: $${l.length}$ ways.` : `Sort by how often $${k}$ is used, $0$ to $${l.length - 1}$ times: ${adds(l, sum(l))}.`; };
    const [ask, x, why, how] = { distinct: ['into distinct parts', cnt(n, () => true, 1), 'Each part is used at most once.', () => `Sorted by the largest part, from $${n}$ down: ${adds(byTop(n, () => true, 1), cnt(n, () => true, 1))}.`], odd: ['into odd parts', cnt(n, (j) => j % 2), 'They are as many as those into distinct parts, which are quicker to list.', () => `Sorted by the largest part, from $${n}$ down, there are ${adds(byTop(n, () => true, 1), cnt(n, () => true, 1))}.`], most: [`into at most $${k}$ parts`, cnt(n, (j) => j <= k), `Flip the rows of dots into columns: at most $${k}$ rows become parts of size at most $${k}$.`, () => byK(n)], largest: [`into parts at most $${k}$`, cnt(n, (j) => j <= k), `Only the parts $1$ to $${k}$ are allowed.`, () => byK(n)], exactly: [`into exactly $${k}$ parts`, cnt(n - k, (j) => j <= k), `Take one dot from each of the $${k}$ rows: this leaves a partition of $${n - k}$ into at most $${k}$ parts, and so into parts at most $${k}$.`, () => byK(n - k)] }[t];
    if (x < 3 || x > 40) return null; return num(`$n = ${n}$, ${ask}`, x, [why, how()]); }, 'How many partitions of $n$ are there of these kinds? '),
  (r) => { const flip = r() < 0.5, u = int(r, 2, 6), v = int(r, 3, 16), [k, m] = flip ? [u, v] : [v, u], n = int(r, 3, k * m - 3), x = box(n, k, m); if (x < 3 || x > 40) return null; const small = Math.min(k, m), wide = max(k, m), l = range(Math.min(n, small), (i) => Math.min(n, small) - i).map((a) => box(n - a, wide - 1, a)).filter(Boolean);
    return num(`How many partitions of $${n}$ have at most $${k}$ parts, each at most $${m}$? Their rows of dots fit into a box of $${k}$ rows and $${m}$ columns.`, x, [k < m ? `Flip the box: then there are at most $${m}$ parts, each at most $${k}$, and small parts are quicker to list.` : 'The parts are small, so sort by the largest part.', `By the largest part, from $${Math.min(n, small)}$ down: ${adds(l, x)}.`, 'These counts are the coefficients of the Gaussian binomial $\\binom{k+m}{k}_q$ (told).']); },
];

const KIND = [
  ['$\\prod_{k \\ge 1}\\frac{1}{1 - x^k}$', 'partitions without any condition', () => true, Infinity],
  ['$\\prod_{k \\ge 1}(1 + x^k)$', 'partitions into distinct parts', () => true, 1],
  ['$\\prod_{k \\ge 1}\\frac{1}{1 - x^{2k-1}}$', 'partitions into odd parts', (k) => k % 2, Infinity],
  ['$\\prod_{k \\ge 1}\\frac{1}{1 - x^{2k}}$', 'partitions into even parts', (k) => k % 2 === 0, Infinity],
  ['$\\prod_{k \\ge 1}(1 + x^{2k-1})$', 'partitions into distinct odd parts', (k) => k % 2, 1],
  ['$\\prod_{k \\ge 1}(1 + x^k + x^{2k})$', 'partitions in which no part is used three times or more', () => true, 2],
  ['$\\prod_{3 \\nmid k}\\frac{1}{1 - x^k}$', 'partitions with no part divisible by $3$', (k) => k % 3, Infinity],
  ['$\\prod_{k=1}^{4}\\frac{1}{1 - x^k}$', 'partitions into parts at most $4$', (k) => k <= 4, Infinity],
  ['$\\prod_{k=1}^{4}(1 + x^k)$', 'partitions into distinct parts at most $4$', (k) => k <= 4, 1],
];
const kc = (i, n) => cnt(n, KIND[i][2], KIND[i][3]);
const gens = [
  (r) => { const s = int(r, 1, 4), K = int(r, s + 3, 20), two = r() < 0.4, all = sum(range(K - s + 1, (i) => s + i)), top = two ? 2 * all : all, high = r() < 0.4, n0 = int(r, 8, 28), n = high ? top - n0 : n0; if (n0 > top / 2) return null; const ok = (k) => k >= s && k <= K, most = two ? 2 : 1, x = cnt(n0, ok, most); if (x < 3 || x > 40) return null;
    return num(`What is the coefficient of $x^{${n}}$ in $\\prod_{k=${s}}^{${K}}(1 + x^k${two ? ' + x^{2k}' : ''})$?`, x, [...(high ? [`The highest power is $x^{${top}}$, and the product reads the same from both ends. So $x^{${n}}$ has the same coefficient as $x^{${n0}}$.`] : []), `A term $x^{${n0}}$ takes from each factor ${two ? '$1$, $x^k$ or $x^{2k}$' : '$1$ or $x^k$'}. So it is a partition of $${n0}$ into parts from $${s}$ to $${K}$, each used at most ${two ? 'twice' : 'once'}.`, `Sorted by the largest part, from the largest down: ${adds(byTop(n0, ok, most), x)}.`]); },
  (r) => { const mk = (yes) => (q) => { const i = int(q, 0, KIND.length - 1), j = int(q, 0, KIND.length - 1), bad = range(19, (n) => n).find((n) => kc(i, n) !== kc(j, n)); if ((bad === undefined) !== yes) return null; const why = bad !== undefined ? `For $n = ${bad}$ the product gives $${kc(i, bad)}$, but the number of these partitions is $${kc(j, bad)}$.` : i === j ? 'Each factor gives its part as often as the description allows.' : [i, j].includes(7) || [i, j].includes(8) ? 'The two descriptions count the same partitions.' : [i, j].includes(6) || [i, j].includes(5) ? 'Write $1 + x^k + x^{2k} = \\frac{1 - x^{3k}}{1 - x^k}$ and cancel: Glaisher.' : 'Write $1 + x^k = \\frac{1 - x^{2k}}{1 - x^k}$ and cancel: Euler.';
      return [`${KIND[i][0]} counts the ${KIND[j][1]}`, yes, why]; }; return tick(r, 'Which of these products have as coefficient of $x^n$, for every $n$, the number of the partitions named?', [mk(true), mk(true), mk(false), mk(false), mk(false), mk(true)], { tip: 'Each factor decides how often its part may be used. Two products can be equal after cancelling.' }); },
  both((r) => { const n = int(r, 6, 32), no1 = r() < 0.5, ok = (k) => (no1 ? [2, 3] : [1, 4]).includes(k % 5), x = cnt(n, ok), l = byTop(n, ok); if (x < 2 || x > 60) return null; return num(`$n = ${n}$${no1 ? ', no part $1$' : ''}`, x, [`They are as many as the partitions of $${n}$ into the parts $${no1 ? '2, 3, 7, 8, 12' : '1, 4, 6, 9, 11'}, \\dots$`, `Sorted by the largest part, from the largest down: ${adds(l, x)}.`]); }, 'By Rogers and Ramanujan (told) the partitions of $n$ whose parts differ by at least $2$ are as many as those into parts $\\equiv \\pm1 \\pmod 5$. Without a part $1$ they are as many as those into parts $\\equiv \\pm2$. How many are there? '),
];

const pents = [
  (r) => { const N = int(r, 20, 3000), t = pick(r, [1, -1, 0]), G = pent(N).slice(1), e = G.filter((g) => g[1] === 1).length, o = G.length - e, x = t === 1 ? e : t === -1 ? o : G.length;
    return num(`Write $\\prod_{k \\ge 1}(1 - x^k) = \\sum_n e_n x^n$. For how many $n$ with $1 \\le n \\le ${N}$ is $e_n ${t === 0 ? '\\ne 0' : `= ${t}`}$?`, x, ['By Euler $e_n \\ne 0$ only for the pentagonal numbers $n = \\frac{j(3j - 1)}{2}$, $j \\in \\mathbb Z$, and there $e_n = (-1)^j$.', `Up to $${N}$ these are $${some(G.map((g) => g[0]), 10)}$: $${e}$ with an even $j$ and $${o}$ with an odd $j$.`, `So the answer is $${x}$.`]); },
  (r) => { const n = int(r, 12, 46), [d1, d2] = sample(r, range(10, (i) => i + 2), 2).sort((a, b) => a - b), term = (d) => pent(floor(n / d)).map(([g, s]) => [n - d * g, s]), T1 = term(d1), T2 = term(d2), go = (T) => sum(T.map(([m, s]) => s * PN[m])), x1 = go(T1), x2 = go(T2); if (x1 > 9e6 || x2 > 9e6) return null;
    const ms = [...new Set([...T1, ...T2].map((t) => t[0]))].sort((a, b) => b - a), h = Math.ceil(ms.length / 2), rows = range(h, (i) => [`$${ms[i]}$`, `$${PN[ms[i]]}$`, ms[i + h] === undefined ? '' : `$${ms[i + h]}$`, ms[i + h] === undefined ? '' : `$${PN[ms[i + h]]}$`]), sh = (T, x) => `${T.map(([m, s], i) => `${i ? (s > 0 ? ' + ' : ' - ') : ''}${PN[m]}`).join('')} = ${x}`;
    return nums(`The table gives the partition numbers $p(m)$. How many partitions of $${n}$ have no part divisible by $${d1}$, and how many have no part divisible by $${d2}$?`, [[`no part divisible by $${d1}$`, x1], [`no part divisible by $${d2}$`, x2]], ['$\\prod_{d \\nmid k}\\frac{1}{1 - x^k} = \\prod_{k}(1 - x^{dk}) \\cdot \\sum_m p(m)x^m$, and by Euler $\\prod_k(1 - x^{dk}) = 1 - x^d - x^{2d} + x^{5d} + x^{7d} - \\dots$', `For $d = ${d1}$: $${sh(T1, x1)}$.`, `For $d = ${d2}$: $${sh(T2, x2)}$.`], { show: { table: { head: ['$m$', '$p(m)$', '$m$', '$p(m)$'], rows } } }); },
  (r) => { const k = int(r, 3, 7), l = sample(r, range(22, (i) => i + 1), k).sort((a, b) => b - a), s = l.at(-1); let sg = 1; while (sg < k && l[sg] === l[sg - 1] - 1) sg++; if (sg === k && (s === sg || s === sg + 1)) return null; if (sg === 1 && s > 1 && r() < 0.5) return null;
    const o = s <= sg ? l.slice(0, -1).map((a, i) => (i < s ? a + 1 : a)) : [...l.map((a, i) => (i < sg ? a - 1 : a)), sg]; if (sum(o) !== sum(l) || new Set(o).size !== o.length || o.some((a, i) => i && a >= o[i - 1])) return null;
    return text(`Apply Franklin's move to $${sum(l)} = ${plus(l)}$. Here $s$ is the smallest part, $\\sigma$ the length of the run $\\lambda_1, \\lambda_1 - 1, \\dots$ If $s \\le \\sigma$, spread the smallest part over the $s$ largest; else take $1$ from each of the $\\sigma$ largest and add the part $\\sigma$.`, o.join(' '), 'the parts from the largest down, like 9 6 4', [`Here $s = ${s}$ and $\\sigma = ${sg}$.`, s <= sg ? `$${s} \\le ${sg}$: the part $${s}$ goes onto the $${s}$ largest parts.` : `$${s} > ${sg}$: the run gives up one dot each, a new part $${sg}$.`, `The result is $${plus(o)}$, with one part ${s <= sg ? 'fewer' : 'more'}.`]); },
];

const r2 = (n) => { let c = 0; for (let a = -floor(sqrt(n)); a <= sqrt(n); a++) { const b = n - a * a, t = Math.round(sqrt(b)); if (t * t === b) c += t ? 2 : 1; } return c; };
const prods = [
  both((r) => { const n = int(r, 1, 300), x = r2(n); if (!x && r() < 0.7) return null; const a = range(floor(sqrt(n)) + 1).find((u) => Number.isInteger(sqrt(n - u * u))); return num(`$q^{${n}}$`, x, [x ? `The square of $\\sum q^{m^2}$ counts the pairs $(a, b)$ of whole numbers with $a^2 + b^2 = ${n}$, such as $${a}^2 + ${sqrt(n - a * a)}^2 = ${n}$.` : `The square of $\\sum q^{m^2}$ counts the pairs $(a, b)$ with $a^2 + b^2 = ${n}$, and there are none.`, `With signs and order there are $${x}$.`]); }, 'With $z = 1$ the triple product gives $\\prod_{k \\ge 1}(1 - q^{2k})(1 + q^{2k-1})^2 = \\sum_{m \\in \\mathbb Z} q^{m^2}$. Find these coefficients of $\\prod_{k \\ge 1}(1 - q^{2k})^2(1 + q^{2k-1})^4$: '),
  (r) => { const N = int(r, 50, 5000), c = range(200).filter((m) => (m * (m + 1)) / 2 <= N).length, m = int(r, 2, c - 1), T = (m * (m + 1)) / 2, v = (-1) ** m * (2 * m + 1);
    return nums(`Among the coefficients of $q^0, q^1, \\dots, q^{${N}}$ in $\\prod_{k \\ge 1}(1 - q^k)^3$, how many are not $0$? And what is the coefficient of $q^{${T}}$?`, [['not $0$', c], [`coefficient of $q^{${T}}$`, v]], ['By Jacobi $\\prod_{k \\ge 1}(1 - q^k)^3 = \\sum_{m \\ge 0}(-1)^m(2m + 1)q^{m(m+1)/2}$.', `The exponents are the triangular numbers $0, 1, 3, 6, 10, \\dots$, and $${c}$ of them are at most $${N}$.`, `$${T} = \\frac{${m} \\cdot ${m + 1}}{2}$, so the coefficient is $${v}$.`]); },
  (r) => { const p = pick(r, [3, 5, 7, 11, 13]), three = r() < 0.5, N = int(r, 100, 1000), l = three ? range(100).filter((m) => (p * m * (m + 1)) / 2 <= N && (2 * m + 1) % p) : pent(floor(N / p)), x = l.length; if (x < 3) return null;
    return num(`How many of the coefficients of $q^0, q^1, \\dots, q^{${N}}$ in $\\prod_{k \\ge 1}(1 - q^k)^{${three ? 3 * p : p}}$ are not divisible by $${p}$?`, x, [`Mod $${p}$ the binomial theorem gives $(1 - q^k)^{${p}} \\equiv 1 - q^{${p}k}$.`, three ? `So the product is $\\equiv \\sum_m (-1)^m(2m + 1)q^{${p}m(m+1)/2}$ by Jacobi. Its coefficients are $\\pm(2m + 1)$, and $${p}$ divides some of them.` : `So the product is $\\equiv \\prod_k(1 - q^{${p}k}) = \\sum_j (-1)^jq^{${p}j(3j-1)/2}$ by Euler, with coefficients $\\pm1$.`, `Up to $q^{${N}}$ this leaves $${x}$ coefficients.`]); },
];

const recs = [
  (r) => { const [rr, s] = sample(r, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6], 2), A = int(r, -5, 5), Bb = int(r, -5, 5); if (!A || !Bb || rr + s === 0 && r() < 0.5) return null; const a = rr + s, b = -rr * s, u0 = A + Bb, u1 = A * rr + Bb * s;
    return nums(`Let $u_0 = ${u0}$, $u_1 = ${u1}$ and $u_{n+2} = ${recT(a, b)}$. The polynomial $x^2${pm(-a, 'x')}${pm(-b)}$ has the roots $${rr}$ and $${s}$. Find $A$ and $B$ with $u_n = A \\cdot ${par(rr)}^n + B \\cdot ${par(s)}^n$.`, [['$A$', A], ['$B$', Bb]], [`$n = 0$ and $n = 1$ give $A + B = ${u0}$ and $${co(rr)}A${pm(s, 'B')} = ${u1}$.`, `So $B = \\frac{${u1}${pm(-rr * u0)}}{${s - rr}} = ${Bb}$ and $A = ${A}$.`]); },
  (r) => { const a = int(r, -5, 5), b = int(r, -5, 5), u0 = int(r, 0, 9), u1 = int(r, 1, 9), m = int(r, 11, 60), h = int(r, 4, 5), l = int(r, 0, h - 1), n = 2 ** h + 2 ** l; if (!b || !a) return null; const mul = (X, Y) => range(2, (i) => range(2, (j) => (X[i][0] * Y[0][j] + X[i][1] * Y[1][j]) % m)), S = [[[mod(a, m), mod(b, m)], [1, 0]]], show = (k) => `$M${k ? `^{${2 ** k}}` : ''} \\equiv ${mat(S[k])}$`; for (let i = 1; i <= h; i++) S.push(mul(S[i - 1], S[i - 1])); const R = mul(S[h], S[l]), x = (R[1][0] * u1 + R[1][1] * u0) % m;
    return num(`Let $u_0 = ${u0}$, $u_1 = ${u1}$ and $u_{n+2} = ${recT(a, b)}$. Find the remainder of $u_{${n}}$ mod $${m}$.`, x, [`$(u_{n+1}, u_n) = M^n(u_1, u_0)$ with $M = ${mat([[a, b], [1, 0]])}$. Square again and again, mod $${m}$.`, range(3, (i) => show(i + 1)).join(', '), range(h - 3, (i) => show(i + 4)).join(', '), `$${n} = ${2 ** h} + ${2 ** l}$, so $M^{${n}} \\equiv M^{${2 ** h}}${l ? `M^{${2 ** l}}` : 'M'} \\equiv ${mat(R)}$.`, `The second row gives $${R[1][0]} \\cdot ${u1} + ${R[1][1]} \\cdot ${u0} \\equiv ${x}$.`]); },
  (r) => { const c = pick(r, [-4, -3, -2, 2, 3, 4]), A = int(r, -6, 6), Bb = int(r, -6, 6), N = int(r, 5, 14), x = (A + Bb * N) * c ** N; if (!Bb || abs(x) > 60000 || x === 0) return null; const u1 = (A + Bb) * c;
    return num(`Let $u_0 = ${A}$, $u_1 = ${u1}$ and $u_{n+2} = ${recT(2 * c, -c * c)}$. Find $u_{${N}}$.`, x, [`$x^2${pm(-2 * c, 'x')}${pm(c * c)} = (x${pm(-c)})^2$ has the double root $${c}$, so $u_n = (A + Bn)${par(c)}^n$.`, `$A = u_0 = ${A}$, and $(A + B) \\cdot ${par(c)} = ${u1}$ gives $B = ${Bb}$.`, `$u_{${N}} = ${A + Bb * N} \\cdot ${par(c)}^{${N}} = ${x}$.`]); },
];

/** Prime powers whose first zero (RK) or whose period (PD) comes early enough to be found by adding mod m. */
const PP = range(700).filter((m) => m > 1 && facs(m).length === 1), RK = PP.filter((m) => rank(m) <= 16), PD = PP.filter((m) => period(m) <= 24);
/** One such prime power, or the product of two coprime ones. */
const small = (r, l) => { for (;;) { const [a, b] = sample(r, l, 2), m = r() < 0.25 ? a : a * b; if (gcd(a, b) === 1 && m > 6 && m < 5000) return m; } };
const fibs = [
  (r) => { const h = r() < 0.08 ? int(r, 1, 2) : int(r, 3, 20), k = floor(300 / h), a = h * int(r, 1, k), b = h * int(r, 1, k), g = gcd(a, b); if (a === b || g !== h || a < 6 || b < 6) return null; const x = Number(FB[g]);
    return num(`What is $\\gcd(F_{${a}}, F_{${b}})$? Here $F_0 = 0$, $F_1 = 1$, $F_{n+2} = F_{n+1} + F_n$.`, x, [`$\\gcd(F_a, F_b) = F_{\\gcd(a, b)}$, and $\\gcd(${a}, ${b}) = ${g}$.`, `$F_{${g}} = ${x}$.`]); },
  both((r) => { const m = small(r, RK), x = rank(m), f = facs(m);
    return num(`$m = ${m}$`, x, f.length > 1 ? [`$${m} = ${f.join(' \\cdot ')}$. The first $0$ mod $${f.join('$ and mod $')}$ comes at $n = ${f.map(rank).join('$ and $n = ')}$.`, `Both are $0$ at the lcm, $n = ${x}$.`] : [`Mod $${m}$ the numbers from $F_1$ on are $${fibs10(m, x).slice(1).join(', ')}$.`, `The first $0$ is at $n = ${x}$.`]); }, 'What is the smallest $n \\ge 1$ with $m \\mid F_n$? '),
  (r) => { const [m1, m2] = sample(r, range(59, (i) => i + 2).filter((m) => rank(m) <= 15), 2), N = int(r, 100, 5000), a1 = rank(m1), a2 = rank(m2), L = lcm(a1, a2), t = pick(r, ['both', 'either']), x = t === 'both' ? floor(N / L) : floor(N / a1) + floor(N / a2) - floor(N / L); if (a1 === a2 || x < 2) return null;
    return num(`For how many $n$ with $1 \\le n \\le ${N}$ is $F_n$ divisible by ${t === 'both' ? 'both' : 'at least one'} of $${m1}$ and $${m2}$?`, x, [`$${m1} \\mid F_n$ exactly when $${a1} \\mid n$, and $${m2} \\mid F_n$ exactly when $${a2} \\mid n$.`, t === 'both' ? `Both hold when $\\operatorname{lcm}(${a1}, ${a2}) = ${L}$ divides $n$: $${x}$ times.` : `$${floor(N / a1)} + ${floor(N / a2)} - ${floor(N / L)} = ${x}$, where $${L}$ is the lcm.`]); },
];

const lp = (n) => Math.PI * sqrt((2 * n) / 3);
const sizes = [
  (r) => { const n = int(r, 30, 2000), d = (lp(n) - Math.log(4 * n * sqrt(3))) / Math.LN10, x = floor(d) + 1; if (d % 1 < 0.1 || d % 1 > 0.9) return null;
    return num(`Hardy and Ramanujan (told): $p(n)$ is close to $\\frac{1}{4n\\sqrt3}e^{\\pi\\sqrt{2n/3}}$. How many digits does $p(${n})$ have? Use $\\log 2 \\approx 0.693$, $\\log 3 \\approx 1.099$ and $\\log 10 \\approx 2.303$.`, x, [`$\\pi\\sqrt{\\frac{${2 * n}}{3}} \\approx ${lp(n).toFixed(2)}$ and $\\log(4 \\cdot ${n}\\sqrt3) \\approx ${Math.log(4 * n * sqrt(3)).toFixed(2)}$.`, `The difference is $\\log p(${n})$, nearly. Divide by $\\log 10 \\approx 2.303$: $\\log_{10} p(${n}) \\approx ${d.toFixed(2)}$.`, `So $p(${n})$ has $${x}$ digits.`]); },
  (r) => { const n = int(r, 5, 900), t = Math.PI / sqrt(6 * n), m = lp(n);
    return nums(`For every $t > 0$ one has $\\log p(n) \\le \\frac{\\pi^2}{6t} + nt$. Let $n = ${n}$. For which $t$ is the right side smallest, and how large is it there? Two digits after the point for the size, three for $t$.`, [['$t$', t, 0.0015], ['right side', m, 0.03]], ['The product of the two terms is $\\frac{\\pi^2n}{6}$, whatever $t$ is. So their sum is smallest when they are equal.', `$\\frac{\\pi^2}{6t} = ${n}t$ gives $t = \\frac{\\pi}{\\sqrt{${6 * n}}} \\approx ${t.toFixed(4)}$.`, `The sum is $2 \\cdot ${n}t = \\pi\\sqrt{\\frac{${2 * n}}{3}} \\approx ${m.toFixed(2)}$.`]); },
];

const RAM = { 5: 4, 7: 5, 11: 6, 35: 19 };
/** The pairs (j, m) with E = 1 + j(3j - 1)/2 + m(m + 1)/2. */
const pairsE = (E) => pent(E).flatMap(([g, , j]) => { const m = range(60).find((u) => (u * (u + 1)) / 2 === E - 1 - g); return m === undefined ? [] : [[j, m]]; });
const congs = [
  (r) => { const mk = (yes) => (q) => { const M = pick(q, [5, 7, 11, 35]), c = RAM[M], N = yes ? M * int(q, 0, floor((199 - c) / M)) + c : int(q, 12, 199); if (!yes && (N % M === c || PN[N] % M === 0)) return null; if (!yes && M === 35 && N % 5 !== 4 && N % 7 !== 5) return null;
      return [`$${M} \\mid p(${N})$`, yes, M === 35 ? `$${N}$ leaves $${N % 5}$ mod $5$ and $${N % 7}$ mod $7$; needed are $4$ and $5$.` : `$${N} = ${M} \\cdot ${floor(N / M)} + ${N % M}$; needed is the remainder $${c}$.`]; };
    return tick(r, 'For all $n \\ge 0$: $5 \\mid p(5n + 4)$, and (told) $7 \\mid p(7n + 5)$ and $11 \\mid p(11n + 6)$. Which of these follow?', [mk(true), mk(true), mk(true), mk(false), mk(false), mk(false)], { tip: 'Only the remainder of the index counts.' }); },
  both((r) => { const E = int(r, 5, 60), l = pairsE(E), t = l.map(([j, m]) => (-1) ** (abs(j) + m) * (2 * m + 1)), x = sum(t); if (!l.length && r() < 0.7) return null;
    return num(`$q^{${E}}$`, x, l.length ? [`$\\frac{j(3j - 1)}{2} + \\frac{m(m + 1)}{2} = ${E - 1}$ holds for $(j, m) = ${l.map((p) => `(${p.join(', ')})`).join(', ')}$.`, `The terms $(-1)^{j+m}(2m + 1)$ add up to $${t.map((v, i) => (i ? par(v) : v)).join(' + ')}${t.length > 1 ? ` = ${x}` : ''}$.`] : [`No pentagonal number and triangular number add up to $${E - 1}$, so the coefficient is $0$.`]); }, 'By Euler and Jacobi $q\\prod_{k \\ge 1}(1 - q^k)^4$ is the sum of all $(-1)^{j+m}(2m + 1)q^E$ with $E = 1 + \\frac{j(3j - 1)}{2} + \\frac{m(m + 1)}{2}$, $j \\in \\mathbb Z$, $m \\ge 0$. What are the coefficients of: '),
];

const PR = range(1000).filter((p) => isPrime(p) && p > 5);
const pis = [
  both((r) => { const m = small(r, PD), x = period(m), f = facs(m);
    return num(`$m = ${m}$`, x, f.length > 1 ? [`$${m} = ${f.join(' \\cdot ')}$. Mod $${f.join('$ and mod $')}$ the periods are $${f.map(period).join('$ and $')}$.`, `The period mod $${m}$ is their lcm, $${x}$.`] : [`Mod $${m}$ the numbers from $F_0$ on are $${fibs10(m, x + 1).join(', ')}$.`, `The pair $0, 1$ comes back first at $F_{${x}}, F_{${x + 1}}$, so the period is $${x}$.`]); }, 'What is the length of the shortest period of the Fibonacci numbers mod $m$? '),
  (r) => { const p = pick(r, PR.filter((q) => q < 400)), e = jac(5, p), L = e === 1 ? p - 1 : 2 * (p + 1), s = int(r, 5, 15), minus = r() < 0.4, t = int(r, 2, 40), n = L * t + (minus ? -s : s), v = Number(FB[s]) * (minus && s % 2 === 0 ? -1 : 1), x = mod(v, p);
    return num(`The number $${p}$ is prime. What is the remainder of $F_{${n}}$ mod $${p}$?`, x, [`$\\left(\\frac{5}{${p}}\\right) = ${e}$, so the period divides $${e === 1 ? `${p} - 1` : `2 \\cdot ${p + 1}`} = ${L}$.`, `$${n} = ${t} \\cdot ${L} ${minus ? '-' : '+'} ${s}$, so $F_{${n}} \\equiv F_{${minus ? -s : s}}$.`, ...(minus ? [`Going down from $F_0$ by $F_{k-1} = F_{k+1} - F_k$ gives $F_{-k} = (-1)^{k+1}F_k$, so $F_{${-s}} = ${v}$.`] : [`$F_{${s}} = ${v}$.`]), `The remainder is $${x}$.`]); },
  (r) => { const m = small(r, PD), pi = period(m), k = int(r, 3, Math.min(pi - 1, 24)), n = pi * int(r, 100, 9999) + k, x = Number(FB[k] % B(m)), f = facs(m); if (m < 20) return null;
    return num(`What is the remainder of $F_{${n}}$ mod $${m}$?`, x, [f.length > 1 ? `$${m} = ${f.join(' \\cdot ')}$, with the periods $${f.map(period).join('$ and $')}$. So the period mod $${m}$ is their lcm, $${pi}$.` : `The period mod $${m}$ is $${pi}$: the pair $0, 1$ comes back there first.`, `$${n} \\equiv ${k}$ mod $${pi}$.`, `So $F_{${n}} \\equiv F_{${k}} = ${FB[k]} \\equiv ${x}$.`]); },
];

/** U_1 to U_k mod m. */
const walk = (P, Q, m, k) => { const o = []; let [a, b] = [0, 1 % m]; for (let i = 0; i < k; i++) { [a, b] = [b, mod(P * b - Q * a, m)]; o.push(a); } return o; };
const lucs = [
  (r) => { const P = int(r, 3, 12), k = int(r, 4, 8), M = int(r, 50, 999), vs = [mod(P * P - 2, M)]; for (let i = 1; i < k; i++) vs.push(mod(vs.at(-1) ** 2 - 2, M)); const v = vs.at(-1);
    return num(`Let $V_0 = 2$, $V_1 = ${P}$ and $V_{n+2} = ${P}V_{n+1} - V_n$. What is the remainder of $V_{2^{${k}}}$ mod $${M}$?`, v, ['Here $V_n = \\alpha^n + \\alpha^{-n}$ for a root $\\alpha$ of $x^2 - Px + 1$, so $V_{2n} = V_n^2 - 2$.', `Start at $V_2 = ${P * P - 2}$, then square and subtract $2$, mod $${M}$, another $${k - 1}$ times.`, `This gives $${vs.join(', ')}$ for $V_2, V_4, V_8, \\dots$`, `The remainder is $${v}$.`]); },
  (r) => { const P = int(r, 1, 12), Q = int(r, -6, 6), p = pick(r, PR.filter((x) => x < 200)), D = P * P - 4 * Q; if (!Q || D % p === 0 || Q % p === 0 || D === 0) return null; const [x] = lucas(P, Q, p), e = jac(mod(D, p), p); if (x > 20) return null;
    return num(`Let $U_0 = 0$, $U_1 = 1$ and $U_{n+2} = ${recT(P, -Q, 'U')}$. What is the smallest $n \\ge 1$ with $${p} \\mid U_n$?`, x, [`$D = P^2 - 4Q = ${D}$, and $\\left(\\frac{D}{${p}}\\right) = ${e}$. So the answer divides $${p - e}$.`, `Mod $${p}$ the terms from $U_1$ on are $${walk(P, Q, p, x).join(', ')}$.`, `The first $0$ is at $n = ${x}$.`]); },
  (r) => { const P = int(r, 1, 20), Q = int(r, -9, 9), p = pick(r, PR.filter((x) => x < 200)), D = P * P - 4 * Q; if (!Q || D % p === 0 || Q % p === 0 || D === 0) return null; const [a, pi] = lucas(P, Q, p), e = jac(mod(D, p), p); if (a > 14 || pi / a > 12 || (a === pi && r() < 0.6)) return null; const u = walk(P, Q, p, a + 1).at(-1);
    return nums(`Let $U_0 = 0$, $U_1 = 1$ and $U_{n+2} = ${recT(P, -Q, 'U')}$. Mod $${p}$, find the first $n \\ge 1$ with $${p} \\mid U_n$, and the length of the period.`, [['first zero', a], ['period', pi]], [`$\\left(\\frac{${D}}{${p}}\\right) = ${e}$, so the first zero comes at a divisor of $${p - e}$: here at $${a}$.`, `$U_{${a + 1}} \\equiv ${u}$. So from $n = ${a}$ on the sequence starts again, times $${u}$.`, `The smallest $k \\ge 1$ with $${u}^k \\equiv 1$ is $k = ${pi / a}$. So the period is $${a} \\cdot ${pi / a} = ${pi}$.`]); },
];

const fin = [
  (r) => { const [a, b] = sample(r, range(14, (i) => i + 2), 2).sort((x, y) => x - y), n = int(r, 20, 400); if (gcd(a, b) > 1) return null; const ys = range(floor(n / b) + 1).filter((y) => (n - b * y) % a === 0), x = ys.length; if ((!x && r() < 0.7) || (x === 1 && r() < 0.4)) return null;
    return num(`In how many ways can $${n}$ be written as $${a}x + ${b}y$ with whole $x, y \\ge 0$?`, x, [`$${a}$ has to divide $${n} - ${b}y$, which fixes $y$ mod $${a}$.`, x ? `The solutions are $y = ${some(ys, 8)}$, up to $y \\le ${floor(n / b)}$.` : `No $y$ up to $${floor(n / b)}$ works.`, `So there are $${x}$.`]); },
  (r) => { const [a, b, c] = sample(r, range(28, (i) => i + 3), 3).sort((x, y) => x - y); if (gcd(gcd(a, b), c) > 1 || a > 10) return null; const T = 3000, ok = range(T, (i) => i === 0); for (let i = 1; i < T; i++) ok[i] = [a, b, c].some((d) => i >= d && ok[i - d]); const low = range(a, (u) => ok.findIndex((y, i) => y && i % a === u)), F = max(...low) - a; if (low.includes(-1) || F < 1) return null;
    return num(`What is the largest whole number that is not a sum of parts $${a}, ${b}, ${c}$, each used any number of times?`, F, [`Adding $${a}$ keeps a sum a sum. So it is enough to know, for each remainder mod $${a}$, the smallest sum: ${low.map((x) => `$${x}$`).join(', ')}.`, `The largest of these is $${max(...low)}$, and $${max(...low)} - ${a} = ${F}$ is the last number that is no sum.`]); },
  (r) => { const n = int(r, 1000, 9999), x = Math.round(((n + 3) ** 2) / 12);
    return num(`In how many ways can $${n}$ be written as a sum of parts $1, 2, 3$, the order not counted?`, x, ['The generating function is $\\frac{1}{(1 - x)(1 - x^2)(1 - x^3)}$. Its partial fractions give a quadratic in $n$ plus terms of size at most $\\frac13$ (told).', `The count is the whole number nearest to $\\frac{(n + 3)^2}{12}$, here $\\frac{${n + 3}^2}{12} \\approx ${(((n + 3) ** 2) / 12).toFixed(2)}$.`, `So $${x}$.`]); },
];

export default { n: 13, title: 'Partitions and recurrences', skills: [
  { id: 'partition-counts', name: 'Count partitions', lesson: '13', rungs: [[1100, 90, counts[0]], [1200, 150, counts[1]], [1400, 130, counts[2]]] },
  { id: 'generating-products', name: 'Products that count', lesson: '13.1', rungs: [[1300, 120, gens[0]], [1450, 120, gens[1]], [1500, 150, gens[2]]] },
  { id: 'partition-proofs', name: 'Prove partition identities', lesson: '13.2', rungs: twoRungs(1500, 1750, ...pr.partitions) },
  { id: 'partition-size', name: 'How large p(n) is', lesson: '13.3', rungs: [[1400, 90, sizes[0]], [1550, 100, sizes[1]], ...twoRungs(1750, 1950, ...pr.growth)] },
  { id: 'pentagonal', name: 'Pentagonal numbers', lesson: '13.4', rungs: [[1400, 90, pents[0]], [1600, 150, pents[1]], [1700, 120, pents[2]]] },
  { id: 'franklin-proofs', name: "Prove Euler's pentagonal theorem", lesson: '13.5', rungs: mixedRungs(1700, 1950, pr.franklin, pr.partitions) },
  { id: 'product-coefficients', name: 'Coefficients of infinite products', lesson: '13.6', rungs: [[1550, 110, prods[0]], [1600, 110, prods[1]]] },
  { id: 'triple-product-proofs', name: 'Prove the triple product and its uses', lesson: '13.7', rungs: mixedRungs(1850, 2100, pr.triple, pr.franklin) },
  { id: 'partition-congruences', name: 'Partition numbers mod 5, 7 and 11', lesson: '13.8', rungs: [[1450, 80, congs[0]], [1700, 170, congs[1]], [1850, 90, proof(BUILD, ...pr.five)], [1900, 140, prods[2]], [2100, 110, proof(BREAK, ...pr.five)]] },
  { id: 'recurrence-closed-forms', name: 'Closed forms of recurrences', lesson: '13.9', rungs: [[1250, 100, recs[0]], [1400, 110, recs[2]], [1500, 200, recs[1]]] },
  { id: 'recurrence-proofs', name: 'Prove closed forms', lesson: '13.9', rungs: twoRungs(1500, 1750, ...pr.linear) },
  { id: 'fibonacci-divisibility', name: 'Which Fibonacci numbers divide', lesson: '13.10', rungs: [[1200, 70, fibs[0]], [1400, 130, fibs[1]], [1500, 140, fibs[2]]] },
  { id: 'fibonacci-proofs', name: 'Prove divisibility of Fibonacci numbers', lesson: '13.10', rungs: twoRungs(1550, 1800, ...pr.fib) },
  { id: 'pisano-periods', name: 'Periods mod m', lesson: '13.11', rungs: [[1400, 150, pis[0]], [1550, 120, pis[1]], [1600, 130, pis[2]]] },
  { id: 'pisano-proofs', name: 'Prove facts about the periods', lesson: '13.11', rungs: twoRungs(1750, 2000, ...pr.pisano) },
  { id: 'lucas-sequences', name: 'Lucas sequences', lesson: '13.11', rungs: [[1450, 130, lucs[0]], [1600, 130, lucs[1]], [1750, 170, lucs[2]]] },
  { id: 'finite-parts', name: 'Few kinds of parts', lesson: '13.12', rungs: [[1300, 100, fin[0]], [1400, 90, fin[2]], [1550, 130, fin[1]]] },
] };
