// Levels of the first pass that the second pass had replaced, back beside the new ones. Each entry names a skill that exists already;
// algorithms.js puts these levels among its own, in order of rating.
import { LETTERS, S, comma, dec, f2, gcd, int, isPrime, lg, neg, nonzero, num, nums, pick, powmod, range, s, some, sum, table, tc, up } from './b-lib.js';

const inf = (x) => (x === Infinity ? '∞' : neg(x)), H = (a, b) => sum(range(a, b).map((k) => 1 / k)), D2 = (x) => comma(Number(f2(x)));
const minplus = (a, b) => a.map((row) => b[0].map((_, j) => Math.min(...row.map((x, k) => x + b[k][j]))));

// ---------- 25
function twoEdges(r) {
  const w = range(0, 3).map((i) => range(0, 3).map((j) => (i === j ? 0 : r() < 0.7 ? nonzero(r, 1, 12) : Infinity))), A = minplus(w, w), B = minplus(A, A), c = range(0, 15).map((x) => [x >> 2, x & 3]).filter(([i, j]) => i !== j && A[i][j] < w[i][j]); if (!c.length) return null;
  const [i, j] = pick(r, c), more = B.flat().filter((x, q) => x !== A.flat()[q]).length, line = (M) => M.map((x) => `[${x.map(inf).join(', ')}]`).join(' ');
  return nums(`W holds edge weights from row to column. $W^{(2)} = W \\cdot W$ is the min-plus product, so its entries use at most 2 edges. Find entry (${i + 1}, ${j + 1}) of $W^{(2)}$, and the number of entries that change from $W^{(2)}$ to $W^{(4)}$.`, [[`(${i + 1}, ${j + 1})`, A[i][j]], ['Entries that change', more]],
    [`Entry (${i + 1}, ${j + 1}) is the least of $w_{${i + 1}k} + w_{k${j + 1}}$ over k: ${range(0, 3).map((k) => inf(w[i][k] + w[k][j])).join(', ')}. So it is ${A[i][j]}.`, `$W^{(2)}$ has rows ${line(A)}.`, `$W^{(4)} = W^{(2)} \\cdot W^{(2)}$ has rows ${line(B)}.`, more ? `${s(more, 'entry', 'entries')} got smaller: there the best path needs 3 edges.` : 'Nothing got smaller: no best path here needs 3 edges.'],
    { ...table(['', '1', '2', '3', '4'], w.map((x, q) => [String(q + 1), ...x.map(inf)])), data: { i, j } });
}

// ---------- 27
function strassenTime(r) {
  const j = int(r, 1, 3), m = int(r, 1, 10), n = m * 2 ** j, plus = pick(r, [15, 18]), c = int(r, 2, 40), low = m * m * (m - 1), Ms = 7 ** j * m ** 3; let A = low, h = m; for (let i = 0; i < j; i++) { A = 7 * A + plus * h * h; h *= 2; } if (A > 2e5) return null;
  const T = c * Ms + A, plain = c * n ** 3 + n * n * (n - 1);
  return nums(`Two ${n} × ${n} matrices are multiplied by a Strassen-type method: 7 recursive products and ${plus} additions of half-size matrices per level. Blocks of size ${m} × ${m} are multiplied the ordinary way (m³ multiplications, m²(m − 1) additions). An addition takes 1 unit and a multiplication ${c}. Find the number of multiplications and the total time.`, [['Multiplications', Ms], ['Total time', T]],
    [`There ${j === 1 ? 'is' : 'are'} ${s(j, 'level')} of recursion, so $7^{${j}} = ${7 ** j}$ blocks at the bottom, each with ${comma(m ** 3)} multiplication${m === 1 ? '' : 's'}: ${comma(Ms)}.`, `Additions satisfy $A(2h) = 7A(h) + ${plus}h^2$ with $A(${m}) = ${low}$.`, `After ${s(j, 'step')}: ${comma(A)} additions.`, `Time: ${c} · ${comma(Ms)} + ${comma(A)} = ${comma(T)}. The ordinary method takes ${comma(plain)}, so ${T < plain ? 'it pays here' : 'it does not pay here'}.`]);
}

// ---------- 30
function millerList(r) {
  const n = 2 * int(r, 20, 330) + 1, a = int(r, 2, 40); if (n % 3 === 0 || n % 5 === 0) return null; let u = n - 1, t = 0; while (u % 2 === 0) { u /= 2; t++; } if (t < 3 || gcd(a, n) > 1) return null;
  const xs = [powmod(a, u, n)]; for (let i = 0; i < t; i++) xs.push((xs.at(-1) ** 2) % n); if (xs[0] === 1) return null;
  const root = xs.findIndex((x, i) => i && x === 1 && xs[i - 1] !== 1 && xs[i - 1] !== n - 1);
  const end = root > 0 ? `${xs[root - 1]} squares to 1 but is neither 1 nor ${n - 1}, so ${n} is composite.` : xs.at(-1) !== 1 ? `The last value is not 1, so ${n} is composite by Fermat’s theorem.` : `The list reaches ${n - 1} before 1, so ${a} is not a witness. ${isPrime(n) ? `In fact ${n} is prime` : `Yet ${n} is composite`}.`;
  return { kind: 'text', ask: `Miller-Rabin tests n = ${n} with a = ${a}. Write n − 1 as $2^t u$ with u odd, then list $a^u$, $a^{2u}$, ..., $a^{2^t u}$, all mod n.`, answer: xs.join(' '), accept: [xs.join(', ')], hint: `${t + 1} numbers, like 3 9 81`, steps: [`$${n - 1} = 2^{${t}} \\cdot ${u}$.`, `$${a}^{${u}} \\bmod ${n} = ${xs[0]}$ by repeated squaring.`, `Square each time: ${xs.join(', ')}.`, end] };
}

// ---------- 33
function bitsOfTarget(r) {
  const n = int(r, 10, 90), t = pick(r, [int(r, 12, 99) * 100, int(r, 20, 999) * 10]), b = Math.floor(lg(t)) + 1, f = int(r, 2, 12);
  return nums(`Subset-Sum on ${n} numbers with target t = ${t} is solved with a table of n·t cells. The input size counts the bits of t. How many bits has t in binary, and by what factor does the table grow if t is replaced by a target with ${f} more bits, all of them zeros at the end?`, [['Bits of t', b], ['Factor', 2 ** f]],
    [`$2^{${b - 1}} = ${tc(2 ** (b - 1))} \\le ${tc(t)} < 2^{${b}}$, so t has ${b} bits.`, `A zero at the end doubles a binary number. So ${f} of them multiply t by $2^{${f}} = ${tc(2 ** f)}$.`, `The table grows by the same factor while the input gains only ${f} bits.`, 'So n·t is exponential in the input size: pseudo-polynomial, not polynomial.']);
}

// ---------- 35
function brent(r) {
  const w = int(r, 100, 990) * 10, z = int(r, 4, 100) * 5, p = int(r, 4, 128), hi = (w - z) / p + z, lo = Math.max(w / p, z); if (w / z < 4) return null;
  return nums(`A computation has work ${w} and span ${z}. What does Brent\'s bound say is the longest a greedy scheduler can take on ${p} processors, what is the shortest time any scheduler could take, and what is the parallelism? Give answers to 2 decimal places.`, [['At most', hi, 0.02], ['At least', lo, 0.02], ['Parallelism', w / z, 0.02]],
    [`Brent: $T_P \\le (T_1 - T_\\infty)/P + T_\\infty = ${w - z}/${p} + ${z} = ${f2(hi)}$.`, `No schedule beats $T_1/P = ${f2(w / p)}$ or $T_\\infty = ${z}$, so it takes at least ${f2(lo)}.`, `Parallelism: ${w}/${z} = ${f2(w / z)}. Beyond that many processors there is little to gain.`]);
}
function taskLaws(r) {
  const V = LETTERS.slice(0, 8), E = []; for (let i = 1; i < 8; i++) for (const j of some(r, Math.min(i, int(r, 1, 2)), Math.max(0, i - 4), i - 1)) E.push([V[j], V[i]]);
  const t = V.map(() => int(r, 1, 9)), F = {}, from = {}; V.forEach((v, i) => { const ps = E.filter((e) => e[1] === v).map((e) => e[0]).sort((a, b) => F[b] - F[a]); from[v] = ps[0]; F[v] = (ps.length ? F[ps[0]] : 0) + t[i]; });
  const span = Math.max(...Object.values(F)), P = [V.find((v) => F[v] === span)]; while (from[P[0]]) P.unshift(from[P[0]]); if (P.length < 3) return null; const W = sum(t), p = int(r, 2, 4), low = Math.max(span, Math.ceil(W / p));
  return nums(`Tasks A to H take ${t.join(', ')} minutes. The table lists what each task must wait for. What are the work and the span, and what is the smallest whole number of minutes that the work and span laws allow on ${p} processors?`, [['Work', W], ['Span', span], ['Lower bound', low]],
    [`Work: the sum ${W}.`, `Earliest finish times: ${V.map((v) => `${v} ${F[v]}`).join(', ')}.`, `The longest chain is ${P.join(' → ')}: span ${span}.`, `The larger of ${W}/${p} = ${f2(W / p)} and ${span}, rounded up, is ${low}. The laws only say that less is impossible.`], table(['Task', 'Waits for'], V.map((v) => [v, E.filter((e) => e[1] === v).map((e) => e[0]).sort().join(', ') || 'nothing'])));
}

// ---------- 36
function stops(r) {
  const xs = up(some(r, 6, 0, 40)), mean = (g) => sum(g) / g.length, J = (g) => sum(g.map((x) => (x - mean(g)) ** 2)), at = range(1, 5), cost = at.map((i) => J(xs.slice(0, i)) + J(xs.slice(i))), mid = at.map((i) => (mean(xs.slice(0, i)) + mean(xs.slice(i))) / 2);
  if (mid.some((c) => xs.some((x) => Math.abs(x - c) < 1e-9))) return null; const ok = at.filter((i) => xs[i - 1] < mid[i - 1] && mid[i - 1] < xs[i]), best = Math.min(...cost); if (ok.length < 2) return null;
  return nums(`2-means runs on the points ${xs.join(', ')} until nothing changes. Depending on the starting centres it can stop at different splits into a lower and an upper group. How many different splits are stopping points, and what is the least possible cost J (sum of squared distances to the group means, to 2 decimal places)?`, [['Stopping splits', ok.length], ['Least $J$', best, 0.03]],
    ['A split is stable when the midpoint between the two means falls in the gap between the groups.', `Try each split. Stable after ${ok.join(' and ').replace(/ and (?=.* and )/g, ', ')} points.`, `Costs of the five splits: ${cost.map((x) => f2(x)).join(', ')}.`, `The least is ${f2(best)}. k-means can stop at a stable split that is not the best.`]);
}
function descend(r) {
  const c = int(r, -9, 12), a = pick(r, [1, 2, 3, 4]), eta = pick(r, [0.05, 0.1, 0.15, 0.2]), t0 = int(r, -20, 30), k = int(r, 3, 6), q = 1 - 2 * a * eta; if (Math.abs(q) < 0.05 || Math.abs(t0 - c) < 5) return null; const v = c + q ** k * (t0 - c), g = c ? `(\\theta ${c < 0 ? '+' : '-'} ${Math.abs(c)})` : '(\\theta - 0)'; if (!c || Math.abs(v * 100 - Math.round(v * 100)) < 1e-7) return null;
  return dec(`Gradient descent minimises $f(\\theta) = ${a > 1 ? a : ''}${g}^2$ from $\\theta_0 = ${t0}$ with step size $\\eta = ${eta}$. What is $\\theta_{${k}}$?`, v, [`The update is $\\theta \\leftarrow \\theta - ${eta} \\cdot ${2 * a}${g}$.`, `So the distance to ${neg(c)} is multiplied by $1 - ${f2(2 * a * eta)} = ${f2(q)}$ each step.`, `$\\theta_{${k}} = ${c} + (${f2(q)})^{${k}} \\cdot (${t0 - c}) = ${f2(v)}$.`]);
}
function twoCurvatures(r) {
  const l = up(some(r, 2, 1, 40)), z = pick(r, [10, 50, 100, 500, 1000]), best = 2 / (l[0] + l[1]), q = (l[1] - l[0]) / (l[1] + l[0]), raw = Math.log(z) / -Math.log(q), k = Math.ceil(raw - 1e-9), a = l[0] > 1 ? l[0] : ''; if (q < 0.2 || Math.abs(raw - Math.round(raw)) < 0.01) return null;
  return nums(`Gradient descent with a fixed step $\\eta$ runs on $f(x, y) = \\tfrac12(${a}x^2 + ${l[1]}y^2)$. What is the smallest $\\eta$ at which some starting point stops converging, which $\\eta$ makes the worse of the two shrink factors smallest, and with that $\\eta$ how many steps cut the error by a factor of ${z}? Give $\\eta$ to 3 decimal places.`, [['Too large from', 2 / l[1], 0.0011], ['Best $\\eta$', best, 0.0011], ['Steps', k]],
    [`Each step multiplies x by $1 - ${a}\\eta$ and y by $1 - ${l[1]}\\eta$.`, `$|1 - ${l[1]}\\eta| < 1$ needs $\\eta < 2/${l[1]} = ${f2(2 / l[1], 4)}$.`, `The worse factor is least when $1 - ${a}\\eta = ${l[1]}\\eta - 1$: $\\eta = 2/${l[0] + l[1]} = ${f2(best, 4)}$.`, `Both factors then have size ${l[1] - l[0]}/${l[1] + l[0]} = ${f2(q, 4)}.`, `$${f2(q, 4)}^k \\le 1/${tc(z)}$ needs $k \\ge ${f2(raw)}$, so ${s(k, 'step')}.`]);
}

// ---------- 37
function between(r) {
  const m = int(r, 2, 40), n = m * int(r, 3, 30) + int(r, 0, 9), N = n - m + 1;
  if (r() < 0.5) { const lo = Math.log((n + 1) / m), hi = Math.log(n / (m - 1)); return nums(`Bound $S = \\sum_{k=${m}}^{${n}} \\frac{1}{k}$ between two integrals of $1/x$, each over ${N} units of length. What are the lower and upper bounds, to 3 decimal places?`, [['Lower', lo, 0.0011], ['Upper', hi, 0.0011]], ['1/x falls, so each term 1/k is at least the integral over [k, k + 1] and at most the integral over [k − 1, k].', `Lower: $\\int_{${m}}^{${n + 1}} dx/x = \\ln(${n + 1}/${m}) = ${f2(lo, 3)}$.`, `Upper: $\\int_{${m - 1}}^{${n}} dx/x = \\ln(${n}/${m - 1}) = ${f2(hi, 3)}$.`, `The true value is ${f2(H(m, n), 3)}.`]); }
  const lo = (2 / 3) * (n ** 1.5 - (m - 1) ** 1.5), hi = (2 / 3) * ((n + 1) ** 1.5 - m ** 1.5);
  return nums(`Bound $S = \\sum_{k=${m}}^{${n}} \\sqrt{k}$ between two integrals of $\\sqrt{x}$, each over ${N} units of length. What are the lower and upper bounds, to 1 decimal place?`, [['Lower', lo, 0.11], ['Upper', hi, 0.11]], ['√x rises, so √k is at least the integral over [k − 1, k] and at most the integral over [k, k + 1].', `Lower: $\\tfrac23(${n}^{3/2} - ${m - 1}^{3/2})$ = ${D2(lo)}.`, `Upper: $\\tfrac23(${n + 1}^{3/2} - ${m}^{3/2})$ = ${D2(hi)}.`, `The true value is ${D2(sum(range(m, n).map(Math.sqrt)))}.`]);
}

// ---------- 38
function headsFar(r) {
  const n = int(r, 20, 400) * 10, V = n / 4, t = Math.max(4, Math.round(Math.sqrt(V) * (1.5 + r() * 2.5))), v = V / (t * t);
  return dec(`A fair coin is tossed ${n} times. What upper bound does Chebyshev\'s inequality give on the probability that the number of heads is ${t} or more away from ${n / 2}?`, v, [`The variance is $${n} \\cdot \\frac14 = ${V}$.`, `Chebyshev: $\\Pr[|X - \\mu| \\ge t] \\le \\sigma^2/t^2$.`, `$${V}/${t}^2 = ${f2(v, 4)}$.`], 3, { near: 0.002 });
}
function largest(r) {
  const n = int(r, 4, 400), k = int(r, 2, 4), v = sum(range(1, n).map((m) => 1 - ((m - 1) / n) ** k));
  return dec(`${k} numbers are drawn independently and uniformly from 1 to ${n}. What is the expected value of the largest?`, v, ['For a positive whole number X, $E[X] = \\sum_{m \\ge 1} \\Pr[X \\ge m]$.', `$\\Pr[\\max \\ge m] = 1 - \\left(\\frac{m-1}{${n}}\\right)^{${k}}$.`, `Sum for m = 1 to ${n}: $${n} - \\frac{1}{${n}^{${k}}}\\sum_{j=0}^{${n - 1}} j^{${k}} = ${f2(v)}$.`]);
}
function emptyBins(r) {
  const n = int(r, 20, 900), k = int(r, 5, 120), v = n * (1 - 1 / n) ** k; if (v < 2) return null;
  return dec(`${k} balls are thrown independently and uniformly into ${n} bins. What is the expected number of empty bins?`, v, [`One bin stays empty with probability $(1 - 1/${n})^{${k}} = ${f2((1 - 1 / n) ** k, 4)}$.`, `By linearity, multiply by ${n}: ${f2(v)}. The bins are not independent, but sums of averages don’t need that.`, `The approximation $${n}e^{-${k}/${n}}$ gives ${f2(n * Math.exp(-k / n))}.`]);
}

// ---------- 39
function stirling(r) {
  const n = int(r, 25, 600), b = pick(r, [2, 10]), v = Math.floor(sum(range(1, n).map((k) => Math.log(k))) / Math.log(b) + 1e-9) + 1, main = (n * Math.log(n) - n) / Math.log(b), rest = (0.5 * Math.log(2 * Math.PI * n)) / Math.log(b), est = main + rest; if (Math.abs(est - Math.round(est)) < 0.03) return null;
  return num(`Use Stirling's formula, $n! \\approx \\sqrt{2\\pi n}\\,(n/e)^n$. How many ${b === 2 ? 'binary' : 'decimal'} digits does ${n}! have?`, v, [`The number of digits is $\\lfloor \\log_{${b}} n! \\rfloor + 1$.`, `$\\log_{${b}} n! \\approx n \\log_{${b}}(n/e) + \\tfrac12 \\log_{${b}}(2\\pi n)$.`, `At n = ${n}: ${f2(main)} + ${f2(rest)} = ${f2(est)}.`, `So ${v} digits. The main term n lg n is why sorting needs that many comparisons.`]);
}

export default ['back', 'First-pass levels put back',
  S('min-plus', 'Allowing one more edge', '25.1', [1650, 90, twoEdges]),
  S('strassen', 'Strassen’s seven products', '27.2', [1700, 110, strassenTime]),
  S('prime-tests', 'What a prime test proves', '30.8', [1950, 170, millerList]),
  S('digit-columns', 'Hide logic in the digits of numbers', '33.9', [1500, 60, bitsOfTarget]),
  S('work-span', 'Work, span and speed', '35', [1350, 60, brent], [1650, 100, taskLaws]),
  S('k-means', 'k-means', '36', [1700, 120, stops]),
  S('gradient-descent', 'Gradient descent', '36.3', [1400, 60, descend], [1850, 120, twoCurvatures]),
  S('trap-by-area', 'Trap a sum between two areas', '37.6', [1700, 90, between]),
  S('add-averages', 'Add averages', '38.6', [1600, 80, emptyBins], [1700, 110, largest]),
  S('far-from-average', 'Bound what is far from the average', '38.7', [1600, 70, headsFar]),
  S('all-the-orders', 'Bound factorials', '39.6', [1650, 70, stirling])];
