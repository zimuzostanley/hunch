// Chapter 3: series.
import { PI, clamp, during, hud, math, mix, n0, n1, n2, n3, pic, range, row, slider, word } from './lib.js';

const add = (n, f, from = 1) => { let s = 0; for (let i = from; i <= n; i++) s += f(i); return s; };
/** Bars of width w at n = from, from + 1, ... */
const bars = (g, f, n, go = 1, { from = 1, w = 0.8, c = 'blue', o = 1, fill = 0.55, each } = {}) => { for (let i = 0; i < n; i++) { const k = from + i, y = f(k), p = clamp(go * n - i), s = each?.(k) ?? {}; if (p > 0 && o > 0) g.rect(k - w / 2, Math.min(0, y * p), w, Math.abs(y * p), { c: s.c ?? c, w: 0, fill: s.fill ?? fill, o: (s.o ?? 1) * o }); } };
const hop = (g, a, b, h, o = {}) => g.line(range(17, (i) => [mix(a, b, i / 16), Math.sin((PI * i) / 16) * h]), { w: 2, ...o });
const curve = (g, f, a, b, o = {}, n = 90) => g.line(range(n + 1, (i) => [mix(a, b, i / n), f(mix(a, b, i / n))]), { w: 2.5, ...o });
const cells = (g, m, n, look) => { for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const e = look(i, j); if (e && (e.o ?? 1) > 0) g.rect(j + 0.05, i + 0.05, 0.9, 0.9, { w: 0, fill: 0.6, ...e }); } };

export default {
  '3': { title: 'Adding for ever', beats: [
    { say: 'Start at 0 and hop by $\\frac12, \\frac16, \\frac{1}{12}$, that is by $\\frac{1}{n(n + 1)}$. Where are you after $n$ hops?' },
    { say: 'Each hop goes from $1 - \\frac1n$ to $1 - \\frac{1}{n + 1}$. The inner points cancel. So the landing points tend to 1, and that limit is the sum.' },
    { say: 'If the landing points settle, the hops must shrink to 0, because a hop is the difference of two of them.', move: 4 },
    { say: 'Not the other way round. The bars $\\frac1n$ shrink to 0, but take 2, then 4, then 8 of them: each block adds more than $\\frac12$.', move: 4 },
    { say: 'With positive terms the landing points only move right. Either they stay below some bound and converge, or they pass everything.' },
    { say: 'In general the test is Cauchy: every block of terms far out must be small, however long it is.', move: 4 },
    { say: 'Choose the power $p$. How does the block from $m$ to $2m$ behave as $m$ grows?' },
  ], controls: [slider('p', '$p$', 0.5, 2.5, 0.1, 1, n1), slider('m', '$m$', 1, 60, 1, 8, n0)],
  draw(g, at, v) {
    const bar = at(3), end = at(6), s = (n) => 1 - 1 / (n + 1), p = end > 0 ? v.p : 1, m = Math.round(end > 0 ? v.m : mix(2, 16, at(5))), f = (n) => n ** -p, W = Math.max(33, end > 0 ? 2 * m + 3 : 0);
    if (bar < 1) pic(g, [-0.05, 1.08, -0.3, 0.6], () => { const o = 1 - bar; g.line([[0, 0], [1.05, 0]], { c: 'soft', w: 1.5, o }); range(14, (i) => i + 1).forEach((n) => { const q = clamp(at(0) * 14 - n + 1); hop(g, s(n - 1), s(n), 0.12 + (s(n) - s(n - 1)) * 0.8, { c: 'blue', upto: q, o }); g.dot([s(n), 0], { c: 'blue', r: 4, o: q * o }); if (at(2) > 0) g.line([[s(n - 1), mix(0, -0.22, at(2))], [s(n), mix(0, -0.22, at(2))]], { c: n % 2 ? 'yellow' : 'red', w: 4, o: at(2) * o }); }); g.dot([1, 0], { c: 'green', r: 6, o: at(1) * o }); }, { h: 176 });
    if (bar > 0) { pic(g, [0, W, 0, 1.05], () => { const bl = at(4) * 0 + at(5); bars(g, f, Math.ceil(W) - 1, bar, { each: (n) => { const k = Math.ceil(Math.log2(n)); return bl > 0.5 ? { c: n > m && n <= 2 * m ? 'yellow' : 'blue' } : { c: n < 3 ? 'blue' : ['yellow', 'green', 'red', 'pink'][(k + 1) % 4] }; } }); let t = 0; const tot = add(32, f); g.line(range(33, (n) => { if (n) t += f(n); return [n, t / tot]; }), { c: 'ink', w: 2, upto: at(4), o: 1 - at(5) }); }, { h: 176 }); }
    row(g, 0, 's_n = 1 - \\tfrac{1}{n + 1} \\to 1', at(1) * (1 - bar), 'green'); row(g, 1, 'a_n = s_n - s_{n - 1} \\to s - s = 0', at(2) * (1 - bar), 'yellow'); row(g, 0, '\\tfrac{1}{m + 1} + \\dots + \\tfrac{1}{2m} \\ge m\\cdot\\tfrac{1}{2m} = \\tfrac12', bar * (1 - end), 'yellow'); row(g, 1, 'a_n \\ge 0:\\ \\text{convergent} \\Leftrightarrow \\text{partial sums bounded}', at(4) * (1 - at(5))); row(g, 1, '|a_{m + 1} + \\dots + a_n| < \\varepsilon \\text{ for all } n > m \\ge N', at(5) * (1 - end)); const b = add(2 * m, f, m + 1); row(g, 0, `\\text{block from } ${m + 1} \\text{ to } ${2 * m}:\\ ${n3(b)}`, end, 'yellow'); row(g, 1, p > 1.0001 ? '\\text{blocks tend to } 0: \\text{ convergent}' : '\\text{blocks do not tend to } 0', end, p > 1.0001 ? 'green' : 'red');
  } },
  '3.1': { title: 'Squeezed under a finite sum', beats: [
    { say: 'Green bars whose total is finite, and blue bars that fit inside them. The blue total must be finite too.' },
    { say: 'Watch the running totals. Blue climbs, since its terms are not negative, and it can never pass the green limit.', move: 4 },
    { say: 'The other direction is empty talk. Bars larger than a convergent series may add up to anything.', move: 4 },
    { say: 'How to find a partner? Compare sizes: $\\frac{n + 6}{n^3 + 1}$ behaves like $\\frac{1}{n^2}$. Their quotient tends to 1.' },
    { say: 'If $\\frac{a_n}{b_n} \\to L > 0$, then from some point on $a_n$ lies between $\\frac L2b_n$ and $2Lb_n$. So both converge or both diverge.', move: 4 },
    { say: 'Try your own: the terms $\\frac{n + 6}{n^q + 1}$. For which $q$ does the partner $n^{1 - q}$ have a finite sum?' },
  ], controls: [slider('q', '$q$', 1.2, 4, 0.1, 2.6, n1)],
  draw(g, at, v) {
    const big = at(2) * (1 - at(3)), quo = at(3), end = at(5), b = (n) => 1 / n ** 1.5, a = (n) => mix(b(n) * (0.55 + 0.35 * Math.sin(2 * n)), b(n) * 1.2 + 0.12, big), N = 24;
    if (quo < 1) pic(g, [0, N + 1, 0, 2.7], () => { const o = 1 - quo; bars(g, b, N, at(0), { c: 'green', o, fill: 0.35 }); bars(g, a, N, during(at(0), 0.3, 1), { c: 'blue', o, w: 0.5, fill: 0.8 }); let s = 0, t = 0; const S = range(N, (i) => [i + 1, (s += b(i + 1))]), T = range(N, (i) => [i + 1, (t += a(i + 1))]); g.line(S, { c: 'green', w: 2.5, upto: at(1), o }); g.line(T, { c: 'blue', w: 2.5, upto: at(1), o }); g.line([[0, 2.612], [N + 1, 2.612]], { c: 'yellow', w: 1.5, dash: true, o: at(1) * o }); }, { h: 184 });
    if (quo > 0) { const q = end > 0 ? v.q : 3, f = (n) => ((n + 6) / (n ** q + 1)) * n ** (q - 1), hi = 4.2; pic(g, [0, 61, 0, hi], () => { if (at(4) > 0) g.rect(0, 0.5, 61, 1.5, { c: 'yellow', w: 0, fill: 0.18, o: at(4) }); g.line([[0, 1], [61, 1]], { c: 'green', w: 1.5, dash: true, o: quo }); range(60, (i) => i + 1).forEach((n) => { const y = f(n); if (y < hi) g.dot([n, y], { c: y >= 0.5 && y <= 2 && at(4) > 0.5 ? 'yellow' : 'blue', r: 3.5, o: clamp(quo * 60 - n + 1) }); }); }, { h: 184 }); word(g, 'quotient of the terms', 380, 24, { align: 'right', c: 'blue', size: 12, o: quo }); row(g, 0, `\\tfrac{(n + 6)/(n^{${n1(q)}} + 1)}{1/n^{${n1(q - 1)}}} \\to 1`, quo, 'blue'); row(g, 1, '\\tfrac L2\\,b_n < a_n < 2L\\,b_n \\text{ from some } n \\text{ on}', at(4) * (1 - end), 'yellow'); row(g, 1.1, `\\sum n^{-${n1(q - 1)}} \\text{ ${q > 2.0001 ? 'converges' : 'diverges'}, so the series does too}`, end, q > 2.0001 ? 'green' : 'red'); }
    row(g, 0, '0 \\le a_n \\le b_n', at(0) * (1 - big) * (1 - quo)); row(g, 1, 'a_1 + \\dots + a_n \\le \\sum b_k < \\infty', at(1) * (1 - big) * (1 - quo), 'yellow'); row(g, 0, 'a_n \\ge b_n:\\ \\text{no conclusion}', big, 'red');
  } },
  '3.2': { title: 'Condensing by powers of two', beats: [
    { say: 'A decreasing sequence, here $n^{-p}$ as bars. Group them: 1 bar, then 2, then 4, then 8.' },
    { say: 'In each block the first bar is the tallest. Raise all bars of the block to it: the block becomes a rectangle of area $2^ka_{2^k}$.', move: 4 },
    { say: 'So if these rectangles have a finite total, the bars do. Lowering each block to its last bar gives the converse, with a factor of 2.', move: 4 },
    { say: 'For $n^{-p}$ the rectangle areas are $(2^{1 - p})^k$: a geometric series. It converges exactly when $p > 1$.' },
    { say: 'For $\\frac{1}{n(\\log n)^p}$ the factor $2^k$ cancels, and $\\log 2^k = k\\log 2$ leaves $\\frac{1}{k^p}$ times a constant. Again $p > 1$.' },
    { say: 'Without monotonicity it is blind. Remove the bars at powers of 2, and the rectangles vanish, while the rest still diverges.', move: 4 },
    { say: 'Slide $p$ through 1. How do the rectangle areas change from block to block?' },
  ], controls: [slider('p', '$p$', 0.4, 2, 0.05, 1.3)],
  draw(g, at, v) {
    const end = at(6), hole = at(5) * (1 - end), p = end > 0 ? v.p : 1.1 - 0.1 * at(5), lg = at(4) * (1 - at(5)), f = (n) => mix(n ** -p, n < 2 ? 0.9 : 0.62 / (n * Math.log(n)) ** 1, lg), col = ['blue', 'yellow', 'green', 'red', 'pink'], blk = (n) => Math.floor(Math.log2(n)), low = at(2) * (1 - at(3)), A = range(5, (k) => 2 ** k * f(2 ** k));
    pic(g, [0.4, 31.8, 0, 1.05], () => { bars(g, (n) => (hole > 0 && Number.isInteger(Math.log2(n)) ? f(n) * (1 - hole) : f(n)), 31, at(0), { w: 0.86, each: (n) => ({ c: col[blk(n)] }) }); range(5).forEach((k) => { const x = 2 ** k - 0.5, w = 2 ** k, up = f(2 ** k) * (hole > 0 ? 1 - hole : 1), dn = f(2 ** (k + 1)); g.rect(x, 0, w, Math.max(0.001, up), { c: col[k], w: 2, fill: 0.12, o: at(1) * (1 - low) }); if (low > 0) g.rect(x, 0, w, dn, { c: col[k], w: 2, fill: 0.3, o: low }); }); }, { h: 184 });
    row(g, 0, '\\sum_{n \\text{ in block } k} a_n \\le 2^ka_{2^k}', at(1) * (1 - at(3)), 'yellow', 14); row(g, 1, '\\text{next: } \\ge 2^ka_{2^{k + 1}} = \\tfrac12\\cdot2^{k + 1}a_{2^{k + 1}}', at(2) * (1 - at(3))); row(g, 0, `2^k(2^k)^{-p} = (2^{1 - p})^k`, at(3) * (1 - at(4)), 'green'); row(g, 0, '2^k\\cdot\\tfrac{1}{2^k(k\\log 2)^p} = \\tfrac{C}{k^p}', lg, 'green'); row(g, 0, '2^ka_{2^k} = 0 \\text{ for every } k,\\ \\text{ yet } \\sum a_n = \\infty', hole, 'red'); row(g, 0, `\\text{areas: } ${A.map((x) => n2(x)).join(',\\ ')}`, end, 'yellow'); row(g, 1, `\\text{ratio } 2^{1 - p} = ${n2(2 ** (1 - p))}:\\ \\text{${p > 1.0001 ? 'convergent' : 'divergent'}}`, end, p > 1.0001 ? 'green' : 'red');
  } },
  '3.3': { title: 'Speed: root, ratio and Raabe', beats: [
    { say: 'Terms on a logarithmic scale. A geometric series $q^n$ is a straight line down, and it has a finite sum if it falls at all.' },
    { say: 'The root $|a_n|^{1/n}$ is the slope from the start to term $n$. If these slopes stay below some $q < 1$, the terms are under a falling line.' },
    { say: 'The ratio $\\frac{a_{n + 1}}{a_n}$ is the slope of one step. If every late step falls steeply enough, so does the whole.', move: 4 },
    { say: 'Steps may go up again and again while the average falls: the limsup of the ratios exceeds 1, and the series converges. The root sees it.', move: 4 },
    { say: 'Both are blind at 1. $\\frac1n$ and $\\frac{1}{n^2}$ flatten out on this scale, yet one diverges and one converges.', move: 4 },
    { say: 'Raabe looks closer: if $\\frac{a_{n + 1}}{a_n} \\le 1 - \\frac qn$ with $q > 1$, then $(q - 1)a_n \\le (n - 1)a_n - na_{n + 1}$, which telescopes.', move: 4 },
    { say: 'Terms $\\prod\\frac{j}{j + q}$, so the ratio is about $1 - \\frac qn$. Move $q$ and watch the total: it stays finite only for $q > 1$.' },
  ], controls: [slider('q', '$q$', 0.3, 3, 0.1, 1.6, n1)],
  draw(g, at, v) {
    const ra = at(5), end = at(6), zig = at(3) * (1 - at(4)), flat = at(4), N = 24, L = (n) => { const geo = -0.16 * n - 0.25 * Math.abs(Math.sin(1.3 * n)), z = -0.16 * n + (n % 2 ? 0.55 : -0.55); return mix(mix(geo, z, zig), -2 * Math.log(n) * 0.5, flat); };
    if (ra < 1) pic(g, [0, N + 1, -4.4, 0.9], () => { const o = 1 - ra; g.line([[0, 0], [N + 1, 0]], { c: 'soft', w: 1.5, o }); g.line([[0, 0], [N, -0.15 * N]], { c: 'green', w: 2, dash: true, upto: at(0), o: o * (1 - flat) }); g.line(range(N, (i) => [i + 1, L(i + 1)]), { c: 'blue', w: 1.5, o: o * Math.max(at(2), 0) }); range(N, (i) => i + 1).forEach((n) => g.dot([n, L(n)], { c: zig > 0.5 && n % 2 === 1 ? 'red' : 'blue', r: 4, o: o * clamp(at(0) * N - n + 1) })); if (at(1) > 0 && flat < 1) { const n = Math.round(mix(4, 20, at(1))); g.line([[0, 0], [n, L(n)]], { c: 'yellow', w: 2.5, o: o * at(1) * (1 - flat) }); } if (flat > 0) range(N, (i) => i + 1).forEach((n) => g.dot([n, -2 * Math.log(n) * flat], { c: 'pink', r: 4, o: o * flat })); }, { h: 180 });
    if (ra > 0) { const q = end > 0 ? v.q : 1.6, a = [0]; let t = 1; for (let n = 1; n <= 200; n++) { t *= n / (n + q); a.push(t); } const S = [0]; for (let n = 1; n <= 200; n++) S.push(S[n - 1] + a[n]); const lim = q > 1 ? 1 / (q - 1) : 0, hi = Math.max(lim * 1.15, S[60] * 1.1); pic(g, [0, 61, 0, hi], () => { bars(g, (n) => a[n], 60, ra, { c: 'blue' }); g.line(range(61, (n) => [n, S[n]]), { c: 'yellow', w: 2.5, upto: ra }); if (q > 1.0001) g.line([[0, lim], [61, lim]], { c: 'green', w: 1.5, dash: true, o: ra }); }, { h: 180 }); row(g, 0, '(q - 1)a_n \\le (n - 1)a_n - na_{n + 1}', ra * (1 - end)); row(g, 1, '(q - 1)\\sum_{n = N}^m a_n \\le (N - 1)a_N', ra * (1 - end), 'green'); row(g, 0, `q = ${n1(q)}:\\ \\text{total after 60 terms } ${n2(S[60])}`, end, 'yellow'); row(g, 1, q > 1.0001 ? `\\text{sum } \\tfrac{1}{q - 1} = ${n2(lim)}` : '\\text{no finite sum}', end, q > 1.0001 ? 'green' : 'red'); }
    word(g, 'log of the term', 24, 184, { c: 'blue', size: 12, o: at(0) * (1 - ra) * (1 - flat) }); word(g, '1/n in blue, 1/n² in pink', 380, 24, { c: 'pink', size: 12, align: 'right', o: flat * (1 - ra) });
    row(g, 0, '|a_n|^{1/n} < q < 1\\ \\Rightarrow\\ |a_n| < q^n', at(1) * (1 - at(3)), 'yellow'); row(g, 1, '|a_{n + 1}| \\le q|a_n|\\ \\Rightarrow\\ |a_n| \\le Cq^n', at(2) * (1 - at(3))); row(g, 0, '\\limsup\\tfrac{a_{n + 1}}{a_n} > 1,\\quad \\limsup a_n^{1/n} < 1', zig, 'red'); row(g, 0, '\\tfrac{a_{n + 1}}{a_n} \\to 1,\\quad a_n^{1/n} \\to 1', flat * (1 - ra), 'red');
  } },
  '3.4': { title: 'Alternating steps', beats: [
    { say: 'Add $1$, take away $\\frac12$, add $\\frac13$, take away $\\frac14$. The running total swings, each swing shorter than the last.' },
    { say: 'After an even number of steps the total only rises. A step up is followed by a smaller step down.' },
    { say: 'After an odd number it only falls. Every low point is below every high point, so both settle.' },
    { say: 'The gap between them is the next term, and that tends to 0. So both settle at the same number $s$.' },
    { say: 'And $s$ is caught inside every swing. Stop anywhere: the error is at most the first term left out.' },
    { say: 'Terms that tend to 0 but do not decrease: up by $\\frac1n$, down by $\\frac{1}{n^2}$. Now the total drifts away for ever.', move: 4 },
    { say: 'Choose the power $p$ and the number of terms. Compare the true error with the next term.' },
  ], controls: [slider('p', '$p$', 0.3, 2, 0.1, 1, n1), slider('n', '$n$', 1, 30, 1, 8, n0)],
  draw(g, at, v) {
    const end = at(6), bad = at(5) * (1 - end), p = end > 0 ? v.p : 1, N = 30, term = (n) => (n % 2 ? 1 : -1) * (n % 2 ? n ** -p : mix(n ** -p, n ** -2, bad)); let t = 0; const S = range(N + 1, (n) => { if (n) t += term(n); return [n, t]; }); let s = 0; for (let n = 2000; n >= 1; n--) s += (n % 2 ? 1 : -1) * n ** -p; s += 0.5 * 2001 ** -p; const lim = s, k = Math.round(end > 0 ? v.n : 5), hi = mix(1.12, 2.6, bad);
    pic(g, [0, N + 0.8, 0, hi], () => { g.line(S, { c: 'soft', w: 1.5, upto: at(0) }); S.forEach(([n, y]) => { if (n) g.dot([n, y], { c: n % 2 ? (at(2) > 0.5 ? 'red' : 'blue') : at(1) > 0.5 ? 'green' : 'blue', r: 4, o: clamp(at(0) * N - n + 1) }); }); if (bad < 1) { g.line(S.filter(([n]) => n && n % 2 === 0), { c: 'green', w: 2, upto: at(1), o: 1 - bad }); g.line(S.filter(([n]) => n % 2), { c: 'red', w: 2, upto: at(2), o: 1 - bad }); g.line([[0, lim], [N, lim]], { c: 'yellow', w: 2, dash: true, upto: at(3), o: 1 - bad }); if (at(4) > 0) g.line([[k, S[k][1]], [k, lim]], { c: 'pink', w: 5, o: at(4) * (1 - bad) }); } }, { h: 190 });
    row(g, 0, 's_2 \\le s_4 \\le s_6 \\le \\dots', at(1) * (1 - at(5)) * (1 - end), 'green'); row(g, 1, '\\dots \\le s_5 \\le s_3 \\le s_1', at(2) * (1 - at(5)) * (1 - end), 'red'); row(g, 2, '|s - s_n| \\le |s_{n + 1} - s_n| = b_{n + 1}', at(4) * (1 - at(5)) + end, 'yellow'); row(g, 0, '\\sum\\left(\\tfrac{1}{2k - 1} - \\tfrac{1}{(2k)^2}\\right) = \\infty', bad, 'red'); row(g, 0, `\\text{error } ${n3(Math.abs(S[k][1] - lim))}`, end, 'pink'); row(g, 1, `b_{${k + 1}} = ${n3((k + 1) ** -p)}`, end);
  } },
  '3.5': { title: 'Summation by parts', beats: [
    { say: 'Steps $a_1, a_2, \\dots$ stacked up reach the heights $A_1, A_2, \\dots$ Give strip $k$ the width $b_k$, with the widths decreasing. The area is $\\sum a_kb_k$.' },
    { say: 'Cut the same shape upright instead. Then the piece of height $A_k$ has the width $b_k - b_{k + 1}$.', move: 4 },
    { say: 'So $\\sum a_kb_k = A_nb_n + \\sum A_k(b_k - b_{k + 1})$. Large sums of the $|a_k|$ no longer matter, only the heights $A_k$.' },
    { say: 'If all $|A_k| \\le M$, the upright pieces fit under height $M$, and their widths add up to $b_1$. So the total is at most $Mb_1$.', move: 4 },
    { say: 'Start late, at $m$: a block is at most $2Mb_{m + 1}$. If $b_n$ decreases to 0, this tends to 0, and the series converges. That is Dirichlet.' },
    { say: 'Example: unit steps, each turned by the angle $x$. The path goes round a circle, so $\\sin x + \\sin 2x + \\dots$ stays bounded.', move: 5 },
    { say: 'Change $x$. The circle has radius $\\frac{1}{2\\sin(x/2)}$: huge near 0, but finite. So $\\sum\\frac{\\sin nx}{n}$ converges.' },
  ], controls: [slider('x', '$x$', 0.15, 3, 0.05, 0.6)],
  draw(g, at, v) {
    const c = at(5), end = at(6), a = [1, 0.8, 1.1, 0.6, 0.9, 0.7], b = [6, 4.6, 3.5, 2.4, 1.5, 0.8], A = [0]; a.forEach((x) => A.push(A.at(-1) + x)); const cut = at(1), M = A.at(-1);
    if (c < 1) pic(g, [-0.3, 7, -0.3, 6], () => { const o = 1 - c; a.forEach((h, k) => g.rect(0, A[k], b[k] * clamp(at(0) * 6 - k), h, { c: ['blue', 'green'][k % 2], w: 1.5, fill: 0.4 * (1 - cut) + 0.08, o })); range(6).forEach((k) => { const lo = b[k + 1] ?? 0; g.rect(lo, 0, b[k] - lo, A[k + 1], { c: ['yellow', 'red'][k % 2], w: 1.5, fill: 0.35, o: o * clamp(cut * 6 - (5 - k)) }); }); if (at(3) > 0) { g.rect(0, 0, mix(0.01, b[0], at(3)), M, { c: 'ink', w: 2.5, fill: 0, o: o * at(3) }); } if (at(4) > 0) g.rect(0, 0, mix(b[0], b[4], at(4)), M, { c: 'pink', w: 3, fill: 0.15, o: o * at(4) }); }, { h: 184 });
    if (c > 0) { const x = end > 0 ? v.x : 0.6, R = 1 / (2 * Math.sin(x / 2)), P = [[0, 0]]; range(120).forEach((i) => { const [u, w] = P[i]; P.push([u + Math.cos((i + 1) * x), w + Math.sin((i + 1) * x)]); }); const C = [-R * Math.sin(x / 2), R * Math.cos(x / 2)], w = Math.max(R * 1.12, 1.2), n = Math.ceil(mix(1, end > 0 ? 60 : 24, c)); pic(g, [C[0] - w * 2.02, C[0] + w * 2.02, C[1] - w, C[1] + w], () => { g.line(range(73, (i) => [C[0] + R * Math.cos((2 * PI * i) / 72), C[1] + R * Math.sin((2 * PI * i) / 72)]), { c: 'soft', w: 1.5, dash: true, o: c }); g.line(P.slice(0, n + 1), { c: 'blue', w: 2.5, o: c }); g.dot([0, 0], { c: 'green', r: 5, o: c }); g.dot(P[n], { c: 'yellow', r: 5, o: c }); }, { h: 184 }); row(g, 0, `R = \\tfrac{1}{2\\sin(x/2)} = ${n2(R)}`, c, 'yellow'); row(g, 1, '|\\sin x + \\dots + \\sin nx| \\le 2R = \\tfrac{1}{\\sin(x/2)}', c, 'blue'); row(g, 2.1, '\\tfrac1n \\text{ decreases to } 0\\ \\Rightarrow\\ \\sum\\tfrac{\\sin nx}{n} \\text{ converges}', end, 'green'); }
    row(g, 0, '\\sum a_kb_k = A_nb_n + \\sum_{k < n}A_k(b_k - b_{k + 1})', at(2) * (1 - c), 'yellow', 14); row(g, 1, '\\left|\\sum a_kb_k\\right| \\le M\\,b_1', at(3) * (1 - c)); row(g, 2, '\\left|\\sum_{k = m + 1}^na_kb_k\\right| \\le 2M\\,b_{m + 1} \\to 0', at(4) * (1 - c), 'pink', 14);
  } },
  '3.6': { title: 'When order does not matter', beats: [
    { say: 'A series with positive and negative bars, and the absolute values have a finite sum. Does the order of adding matter?' },
    { say: 'First: it converges. $a_n + |a_n|$ is $2a_n$ or 0, never negative, at most $2|a_n|$. Subtract the finite $\\sum|a_n|$ again.', move: 4 },
    { say: 'Choose $N$ so that all bars beyond it, made positive, add up to less than $\\varepsilon$.' },
    { say: 'Now shuffle. Each of the first $N$ bars turns up at some place. Wait until the last of them has come.', move: 6 },
    { say: 'From then on the shuffled total has all of the first $N$, and some late bars. Whichever they are, they add up to less than $\\varepsilon$.' },
    { say: 'So both totals are within $2\\varepsilon$ of each other for ever after. The sum is the same.' },
    { say: 'Move $N$. The larger it is, the longer the wait, and the smaller what can still happen.' },
  ], controls: [slider('n', '$N$', 1, 10, 1, 8, n0)],
  draw(g, at, v) {
    const end = at(6), N = Math.round(mix(5, v.n, end)), a = (n) => (n % 3 === 2 ? -1 : 1) * 1.5 * 0.78 ** n, perm = [7, 2, 11, 5, 1, 14, 3, 9, 4, 17, 6, 12, 8, 20, 10, 13, 16, 15, 19, 18, 22, 21, 24, 23], sh = at(3), K = 24, M = Math.max(...range(N, (i) => perm.indexOf(i + 1))) + 1, tail = 1.5 * 0.78 ** (N + 1) / 0.22, plus = at(1) * (1 - at(2));
    pic(g, [0, K + 1, -1.1, 1.9], () => { g.line([[0, 0], [K + 1, 0]], { c: 'soft', w: 1.5 }); range(K, (i) => i + 1).forEach((n) => { const x = mix(n, perm.indexOf(n) + 1, sh), y = a(n) * clamp(at(0) * K - n + 1), col = at(2) > 0.5 ? (n <= N ? 'green' : 'red') : y > 0 ? 'blue' : 'pink'; g.rect(x - 0.4, Math.min(0, y), 0.8, Math.abs(y), { c: col, w: 0, fill: 0.65 }); if (plus > 0) g.rect(x - 0.4, Math.max(0, y), 0.8, y < 0 ? 0.001 : Math.abs(y) * plus, { c: 'yellow', w: 0, fill: 0.45, o: plus }); }); g.line([[mix(N, M, sh) + 0.5, -1], [mix(N, M, sh) + 0.5, 1.8]], { c: 'yellow', w: 2, o: at(2) }); if (at(4) > 0) g.line([[M + 0.5, -0.9], [mix(M + 0.5, K + 0.9, at(4)), -0.9]], { c: 'red', w: 4, o: at(4) }); if (at(5) > 0) g.rect(M + 0.5, -0.02, (K + 0.4 - M) * at(5), 0.9, { c: 'yellow', w: 1.5, fill: 0.12, o: at(5) }); }, { h: 190 });
    row(g, 0, '0 \\le a_n + |a_n| \\le 2|a_n|', plus, 'yellow'); row(g, 0, `\\sum_{k > ${N}}|a_k| = ${n2(tail)} < \\varepsilon`, at(2), 'red', 14); row(g, 1, `\\text{the first } ${N} \\text{ have all come after } ${M} \\text{ steps}`, at(3), 'green'); row(g, 2, '|\\text{shuffled total} - s| < 2\\varepsilon \\text{ from there on}', at(5), 'yellow');
  } },
  '3.7': { title: 'Steering a series to any sum', beats: [
    { say: 'The alternating harmonic series converges, but its positive terms alone grow without a bound, and so do its negative ones.' },
    { say: 'If one of the two were finite, the whole would diverge. If both were, it would converge absolutely. So both supplies are endless.', move: 4 },
    { say: 'Pick a target. Add positive terms until you pass it, then negative ones until you are below. Repeat.', move: 6 },
    { say: 'No turn takes for ever, because each supply is endless. The overshoot is at most the last term used, and those tend to 0.' },
    { say: 'So the total tends to the target, and every term is used once. That is Riemann: such a series can be given any sum.' },
    { say: 'A pattern of $p$ positive, then $q$ negative terms: with $1 + \\frac12 + \\dots + \\frac1n \\approx \\log n + \\gamma$, a constant $\\gamma$, the $\\gamma$ cancel, and the sum is $\\log 2 + \\frac12\\log\\frac pq$.', move: 4 },
    { say: 'Set the target. How many positive terms come before the first negative one?' },
  ], controls: [slider('t', 'target', -0.8, 1.9, 0.05, 1.3)],
  draw(g, at, v) {
    const pat = at(5) * (1 - at(6)), end = at(6), t = end > 0 ? v.t : mix(1.5, 1.3, at(2)), K = 60, run = (target) => { const S = [[0, 0]]; let s = 0, p = 1, q = 2; for (let i = 1; i <= K; i++) { if (s <= target) { s += 1 / p; p += 2; } else { s -= 1 / q; q += 2; } S.push([i, s]); } return S; }, S = run(t), P = [[0, 0]]; { let s = 0, p = 1, q = 2; for (let i = 1; i <= K; i++) { if ((i - 1) % 3 < 2) { s += 1 / p; p += 2; } else { s -= 1 / q; q += 2; } P.push([i, s]); } }
    let u = 0, w = 0; const U = range(K + 1, (i) => [i, i ? (u += 1 / (2 * i - 1)) : 0]), W = range(K + 1, (i) => [i, i ? (w -= 1 / (2 * i)) : 0]), st = at(2);
    pic(g, [0, K + 1, -2.2, 2.6], () => { g.line([[0, 0], [K + 1, 0]], { c: 'soft', w: 1.2 }); const o = 1 - st; g.line(U.filter(([, y]) => y < 2.6), { c: 'green', w: 2.5, upto: at(0), o }); g.line(W, { c: 'red', w: 2.5, upto: at(0), o }); if (at(1) > 0 && o > 0) { g.arrow([K - 12, 1.7], [K - 2, 2.35], { c: 'green', upto: at(1), o }); g.arrow([K - 12, -1.45], [K - 2, -2.05], { c: 'red', upto: at(1), o }); } if (st > 0) { const X = pat > 0.5 ? P : S, T = pat > 0.5 ? Math.log(2) + 0.5 * Math.log(2) : t, oo = pat > 0 ? Math.abs(1 - 2 * pat) : 1; g.line([[0, T], [K + 1, T]], { c: 'yellow', w: 2, dash: true, o: st * oo }); for (let i = 0; i < K; i++) { const k = clamp((end > 0 ? 1 : st) * K - i); if (k > 0) g.line([X[i], [mix(X[i][0], X[i + 1][0], k), mix(X[i][1], X[i + 1][1], k)]], { c: X[i + 1][1] > X[i][1] ? 'green' : 'red', w: 2, o: oo }); } if (at(3) > 0 && pat < 0.5) g.dot(X.reduce((m, p, i) => (i > 1 && X[i][1] > T && X[i - 1][1] <= T && i < 25 ? p : m), X[5]), { c: 'yellow', r: 6, ring: true, o: at(3) * (1 - end) }); if (pat < 0.5 && end === 0) { for (const sg of [1, -1]) curve(g, (x) => clamp(T + (sg * 1.6) / x, -2.1, 2.5), 1.5, K, { c: 'blue', w: 1.5, upto: at(3), o: at(3) }); const i = Math.round(at(4) * K); g.dot(X[i], { c: 'ink', r: 6, o: at(4) }); } } }, { h: 190 });
    row(g, 0, '1 + \\tfrac13 + \\tfrac15 + \\dots = \\infty', at(0) * (1 - st), 'green'); row(g, 1, '-\\tfrac12 - \\tfrac14 - \\tfrac16 - \\dots = -\\infty', at(0) * (1 - st), 'red'); row(g, 0, `\\text{target } ${n2(t)}`, st * (1 - pat), 'yellow'); row(g, 1, '|\\text{total} - t| \\le \\text{last term used at a turn} \\to 0', at(3) * (1 - at(5)) * (1 - end)); row(g, 0, 'p = 2,\\ q = 1:\\ \\log 2 + \\tfrac12\\log 2 = 1.040', pat, 'yellow'); let f = 0; while (f < K && S[f + 1][1] > S[f][1]) f++; row(g, 1, `${f} \\text{ positive term${f === 1 ? '' : 's'} first},\\ \\text{ after 60 steps: } ${n3(S[K][1])}`, end);
  } },
  '3.8': { title: 'Squares, triangles, rows and columns', beats: [
    { say: 'All products $a_ib_j$ in a table. The first $n$ rows and columns form a square, and its total is $A_nB_n$, which tends to $AB$.' },
    { say: 'The Cauchy product adds along diagonals $i + j = n$, as when multiplying polynomials. Its partial sums are triangles.', move: 4 },
    { say: 'What is missing is the far corner. If $\\sum a_i$ converges absolutely, the corner is small: that is what Mertens proves.' },
    { say: 'If neither does, it can fail. For $a_n = b_n = \\frac{(-1)^n}{\\sqrt{n + 1}}$ each diagonal alone has size at least 1.', move: 4 },
    { say: 'Now any table of numbers. If none is negative, rows first or columns first give the same: the supremum of all finite sums.' },
    { say: 'With signs they may differ. Put 1 on the diagonal and $-1$ beside it: every row gives 0, but the first column gives 1.', move: 4 },
    { say: 'It is safe again if the absolute values have a finite total. Shrink the entries by $r$ per step along the diagonal and compare.' },
  ], controls: [slider('r', '$r$', 0.3, 1, 0.05, 0.7)],
  draw(g, at, v) {
    const arr = at(4), sg = at(5), end = at(6), n = 7, r = end > 0 ? v.r : 1, bad = at(3) * (1 - arr);
    g.panel([74, 14, 252, 182], [0, 11, n, 0], () => cells(g, n, 11, (i, j) => { const d = i + j; if (arr < 1) { const sq = i < 5 && j < 5, tri = d < 5; if (d > 12) return null; return { c: bad > 0.5 ? (d % 2 ? 'red' : 'green') : tri && at(1) > 0.5 ? 'yellow' : sq ? 'blue' : 'soft', fill: bad > 0.5 ? 0.55 : sq ? (tri || at(2) < 0.5 ? 0.6 : 0.6) : 0.12, o: (1 - arr) * (sq || tri ? clamp(at(0) * 9 - d) : 0.7 * at(0)), ...(sq && !tri && at(2) > 0 && bad <= 0.5 ? { c: 'red' } : {}) }; } if (sg < 0.02) return { c: 'blue', fill: 0.7 * 0.72 ** d + 0.05, o: arr }; const e = i === j ? 1 : j === i + 1 ? -1 : 0; return { c: e > 0 ? 'green' : e < 0 ? 'red' : 'soft', fill: e ? 0.15 + 0.6 * sg * r ** i : 0.06, o: arr }; }));
    if (arr > 0 && sg < 1) { hud(g); const y = 27 + 26 * 6 * during(at(4), 0, 0.5), x = 86 + 23 * 10 * during(at(4), 0.5, 1); g.rect(74, y - 13, 252, 26, { c: 'yellow', w: 2, fill: 0, o: arr * (1 - sg) }); g.rect(x - 12, 14, 23, 182, { c: 'green', w: 2, fill: 0, o: arr * (1 - sg) * during(at(4), 0.4, 0.6) }); }
    if (sg > 0) { hud(g); range(n).forEach((i) => { const s = end > 0 ? r ** i - r ** i * 1 : 0; g.text(String(n0(s)), [344, 27 + 26 * i], { c: 'yellow', size: 13, o: sg }); }); if (r > 0.999) range(6).forEach((j) => g.text(j ? '0' : '1', [86 + 23 * j, 208], { c: 'green', size: 13, o: sg })); }
    row(g, 0, 'A_nB_n \\to AB', at(0) * (1 - at(3)) * (1 - arr), 'blue'); row(g, 1, 'C_n = \\sum_{i + j \\le n}a_ib_j', at(1) * (1 - at(3)) * (1 - arr), 'yellow', 14); row(g, 2, '\\text{red corner} \\le M\\sum_{i > n/2}|a_i| + \\dots \\to 0', at(2) * (1 - at(3)) * (1 - arr), 'red', 14); row(g, 0, '|c_n| = \\sum_{k = 0}^n\\tfrac{1}{\\sqrt{(k + 1)(n - k + 1)}} \\ge \\tfrac{2(n + 1)}{n + 2} \\ge 1', bad, 'red', 14); row(g, 0, 'a_{ij} \\ge 0:\\ \\sum_i\\sum_j = \\sum_j\\sum_i', arr * (1 - sg), 'blue'); row(g, 0, '\\text{rows: } 0 + 0 + \\dots = 0', sg, 'yellow'); row(g, 1, r > 0.999 ? '\\text{columns: } 1 + 0 + 0 + \\dots = 1' : `\\text{columns: } 1 - (1 - r)(1 + r + r^2 + \\dots) = 0`, sg, 'green'); row(g, 2, r > 0.999 ? '\\sum|a_{ij}| = \\infty' : `\\sum|a_{ij}| = \\tfrac{2}{1 - r} = ${n2(2 / (1 - r))}`, end);
  } },
  '3.9': { title: 'Why e is irrational', beats: [
    { say: '$e = 1 + 1 + \\frac{1}{2!} + \\frac{1}{3!} + \\dots$ The bars shrink so fast that after a few there is hardly anything left.' },
    { say: 'How much is left after $\\frac{1}{n!}$? The next term, and then each at most $\\frac{1}{n + 1}$ of the last. Together less than $\\frac{1}{n\\cdot n!}$.' },
    { say: 'Suppose $e = \\frac pq$. Magnify the number line by $q!$. Then $q!\\,e$ falls on a whole number.', move: 4 },
    { say: 'The partial sum $s_q$ has denominators dividing $q!$. So $q!\\,s_q$ is a whole number as well.' },
    { say: 'But their distance is the magnified remainder: more than 0 and less than $\\frac1q$. Two whole numbers can not be that close.', move: 4 },
    { say: 'That is the whole idea: $e$ is approximated too well by fractions to be one of them.' },
    { say: 'Choose $q$. See where $q!\\,e$ falls between the whole numbers. It is never on one, but it creeps closer.' },
  ], controls: [slider('q', '$q$', 1, 9, 1, 3, n0)],
  draw(g, at, v) {
    const z = at(2), end = at(6), q = end > 0 ? Math.round(v.q) : 3, F = range(q, (i) => i + 1).reduce((a, b) => a * b, 1), rest = (() => { let s = 0, t = 1; for (let k = q + 1; k < q + 14; k++) { t /= k; s += t; } return s; })();
    if (z < 1) pic(g, [-0.5, 8, 0, 1.1], () => { const o = 1 - z; let f = 1; range(8).forEach((n) => { if (n) f *= n; const y = 1 / f; g.rect(n + 0.1, 0, 0.8, y * clamp(at(0) * 8 - n), { c: n > 3 && at(1) > 0.5 ? 'red' : 'blue', w: 0, fill: 0.6, o }); }); if (at(1) > 0) range(4).forEach((i) => g.rect(4.1 + i, 0, 0.8, (1 / 24) * 0.25 ** i, { c: 'yellow', w: 1.5, fill: 0, o: at(1) * o })); }, { h: 176 });
    if (z > 0) pic(g, [-0.35, 1.35, -1, 1], () => { g.line([[-0.35, 0], [1.35, 0]], { c: 'soft', w: 2, o: z }); for (const x of [0, 1]) g.line([[x, -0.35], [x, 0.35]], { c: 'ink', w: 2.5, o: z }); g.dot([0, 0], { c: 'blue', r: 7, o: at(3) }); const X = at(4) > 0 ? mix(1, rest, at(4)) : 1; g.dot([X, 0], { c: 'red', r: 7, o: z }); if (at(4) > 0) g.line([[0, 0.5], [rest, 0.5]], { c: 'red', w: 4, o: at(4) }); if (at(5) > 0) g.line([[1 / q, -0.2], [1 / q, 0.85]], { c: 'yellow', w: 2, dash: true, o: at(5) }); }, { h: 176 });
    if (z > 0) { const px = (x) => 14 + (372 * (x + 0.35)) / 1.7, W = Math.round(F * Math.E - rest); hud(g); g.tex(`${q}!\\,s_{${q}} = ${W}`, [px(0) + 4, 158], { c: 'blue', o: at(3), size: 14 }); g.tex(`${W + 1}`, [px(1), 158], { c: 'ink', o: at(3), size: 14 }); }
    row(g, 0, '\\tfrac{1}{(n + 1)!}\\left(1 + \\tfrac{1}{n + 1} + \\tfrac{1}{(n + 1)^2} + \\dots\\right) = \\tfrac{1}{n\\cdot n!}', at(1) * (1 - z), 'yellow'); row(g, 0, 'e = \\tfrac pq\\ \\Rightarrow\\ q!\\,e \\text{ is whole}', z * (1 - end), 'red'); row(g, 1, 'q!\\,s_q \\text{ is whole}', at(3) * (1 - end), 'blue'); row(g, 2, '0 < q!(e - s_q) < \\tfrac1q \\le 1', at(4), 'yellow'); row(g, 0, `${q}!\\,(e - s_{${q}}) = ${rest.toFixed(4)}`, end, 'red'); row(g, 1, `\\tfrac1q = ${n3(1 / q)}`, end, 'yellow');
  } },
  '3.10': { title: 'Add it the other way round', beats: [
    { say: 'The numbers $\\frac{1}{n^k}$ for $n \\ge 2$ and $k \\ge 2$, in a table. Row $n$, column $k$.' },
    { say: 'Column by column: the columns are $\\frac14 + \\frac19 + \\dots$, then $\\frac18 + \\frac{1}{27} + \\dots$ Hard sums, one by one.', move: 4 },
    { say: 'All entries are positive, so the order is free. Add each row first: it is geometric.', move: 4 },
    { say: 'Row $n$ gives $\\frac{1}{n^2}\\cdot\\frac{1}{1 - 1/n} = \\frac{1}{n(n - 1)}$.' },
    { say: 'And these telescope: $\\frac{1}{n - 1} - \\frac1n$. The total is 1, although not one column sum was needed.' },
    { say: 'Start the rows at $m + 1$. What does the total become?' },
  ], controls: [slider('m', '$m$', 1, 8, 1, 4, n0)],
  draw(g, at, v) {
    const end = at(5), m = Math.round(mix(1, v.m, end)), R = 7, K = 9, col = at(1) * (1 - at(2)), rw = at(2), k0 = Math.floor(col * 0.999 * K), i0 = rw;
    g.panel([58, 16, 234, 172], [0, K, R, 0], () => cells(g, R, K, (i, j) => { const n = i + m + 1, x = n ** -(j + 2); return { c: col > 0 && j === k0 ? 'yellow' : 'blue', fill: Math.min(0.9, 0.05 + 1.7 * Math.sqrt(x)), o: at(0) * (rw > 0 ? 1 - 0.85 * during(rw, i / 9, (i + 2) / 9) : 1) }; }));
    hud(g); range(R).forEach((i) => { const y = 16 + (172 / R) * (i + 0.5), n = i + m + 1, p = during(rw, i / 9, (i + 2) / 9); g.text(String(n), [44, y], { c: 'soft', size: 12, o: at(0) }); g.rect(58 + 234 * at(4) * (1 - m / (n - 1)), y - 9, 234 * mix(Math.min(1, (2 * m) / (n * (n - 1))), m / (n * (n - 1)), at(4)) * p + 0.01, 18, { c: 'green', w: 0, fill: 0.7, o: p }); g.text(n3(1 / (n * (n - 1))), [340, y], { c: 'green', size: 13, o: at(3) * p }); }); g.text('n', [44, 204], { c: 'soft', size: 12, o: at(0) });
    row(g, 0, '\\sum_{k \\ge 2}n^{-k} = \\tfrac{1}{n(n - 1)}', at(3), 'green', 14); row(g, 1, '= \\tfrac{1}{n - 1} - \\tfrac1n', at(4), 'yellow'); row(g, 2, m === 1 ? '\\text{total } 1' : `\\text{total } \\tfrac{1}{${m}} = ${n3(1 / m)}`, at(4), 'yellow');
  } },
  '3.11': { title: 'No slowest divergent series', beats: [
    { say: 'Terms $a_n > 0$ whose sum is infinite. Lay them end to end: the marks $s_1, s_2, \\dots$ run off to the right.' },
    { say: 'Divide each piece by its own right end: $\\frac{a_n}{s_n}$. These terms are smaller. Is the sum still infinite?' },
    { say: 'Fix $m$. The pieces from $s_m$ to $s_n$, divided by $s_n$, give at least $1 - \\frac{s_m}{s_n}$, which nears 1. So beyond every $m$ lies a block above $\\frac12$.', move: 5 },
    { say: 'So a divergent series can always be made smaller and still diverge. But dividing by $s_n^2$ is too much.' },
    { say: 'The box of width $a_n$ and height $\\frac{1}{s_n^2}$ lies under the curve $\\frac{1}{x^2}$. Each is at most $\\frac{1}{s_{n - 1}} - \\frac{1}{s_n}$, and that telescopes.', move: 4 },
    { say: 'Another block argument: decreasing terms with a finite sum. The last half of the first $n$ bars holds a box of $\\frac n2$ by $a_n$. So $na_n \\to 0$.', move: 4 },
    { say: 'Choose $n$. Twice the area of the last block is always more than $na_n$.' },
  ], controls: [slider('n', '$n$', 2, 40, 2, 20, n0)],
  draw(g, at, v) {
    const cv = at(3), dec = at(5), end = at(6), s = [0]; range(60).forEach((i) => s.push(s[i] + 0.6 + 0.35 * Math.sin(2.1 * i)));
    if (cv < 1) { const n = Math.round(mix(6, 50, at(2))), X = mix(6, s[50] * 1.05, at(2)); pic(g, [-0.02 * X, X, -1, 1], () => { const o = 1 - cv; g.line([[0, 0], [X, 0]], { c: 'soft', w: 1.5, o }); s.forEach((x, i) => { if (x <= X && i) { g.line([[s[i - 1], 0], [x, 0]], { c: i % 2 ? 'blue' : 'green', w: 6, o: o * clamp(at(0) * 60 - i) }); g.line([[s[i - 1], -0.5], [s[i - 1] + (x - s[i - 1]) / Math.max(1, x), -0.5]], { c: 'yellow', w: 6, o: o * at(1) }); } }); if (at(2) > 0) { g.line([[s[4], 0.6], [s[n], 0.6]], { c: 'red', w: 4, o: o * at(2) }); g.line([[s[4], -0.2], [s[4], 0.7]], { c: 'red', w: 2, o: o * at(2) }); } }, { h: 176 }); row(g, 1, `1 - \\tfrac{s_m}{s_n} = ${n2(1 - s[4] / s[n])}`, at(2) * (1 - cv), 'red'); }
    if (cv > 0 && dec < 1) pic(g, [0, 12, 0, 1.3], () => { const o = cv * (1 - dec); curve(g, (x) => 1 / x / x, 0.88, 12, { c: 'yellow', o }); s.forEach((x, i) => { if (i > 1 && x <= 12) g.rect(s[i - 1], 0, x - s[i - 1], 1 / x / x, { c: i % 2 ? 'blue' : 'green', w: 1.2, fill: 0.15 + 0.5 * at(4), o }); }); }, { h: 176 });
    if (dec > 0) { const n = end > 0 ? 2 * Math.round(v.n / 2) : 20, f = (k) => 1 / k ** 1.4; pic(g, [0, 41, 0, end > 0 ? Math.max(0.12, f(n / 2 + 1) * 1.6) : 0.12], () => { bars(g, (k) => Math.min(f(k), Math.max(0.12, f(n / 2 + 1) * 1.6)), 40, 1, { c: 'blue', o: dec, each: (k) => ({ c: k > n / 2 && k <= n ? 'green' : 'blue' }) }); g.rect(n / 2 + 0.5, 0, n / 2, f(n) * dec, { c: 'red', w: 2.5, fill: 0.2, o: dec }); }, { h: 176 }); const B = add(n, f, n / 2 + 1); row(g, 0, `\\tfrac n2\\,a_n \\le a_{n/2 + 1} + \\dots + a_n`, dec, 'green'); row(g, 1, `n = ${n}:\\ na_n = ${n3(n * f(n))},\\ \\text{ twice the block } ${n3(2 * B)}`, end); }
    row(g, 0, '\\sum_{k = m + 1}^n\\tfrac{a_k}{s_k} \\ge \\tfrac{s_n - s_m}{s_n}', at(2) * (1 - cv), 'yellow', 14); row(g, 0, '\\tfrac{a_n}{s_n^2} \\le \\tfrac{a_n}{s_{n - 1}s_n} = \\tfrac{1}{s_{n - 1}} - \\tfrac{1}{s_n}', at(4) * (1 - dec), 'yellow');
  } },
};
void math;
