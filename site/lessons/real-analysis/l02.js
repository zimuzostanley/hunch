// Chapter 2: sequences.
import { PI, band, clamp, dots, during, hud, m2, math, mix, n0, n1, n2, n3, pic, range, row, rowC, seg, slider, word } from './lib.js';

/** A curve through sample points. */
const curve = (g, f, a, b, o = {}, n = 80) => g.line(range(n + 1, (i) => [mix(a, b, i / n), f(mix(a, b, i / n))]), { w: 2.5, ...o });
/** The path of x -> f(x): up to the curve, across to the diagonal. go counts steps. */
const cobweb = (g, f, x, steps, go, o = {}) => { const p = [[x, x]]; for (let i = 0; i < steps && Math.abs(x) < 1e3; i++) { const y = f(x); p.push([x, y], [y, y]); x = y; } g.line(p, { w: 1.8, upto: go, ...o }); return x; };
const wobble = (n) => 1 + (n % 2 ? 0.3 : 1.7) / n * (n % 4 < 2 ? 1 : -1) * 1.2;

export default {
  '2': { title: 'What it takes to have a limit', beats: [
    { say: 'Terms of a sequence, one dot for each $n$. They tend to 1, yet some steps lead away from 1. Coming closer each time is not what counts.' },
    { say: 'Someone names a tolerance $\\varepsilon$, and draws the band from $1 - \\varepsilon$ to $1 + \\varepsilon$.' },
    { say: 'You answer with an index $M$. From $M$ on, every term must be inside. Earlier ones may do what they like.' },
    { say: 'They narrow the band. You answer again, further right. You may be generous: any larger $M$ is also fine.', move: 5 },
    { say: 'The order matters: first $\\varepsilon$, then $M$. A single $M$ good for every $\\varepsilon$ would force the terms to be exactly 1 from there on.', move: 4 },
    { say: 'No limit means that some band is left again and again. $1 + (-1)^n$ leaves this one for ever, although it visits 0 for ever.', move: 4 },
    { say: 'Choose $\\varepsilon$ and find the last dot outside the band. The next index is the smallest $M$.' },
  ], controls: [slider('e', '$\\varepsilon$', 0.04, 0.9, 0.01, 0.2)],
  draw(g, at, v) {
    const end = at(6), one = at(4) * (1 - at(5)), osc = at(5) * (1 - end), e = end > 0 ? mix(0.5, v.e, end) : mix(0.6, 0.15, at(3)) + 0.35 * osc, f = (n) => mix(mix(wobble(n), 1, n >= 14 ? one : 0), 1 + (-1) ** n, osc);
    let M = 1; for (let n = 1; n <= 60; n++) if (Math.abs(wobble(n) - 1) >= e) M = n + 1; const c = end > 0 || one > 0 || osc === 0;
    pic(g, [0, 31, -1.3, 3.2], () => {
      g.line([[0, 1], [31, 1]], { c: 'soft', w: 1.5 }); band(g, 1, e, 0, 31, { o: at(1) }); const m = one > 0 ? 14 : M; if (c && at(2) > 0 && m <= 31) g.line([[m - 0.5, -1.2], [m - 0.5, 3.1]], { c: 'green', w: 2, o: at(2) * (1 - osc) });
      dots(g, f, 30, at(0), { each: (n, y) => ({ c: at(1) > 0.5 && Math.abs(y - 1) >= e ? 'red' : 'blue' }) });
    }, { h: 190 });
    row(g, 0, `\\varepsilon = ${n2(e)}`, at(1), 'yellow'); if (osc < 0.5) row(g, 1, one > 0.5 ? `M = 14 \\text{ for every } \\varepsilon:\\ \\text{the tail is constant}` : `|x_n - 1| < ${n2(e)} \\text{ for all } n \\ge ${M}`, at(2), 'green'); else row(g, 1, '\\text{for every } M \\text{ some } n \\ge M \\text{ is outside}', osc, 'red');
    row(g, 2, '\\forall\\varepsilon > 0\\ \\exists M\\ \\forall n \\ge M:\\ |x_n - 1| < \\varepsilon', at(3) * (1 - osc)); row(g, 2, '\\exists\\varepsilon > 0\\ \\forall M\\ \\exists n \\ge M:\\ |x_n - 1| \\ge \\varepsilon', osc);
  } },
  '2.1': { title: 'One limit, and a bounded sequence', beats: [
    { say: 'Could a sequence have two limits, $s$ and $t$? Mark them both, a distance $d$ apart.' },
    { say: 'Choose $\\varepsilon = \\frac d2$. The two bands do not overlap.' },
    { say: 'From some $N_1$ on all terms are in the first band, and from some $N_2$ on in the second. Beyond both, a term would have to be in two places.' },
    { say: 'In symbols: $d \\le |s - x_n| + |x_n - t| < \\varepsilon + \\varepsilon = d$. So $d < d$, and there is only one limit.' },
    { say: 'Now one limit, and one band with $\\varepsilon = 1$. All but finitely many terms are inside, so they are bounded.', move: 4 },
    { say: 'The few before $N$ have a largest and a smallest. Stretch the band to take them in: the whole sequence is bounded.' },
    { say: 'The same trick handles small times bounded: if $|y_n| \\le B$, ask for $|x_n| < \\frac{\\varepsilon}{B}$. Choose $B$, and watch $N$ move.' },
  ], controls: [slider('B', '$B$', 1, 6, 0.5, 2, (x) => x.toFixed(1))],
  draw(g, at, v) {
    const end = at(6), s = 2.4, t = 0.8, one = at(4), e = one > 0 ? mix(0.8, 1, one) : 0.8, L = mix(s, 1.6, one), x = (n) => L + ([2.6, -3, 1.9, 1.2, -1.5][n - 1] ?? (4.5 * Math.cos(2.4 * n)) / n) * (n > 5 ? 0.6 : 1), top = Math.max(...range(5, (i) => x(i + 1))), low = Math.min(...range(5, (i) => x(i + 1)));
    if (end < 1) pic(g, [0, 31, -2, 5], () => {
      const o = 1 - end; g.line([[0, L], [31, L]], { c: 'blue', w: 1.5, o: o * at(0) }); g.line([[0, t], [31, t]], { c: 'green', w: 1.5, o: o * at(0) * (1 - one) }); band(g, L, e, 0, 31, { c: 'blue', o: at(1) * o }); band(g, t, e, 0, 31, { c: 'green', o: at(1) * (1 - one) * o });
      if (at(2) > 0 && one < 1) { dots(g, (n) => mix(x(n), L + 0.35 * Math.sin(n), clamp(n / 9)), 30, at(2), { c: 'blue', o: 1 - one }); g.line([[12, -1.8], [12, 4.8]], { c: 'yellow', w: 2, o: at(2) * (1 - one) }); g.dot([20, t + 0.2], { c: 'red', r: 5, ring: true, o: at(2) * (1 - one) }); }
      dots(g, x, 30, one, { o, each: (n) => ({ c: n < 6 ? 'red' : 'blue' }) }); if (at(5) > 0) for (const [a, b] of [[L + e, Math.max(top, L + e)], [L - e, low]]) g.line([[0, mix(a, b, at(5))], [31, mix(a, b, at(5))]], { c: 'yellow', w: 2, o: at(5) * o });
    }, { h: 180 });
    if (end > 0) { const B = v.B, ee = 0.5, z = (n) => (2.2 * (n % 3 ? 1 : -0.7)) / n, y = (n) => B * Math.sin(1.7 * n); let N = 1; for (let n = 1; n < 200; n++) if (Math.abs(z(n)) >= ee / B) N = n + 1; pic(g, [0, 41, -2.2, 2.2], () => { band(g, 0, ee, 0, 41, { o: end }); dots(g, (n) => z(n) * y(n), 40, end, { c: 'green' }); dots(g, z, 40, end, { c: 'blue', r: 2.5 }); if (N < 41) g.line([[N - 0.5, -2.1], [N - 0.5, 2.1]], { c: 'red', w: 2, o: end }); }, { h: 180 }); row(g, 0, `|x_n| < \\tfrac{\\varepsilon}{B} \\text{ from } n = ${N} \\text{ on}`, end, 'blue'); row(g, 1, `|x_ny_n| < B\\cdot\\tfrac{\\varepsilon}{B} = \\varepsilon \\text{ from there on}`, end, 'green'); }
    if (one < 1 && at(0) > 0) { const py = (y) => 12 + (180 * (5 - y)) / 7; math(g, 's', 24, py(s) - 10, { c: 'blue', o: at(0) * (1 - one) }); math(g, 't', 24, py(t) + 10, { c: 'green', o: at(0) * (1 - one) }); }
    row(g, 0, '\\varepsilon = \\tfrac12|s - t|', at(1) * (1 - one), 'yellow'); row(g, 1, '|s - t| \\le |s - x_n| + |x_n - t| < 2\\varepsilon = |s - t|', at(3) * (1 - one)); row(g, 0, 'n \\ge N:\\ |x_n| < |L| + 1', one * (1 - end), 'blue'); row(g, 1, 'n < N:\\ \\text{finitely many, so a maximum } m', at(5) * (1 - end), 'red'); row(g, 2, '|x_n| \\le \\max(m, |L| + 1) \\text{ for all } n', at(5) * (1 - end), 'yellow');
  } },
  '2.2': { title: 'Why the limit of a product is the product', beats: [
    { say: 'A rectangle with sides $s$ and $t$: its area is the product of the two limits.' },
    { say: 'The terms $x_n$ and $y_n$ are a little off. The rectangle they make differs by thin strips.' },
    { say: 'One strip is $(x_n - s)$ wide and $y_n$ tall, the other is $s$ long and $(y_n - t)$ thick. That is all of $x_ny_n - st$.' },
    { say: 'Each strip is thin times bounded. To get below $\\varepsilon$, ask each for $\\frac{\\varepsilon}{2}$, so $|x_n - s| < \\frac{\\varepsilon}{2B}$ with $|y_n| \\le B$.', move: 4 },
    { say: 'For a quotient, first keep $y_n$ away from 0: from some point on $|y_n| > \\frac{|t|}{2}$. Without that, $\\frac{1}{y_n}$ may be anything.', move: 4 },
    { say: 'Then $\\left|\\frac{1}{y_n} - \\frac1t\\right| = \\frac{|y_n - t|}{|y_n||t|} \\le \\frac{2}{t^2}|y_n - t|$: again small times bounded.' },
    { say: 'Move the errors $u$ and $w$. When do the two strips cancel, although neither term is at its limit?' },
  ], controls: [slider('u', '$u = x_n - s$', -0.8, 0.8, 0.05, 0.5), slider('w', '$w = y_n - t$', -0.6, 0.6, 0.05, 0.3)],
  draw(g, at, v) {
    const end = at(6), q = at(4) * (1 - end), s = 3, t = 1.6, k = end > 0 ? 1 : at(1) * mix(1, 0.25, at(3)), u = end > 0 ? mix(0.2, v.u, end) : 0.8 * k, w = end > 0 ? mix(0.1, v.w, end) : 0.5 * k, x = s + u, y = t + w;
    if (q < 1) pic(g, [-0.4, 5.6, -0.4, 2.7], () => { const o = 1 - q; g.rect(0, 0, s, t, { c: 'blue', fill: 0.3, o: o * at(0) }); if (at(2) > 0) { g.rect(Math.min(s, x), 0, Math.abs(u), y, { c: u >= 0 ? 'green' : 'red', fill: 0.45, w: 0, o: o * at(2) }); g.rect(0, Math.min(t, y), s, Math.abs(w), { c: w >= 0 ? 'yellow' : 'red', fill: 0.45, w: 0, o: o * at(2) }); } g.rect(0, 0, x, y, { c: 'ink', fill: 0, w: 2, o: o * at(1) }); }, { h: 176 });
    if (q > 0) pic(g, [-0.4, 3, -0.4, 6], () => { g.line([[-0.4, 0], [3, 0]], { c: 'soft', w: 1.5, o: q }); g.line([[0, -0.4], [0, 6]], { c: 'soft', w: 1.5, o: q }); curve(g, (z) => 1 / z, 0.17, 3, { c: 'blue', o: q }); g.rect(0, 0, 0.5, 6, { c: 'red', w: 0, fill: 0.25, o: q }); const z = 1 + 0.45 * mix(-1, 0.25, at(5)); g.line([[1, 0], [1, 1]], { c: 'soft', dash: true, w: 1.5, o: q }); g.dot([1, 1], { c: 'yellow', r: 5, o: q }); g.line([[z, 0], [z, 1 / z]], { c: 'green', w: 2, o: q }); g.dot([z, 1 / z], { c: 'green', r: 5, o: q }); }, { h: 176 });
    if (q > 0.5) { const px = (z) => 14 + (372 * (z + 0.4)) / 3.4; hud(g); g.tex('\\tfrac{|t|}{2}', [px(0.5), 202], { c: 'red', size: 14, o: q }); g.tex('t', [px(1), 194], { c: 'yellow', size: 14, o: q }); word(g, 'graph of 1/y', 380, 24, { align: 'right', c: 'blue', o: q }); }
    if (q < 0.5) { const px = (z) => 14 + (372 * (z + 0.4)) / 6, py = (z) => 12 + (176 * (2.7 - z)) / 3.1; math(g, 'st', px(1.5), py(0.8), { c: 'blue', o: at(0) * (1 - 2 * q) }); }
    row(g, 0, 'x_ny_n - st = (x_n - s)y_n + s(y_n - t)', at(2) * (1 - q) * (1 - end)); row(g, 1, '|x_ny_n - st| \\le B|x_n - s| + |s||y_n - t| < \\tfrac{\\varepsilon}{2} + \\tfrac{\\varepsilon}{2}', at(3) * (1 - q) * (1 - end), 'yellow');
    row(g, 0.6, '|y_n - t| < \\tfrac{|t|}{2}\\ \\Rightarrow\\ |y_n| > \\tfrac{|t|}{2}', q, 'red'); row(g, 1.8, '\\left|\\tfrac{1}{y_n} - \\tfrac1t\\right| \\le \\tfrac{2}{t^2}|y_n - t|', at(5) * (1 - end), 'green');
    row(g, 0, `uy_n = ${m2(u * y)},\\quad sw = ${m2(s * w)}`.replaceAll('−', '-'), end); row(g, 1, `x_ny_n - st = ${m2(u * y + s * w)}`.replaceAll('−', '-'), end, 'yellow');
  } },
  '2.3': { title: 'What order survives a limit', beats: [
    { say: 'Two sequences, with every blue term below the green one. What can be said about the limits?' },
    { say: 'Could the blue limit $s$ be above the green limit $t$? Then bands around them of half the distance would not overlap.', move: 4 },
    { say: 'From some point on blue is in the upper band and green in the lower, so blue is above green. That contradicts the order. So $s \\le t$.' },
    { say: 'But $s = t$ can happen, though every term is strictly below: $-\\frac1n < \\frac1n$, and both tend to 0.', move: 4 },
    { say: 'That is useful. Put a third sequence between the two. The band which holds both outer ones holds the middle one too.' },
    { say: 'So it is squeezed to the same limit, and nobody had to know beforehand that it has one.' },
    { say: 'Make the two outer limits differ by $d$. How much freedom does the middle sequence get?' },
  ], controls: [slider('d', '$d$', 0, 1.6, 0.1, 0.8, (x) => x.toFixed(1))],
  draw(g, at, v) {
    const end = at(6), bad = at(1) * (1 - at(3)), sq = at(3), d = v.d * end, s = mix(mix(-0.5, 0.7, bad), -d / 2, sq), t = mix(mix(0.6, -0.7, bad), d / 2, sq), a = (n) => s - 1.5 / n * mix(1, 0.9, sq), b = (n) => t + 1.5 / n * mix(1, 0.9, sq), e = bad > 0 ? 0.7 : 0.3;
    pic(g, [0, 31, -2.4, 2.4], () => {
      g.line([[0, s], [31, s]], { c: 'blue', w: 1.2, o: at(0) * 0.7 }); g.line([[0, t], [31, t]], { c: 'green', w: 1.2, o: at(0) * 0.7 }); band(g, s, e, 0, 31, { c: 'blue', o: bad }); band(g, t, e, 0, 31, { c: 'green', o: bad }); band(g, 0, e, 0, 31, { o: at(4) * (1 - end) });
      dots(g, a, 30, at(0), { c: 'blue', r: 3.5 }); dots(g, b, 30, at(0), { c: 'green', r: 3.5 }); dots(g, (n) => mix(a(n), b(n), 0.5 + 0.5 * Math.cos(2.1 * n)), 30, at(4), { c: 'yellow', r: 4 });
    }, { h: 184 });
    row(g, 0, 's > t:\\ \\varepsilon = \\tfrac{s - t}{2}', bad, 'red'); row(g, 1, 'x_n > s - \\varepsilon = t + \\varepsilon > y_n', at(2) * (1 - sq), 'red'); row(g, 2, 'x_n \\le y_n \\text{ for all } n\\ \\Rightarrow\\ s \\le t', at(2) * (1 - end)); row(g, 0, '-\\tfrac1n < \\tfrac1n,\\quad \\text{limits equal}', sq * (1 - end)); row(g, 1, 's - \\varepsilon < x_n \\le z_n \\le y_n < s + \\varepsilon', at(5) * (1 - end), 'yellow'); row(g, 0, d < 0.05 ? 'z_n \\to 0' : `z_n \\text{ may wander in } [${n2(-d / 2)}, ${n2(d / 2)}]`, end, 'yellow');
  } },
  '2.4': { title: 'Climbing under a ceiling', beats: [
    { say: 'A sequence that never goes down, and never passes a ceiling. Must it settle?' },
    { say: 'Let $s$ be the least upper bound of the terms. Completeness provides it.' },
    { say: 'Since $s - \\varepsilon$ is not an upper bound, some term is above it. The later ones are at least as high, and none passes $s$. So $s$ is the limit.' },
    { say: 'Now a recursion, $x_{n + 1} = \\sqrt{2 + x_n}$ from $x_1 = -1$. Go up to the curve, across to the diagonal, and repeat.', move: 5 },
    { say: 'Below 2 the curve is above the diagonal: the terms increase and stay below 2. So a limit exists, and $s = \\sqrt{2 + s}$ makes it 2.', move: 4 },
    { say: 'Order matters. For $x_{n + 1} = x_n^2 + 0.16$ the equation $s = s^2 + 0.16$ has two solutions, and some starts reach neither.', move: 4 },
    { say: 'Move the start. Where does the walk lead to 0.2, and where does it run away?' },
  ], controls: [slider('x', 'start', -1, 1, 0.02, 0.6)],
  draw(g, at, v) {
    const web = at(3), two = at(5), end = at(6), f = (x) => mix(Math.sqrt(Math.max(0, 2 + x)), x * x + 0.16, two), a = (n) => 2 - 3 / (n + 0.8);
    if (web < 1) pic(g, [0, 31, -0.2, 2.6], () => { const o = 1 - web; g.line([[0, 2], [31, 2]], { c: 'green', w: 2, o: at(1) * o }); dots(g, a, 30, at(0), { o }); if (at(2) > 0) { band(g, 1.86, 0.14, 0, 31, { o: at(2) * o }); g.dot([21, a(21)], { c: 'red', r: 6, o: at(2) * o }); } }, { h: 184 });
    if (web > 0) { const lo = mix(-1.3, -1.15, two), hi = mix(2.6, 1.25, two); pic(g, [lo, hi, mix(-1.3, -0.3, two), hi], () => { g.line([[lo, lo], [hi, hi]], { c: 'soft', w: 2, o: web }); curve(g, f, lo, hi, { c: 'blue', o: web }); const x = cobweb(g, f, two > 0 ? mix(-1, mix(0.7, v.x, end), two) : -1, two > 0 ? 40 : 8, two > 0 && end === 0 ? two : web, { c: 'yellow', o: web }); void x; for (const p of [0.2, 0.8]) g.dot([p, p], { c: p < 0.5 ? 'green' : 'red', r: 6, o: two }); g.dot([2, 2], { c: 'green', r: 6, o: at(4) * (1 - two) }); }, { h: 184 }); }
    const S = mix(0.7, v.x, end), far = Math.abs(S) > 0.8 + 1e-9, edge = Math.abs(Math.abs(S) - 0.8) < 1e-9;
    row(g, 0, 's = \\sup x_n', at(1) * (1 - web), 'green'); row(g, 1, 's - \\varepsilon < x_N \\le x_n \\le s \\text{ for all } n \\ge N', at(2) * (1 - web), 'yellow'); row(g, 0, 'x_{n + 1} = \\sqrt{2 + x_n},\\quad x_1 = -1', web * (1 - two), 'blue'); row(g, 1, 'x_n < 2\\ \\Rightarrow\\ x_n < x_{n + 1} < 2', at(4) * (1 - two)); row(g, 2, '\\text{limit exists, so } s^2 = 2 + s,\\ s = 2', at(4) * (1 - two), 'green');
    row(g, 0, 'x_{n + 1} = x_n^2 + 0.16', two, 'blue'); row(g, 1, `x_1 = ${n2(S)}:\\ ${far ? 'x_n \\to \\infty' : edge ? 'x_n = 0.8 \\text{ from } n = 2 \\text{ on}' : 'x_n \\to 0.2'}`, Math.max(end, two * 0.999), far ? 'red' : 'green'); row(g, 2, 's = s^2 + 0.16:\\ s = 0.2 \\text{ or } 0.8', two);
  } },
  '2.5': { title: 'Two sequences that trap e', beats: [
    { say: 'Interest of 100 percent, paid in $n$ parts: $x_n = (1 + \\frac1n)^n$. The base falls to 1, the exponent grows. Which wins?' },
    { say: 'Compare neighbours. $\\frac{x_{n + 1}}{x_n}$ is $1 + \\frac1n$ times $\\left(1 - \\frac{1}{(n + 1)^2}\\right)^{n + 1}$.' },
    { say: "Bernoulli's inequality: $(1 + h)^m > 1 + mh$ for $m \\ge 2$, $h > -1$, $h \\ne 0$. So the second factor is more than $1 - \\frac{1}{n + 1}$, and the product is more than 1." },
    { say: 'So $x_n$ climbs. In the same way $y_n = (1 + \\frac1n)^{n + 1}$ falls.' },
    { say: 'Each $y_n$ is above each $x_n$, and their gap is $\\frac{x_n}{n}$, which tends to 0. Both have limits, and it is one limit.' },
    { say: 'That number is $e$, about 2.718. We did not find it with an equation. Completeness made it exist, and the trap measures it.', move: 4 },
    { say: 'Choose $n$. How large must it be before the trap is narrower than 0.05?' },
  ], controls: [slider('n', '$n$', 1, 80, 1, 10, n0)],
  draw(g, at, v) {
    const end = at(6), zoom = at(5), x = (n) => (1 + 1 / n) ** n, y = (n) => (1 + 1 / n) ** (n + 1), n = Math.round(v.n), lo = mix(1.8, 2.5, zoom), hi = mix(4.2, 3, zoom), W = mix(21, 81, zoom), k = Math.round(mix(20, 80, zoom));
    pic(g, [0, W, lo, hi], () => { const inn = (z) => (z > lo && z < hi ? 1 : 0); g.line([[0, Math.E], [W, Math.E]], { c: 'yellow', w: 1.5, dash: true, o: at(5) }); range(k, (i) => i + 1).forEach((j) => { const p = j > 20 ? at(5) : clamp(at(0) * 20 - j + 1), q = j > 20 ? at(5) : clamp(at(3) * 20 - j + 1); g.dot([j, x(j)], { c: 'blue', r: 3.5, o: p * inn(x(j)) }); g.dot([j, y(j)], { c: 'green', r: 3.5, o: q * inn(y(j)) }); if (at(4) > 0) g.line([[j, Math.max(lo, x(j))], [j, Math.min(hi, y(j))]], { c: 'soft', w: 1, o: at(4) * 0.7 }); }); if (at(1) > 0 && zoom < 1) g.line([[1, x(1)], [2, x(2)], [3, x(3)], [4, x(4)]], { c: 'yellow', w: 2, upto: at(1), o: 1 - zoom }); if (end > 0) g.line([[n, Math.max(lo, x(n))], [n, Math.min(hi, y(n))]], { c: 'red', w: 4, o: end }); }, { h: 176 });
    row(g, 0, '\\tfrac{x_{n + 1}}{x_n} = \\left(1 + \\tfrac1n\\right)\\left(1 - \\tfrac{1}{(n + 1)^2}\\right)^{n + 1}', at(1) * (1 - at(5))); row(g, 1.2, '\\ > \\left(1 + \\tfrac1n\\right)\\left(1 - \\tfrac{1}{n + 1}\\right) = 1', at(2) * (1 - at(5)), 'yellow'); row(g, 2.2, 'y_n - x_n = \\tfrac{x_n}{n} \\to 0', at(4) * (1 - end), 'green'); row(g, 0, 'x_n < e < y_n \\text{ for every } n', at(5)); row(g, 1, `n = ${n}:\\ ${n3(x(n))} < e < ${n3(y(n))}`, end, 'yellow'); row(g, 2, `\\text{gap } ${n3(y(n) - x(n))}`, end, 'red');
  } },
  '2.6': { title: 'Peaks', beats: [
    { say: 'A bounded or wild sequence, no order at all. Yet inside every sequence there is one that only climbs or only falls.' },
    { say: 'Look back from far on the right. An index is a peak if its term is at least as large as everything after it.', move: 5 },
    { say: 'If there are infinitely many peaks, take them in turn. Each is at least as high as the next: a decreasing subsequence.' },
    { say: 'If the peaks stop, start after the last one. This term is no peak, so something later is higher. That one is no peak either.', move: 5 },
    { say: 'Go on for ever: an increasing subsequence. One of the two cases always happens.' },
    { say: 'A bounded sequence then has a monotone bounded subsequence, which converges. That is the Bolzano-Weierstrass theorem.' },
    { say: 'Tilt the sequence. Going down, peaks are many. Going up, they vanish from the picture.' },
  ], controls: [slider('t', 'tilt', -1, 1, 0.05, -0.4)],
  draw(g, at, v) {
    const up = at(3), end = at(6), tilt = end > 0 ? mix(1, v.t, end) : mix(-0.35, 1, up), N = 30, x = (n) => 1.1 * Math.sin(n * n * 0.7 + n) + tilt * (n / 15 - 1) * 1.8, val = range(N, (i) => x(i + 1)), peak = val.map((a, i) => val.slice(i + 1).every((b) => a >= b)), sun = at(1);
    const chain = []; if (tilt > 0.2) { let i = 0; chain.push(0); for (;;) { const j = val.findIndex((b, k) => k > i && b > val[i]); if (j < 0) break; chain.push(j); i = j; } }
    pic(g, [0, 31, -3.2, 3.2], () => { const o2 = Math.max(at(2) * (1 - up), end); val.forEach((a, i) => { const seen = peak[i] && (N - i) / N <= sun * 1.03; if (seen) g.line([[i + 1, a], [31, a]], { c: 'yellow', w: 1, dash: true, o: sun * 0.6 * (1 - up + end * up) }); g.dot([i + 1, a], { c: seen && (up < 0.5 || end > 0) ? 'yellow' : 'blue', r: seen && (up < 0.5 || end > 0) ? 6 : 4, o: clamp(at(0) * N - i) }); }); if (o2 > 0) g.line(val.map((a, i) => [i + 1, a]).filter((_, i) => peak[i]), { c: 'yellow', w: 2, upto: o2 }); if (up > 0 && end < 1) { g.line(chain.map((i) => [i + 1, val[i]]), { c: 'green', w: 2.5, upto: up * 0.6 + at(4) * 0.4, o: 1 - end }); const y = mix(3.1, val[chain.at(-1) ?? 0] + 0.05, at(5)); g.line([[0, y], [31, y]], { c: 'red', w: 2, dash: true, o: at(5) * (1 - end) }); } }, { h: 190 });
    row(g, 0, '\\text{peak } n:\\ x_n \\ge x_m \\text{ for all } m > n', at(1), 'yellow'); row(g, 1, '\\text{infinitely many: } x_{n_1} \\ge x_{n_2} \\ge \\dots', at(2)); row(g, 2, '\\text{finitely many: } x_{n_1} < x_{n_2} < \\dots', at(4) * (1 - end), 'green'); row(g, 2, `\\text{peaks in the picture: } ${peak.filter(Boolean).length}`, end, 'yellow');
  } },
  '2.7': { title: 'Halving to a limit', beats: [
    { say: 'All terms of a sequence lie in one interval. Drop them on the line: infinitely many dots in a bounded place.' },
    { say: 'Cut the interval in half. At least one half contains $x_n$ for infinitely many $n$. Keep that half.' },
    { say: 'Cut again, keep again. The intervals are nested, and their lengths tend to 0.', move: 5 },
    { say: 'From each interval pick one term, always with a larger index than before. There are infinitely many, so one is left.' },
    { say: 'The nested intervals close in on one point $s$. The chosen terms are trapped with it, so they tend to $s$.', move: 4 },
    { say: 'A test follows: if every subsequence has a further subsequence tending to the same $s$, then $x_n \\to s$. Otherwise a subsequence would keep away from $s$.' },
    { say: 'Another choice of halves finds another limit. Pick the target: a bounded sequence can have limits filling an interval.' },
  ], controls: [slider('s', 'target', 0.05, 0.95, 0.01, 0.3)],
  draw(g, at, v) {
    const end = at(6), s = mix(0.62, v.s, end), K = 6, go = Math.max(at(1) * 1 + at(2) * (K - 1), end * K), x = (n) => (n * 0.618034) % 1, I = [[0, 1]]; for (let k = 0; k < K; k++) { const [a, b] = I[k], m = (a + b) / 2; I.push(s < m ? [a, m] : [m, b]); }
    const pickd = []; let last = 0; for (let k = 1; k <= K; k++) { let n = last + 1; while (!(x(n) >= I[k][0] && x(n) <= I[k][1])) n++; pickd.push(n); last = n; }
    pic(g, [-0.05, 1.05, -0.6, 7.6], () => {
      g.line([[0, 7.2], [1, 7.2]], { c: 'soft', w: 2 }); range(120).forEach((i) => g.dot([x(i + 1), 7.2], { c: 'blue', r: 2.5, o: clamp(at(0) * 120 - i) })); g.line([[s, 7.4], [s, 0]], { c: 'yellow', w: 1.5, dash: true, o: at(4) });
      for (let k = 1; k <= K; k++) { const o = clamp(go - k + 1), y = 7.2 - k * 1.1; if (o <= 0) continue; const [a, b] = I[k], [A, B] = I[k - 1]; seg(g, A, B, y, { c: 'faint', w: 5, caps: false, o }); seg(g, a, b, y, { c: 'green', w: 5, o, caps: k < 5 }); const p = clamp(at(3) * K - k + 1); g.dot([x(pickd[k - 1]), y], { c: 'red', r: 5, o: p }); }
    }, { h: 190 });
    row(g, 0, 'I_1 \\supset I_2 \\supset I_3 \\supset \\dots,\\quad |I_k| = 2^{-k}', at(2), 'green'); row(g, 1, `n_k = ${pickd.slice(0, 5).join(', ')}, \\dots`, at(3), 'red'); row(g, 2, '|x_{n_k} - s| \\le 2^{-k} \\to 0', at(4) * (1 - at(5)) + end, 'yellow'); row(g, 2, 'x_n \\not\\to s\\ \\Rightarrow\\ |x_{n_k} - s| \\ge \\varepsilon \\text{ for a subsequence}', at(5) * (1 - end));
  } },
  '2.8': { title: 'Converging without naming the limit', beats: [
    { say: 'Can we see that a sequence converges without knowing where to? Ask that the terms crowd together among themselves.' },
    { say: 'Cauchy: for each $\\varepsilon$ there is $M$ such that any two terms beyond $M$ differ by less than $\\varepsilon$. The whole tail fits in a window.' },
    { say: 'Why is there a limit? The sequence is bounded, so some subsequence tends to a point $s$. Every other late term is close to one of those.' },
    { say: 'Neighbours alone are not enough. For $\\sqrt n$ the steps shrink to 0, but wait long enough and it has moved by 1 again.', move: 5 },
    { say: 'What saves us is a bound on all steps to come. If each step is at most $r$ times the last, with $r < 1$, they add up to little.', move: 4 },
    { say: 'If the steps are at most $Cr^n$, then beyond $n$ the sequence moves by at most $\\frac{Cr^n}{1 - r}$. This is also the error.' },
    { say: 'Change $r$. How does the room still needed behave as $r$ nears 1?' },
  ], controls: [slider('r', '$r$', 0.2, 0.95, 0.01, 0.6)],
  draw(g, at, v) {
    const rt = at(3) * (1 - at(4)), geo = at(4), end = at(6), r = end > 0 ? mix(0.6, v.r, end) : 0.6, x = (n) => 1 + (2 * Math.cos(1.9 * n)) / n;
    if (geo < 1) pic(g, [0, 41, mix(-0.3, 0, rt), mix(2.4, 7, rt)], () => { const o = 1 - geo; dots(g, (n) => mix(x(n), Math.sqrt(n), rt), 40, at(0), { o, r: 3.5 }); if (rt < 1) { g.rect(11.5, 0.82, 29.5, 0.36, { c: 'yellow', fill: 0.2, o: at(1) * o * (1 - rt) }); g.line([[0, 1], [41, 1]], { c: 'green', w: 1.5, o: at(2) * o * (1 - rt) }); range(6).forEach((i) => { const n = 13 + 5 * i; g.dot([n, x(n)], { c: 'green', r: 6, ring: true, o: at(2) * o * (1 - rt) }); }); } if (rt > 0) for (let k = 1; k < 6; k++) { const p = during(at(3), k / 8, (k + 2) / 8) * o; g.line([[k * k, k], [(k + 1) ** 2, k], [(k + 1) ** 2, k + 1]], { c: 'red', w: 1.5, o: p }); } }, { h: 184 });
    if (geo > 0) { const T = 1 / (1 - r), n = 4, W = Math.max(2.7, T * 1.08); pic(g, [-0.05 * W, W, -1, 3], () => { let a = 0; g.line([[0, 0], [W * 0.98, 0]], { c: 'soft', w: 1.5, o: geo }); for (let k = 0; k < 40; k++) { const b = a + r ** k, o = clamp(geo * 12 - k * 0.8); if (r ** k > W / 400) { g.line(range(13, (i) => [mix(a, b, i / 12), Math.sin((PI * i) / 12) * Math.min(1.8, 0.3 + (3 * r ** k) / W * 1.5)]), { c: k < n ? 'blue' : 'yellow', w: 2, o }); g.dot([b, 0], { c: k < n ? 'blue' : 'yellow', r: 3, o }); } a = b; } g.dot([T, 0], { c: 'green', r: 6, o: geo }); seg(g, (1 - r ** n) / (1 - r), T, -0.6, { c: 'red', w: 5, o: at(5), caps: false }); }, { h: 184 }); }
    row(g, 0, '|x_m - x_n| < \\varepsilon \\text{ for all } m, n \\ge M', at(1) * (1 - geo), 'yellow'); row(g, 1, '|x_n - s| \\le |x_n - x_{n_k}| + |x_{n_k} - s|', at(2) * (1 - at(3)), 'green'); row(g, 1, '\\sqrt{n + 1} - \\sqrt n \\to 0,\\ \\text{ yet } \\sqrt{(k + 1)^2} - \\sqrt{k^2} = 1', at(3) * (1 - geo), 'red'); row(g, 0, '|x_{n + 1} - x_n| \\le Cr^n', geo, 'blue'); row(g, 1, '|x_m - x_n| \\le Cr^n(1 + r + r^2 + \\dots) = \\tfrac{Cr^n}{1 - r}', at(5), 'red'); row(g, 2, `r = ${n2(r)}:\\ \\tfrac{1}{1 - r} = ${n2(1 / (1 - r))},\\ \\text{ after 4 steps } ${n2(r ** 4 / (1 - r))} \\text{ left}`, end);
  } },
  '2.9': { title: 'Limsup and liminf: two staircases', beats: [
    { say: 'This sequence never settles. It has a high level and a low one that it keeps returning to. How can we name them?' },
    { say: 'Take the supremum of everything from $n$ on. Cutting off terms can only lower it: a staircase going down.', move: 4 },
    { say: 'The infimum of everything from $n$ on climbs. Two monotone sequences, so both have limits: limsup and liminf.', move: 4 },
    { say: 'Limsup is not the supremum. The high first terms are forgotten. What counts is what comes back.' },
    { say: 'Terms come within $\\frac1k$ of the upper stair again and again, so the limsup is a subsequential limit. No limit lies above the stairs, so it is the largest.' },
    { say: 'If both stairs lead to the same number, the sequence is squeezed between them. So it converges exactly when they agree.', move: 4 },
    { say: 'Change the size of the swing. When do the stairs meet?' },
  ], controls: [slider('a', 'swing', 0, 1.2, 0.05, 0.7)],
  draw(g, at, v) {
    const end = at(6), A = end > 0 ? mix(0, v.a, end) : mix(0.9, 0, at(5)), N = 36, x = (n) => A * (n % 2 ? 1 : -1) * (n % 3 ? 1 : 0.55) + (2.4 / n) * (n % 2 ? 1 : -0.9), val = range(80, (i) => x(i + 1)), up = val.map((_, i) => Math.max(...val.slice(i), A)), dn = val.map((_, i) => Math.min(...val.slice(i), -A));
    const stair = (u) => range(N, (i) => i).flatMap((i) => [[i + 0.5, u[i]], [i + 1.5, u[i]]]);
    pic(g, [0, N + 1, -2.6, 3.5], () => { dots(g, x, N, at(0), { r: 3.5, each: (n, y) => ({ c: at(4) > 0.5 && at(5) < 0.5 && Math.abs(y - up[n - 1]) < 0.01 ? 'red' : 'blue' }) }); g.line(stair(up), { c: 'yellow', w: 2.5, upto: at(1) }); g.line(stair(dn), { c: 'green', w: 2.5, upto: at(2) }); for (const [y, c] of [[A, 'yellow'], [-A, 'green']]) g.line([[0, y], [N + 1, y]], { c, w: 1, dash: true, o: at(3) }); g.dot([1, x(1)], { c: 'red', r: 6, ring: true, o: at(3) * (1 - at(4)) }); }, { h: 190 });
    row(g, 0, 'u_n = \\sup_{k \\ge n} x_k \\to \\limsup x_n', at(1), 'yellow', 14); row(g, 1, 'v_n = \\inf_{k \\ge n} x_k \\to \\liminf x_n', at(2), 'green', 14); row(g, 2, `\\sup x_n = ${n2(up[0])},\\quad \\limsup x_n = ${n2(A)}`, at(3) * (1 - at(5)) + end); row(g, 2, 'v_n \\le x_n \\le u_n:\\ \\text{equal limits squeeze } x_n', at(5) * (1 - end));
  } },
  '2.10': { title: 'Sums, products and roots of oscillation', beats: [
    { say: 'Two sequences, both with limsup 1. One is high at odd $n$, the other at even $n$.' },
    { say: 'Add them. They are never high together, so the sum stays at 0. The limsup of a sum can be less than the sum of the limsups.', move: 4 },
    { say: 'It can not be more. For $k \\ge n$ each term is at most its own tail supremum. Add, take the supremum over $k$, and let $n$ grow.' },
    { say: 'Growth at two speeds: multiply by 4, then by 1, for ever. On a logarithmic scale the graph is a staircase.', move: 4 },
    { say: 'The quotients jump between 4 and 1. The root $x_n^{1/n}$ is the average slope, and settles at 2.' },
    { say: 'If the quotients are below $q$ from $N$ on, then $x_n \\le q^{n - N}x_N$, and the root is at most $q$ in the limit. From below it is the same with $\\ge$. So the root lies between the extreme quotients.' },
    { say: 'Choose the two factors. The steepest step and the average slope agree only if they are equal.' },
  ], controls: [slider('p', 'first', 0.5, 5, 0.5, 4, (x) => x.toFixed(1)), slider('q', 'second', 0.5, 5, 0.5, 1, (x) => x.toFixed(1))],
  draw(g, at, v) {
    const s = at(3), end = at(6), P = mix(4, v.p, end), Q = mix(1, v.q, end);
    if (s < 1) pic(g, [0, 25, -3.6, 3.6], () => { const o = 1 - s, j = at(1), a = (n) => (n % 2 ? 1 : -1), h = 1.9; for (const y of [h, -h]) g.line([[0, mix(y, 0, j)], [25, mix(y, 0, j)]], { c: 'faint', w: 1.5, o }); dots(g, (n) => mix(h, 0, j) + a(n), 24, at(0), { c: 'blue', r: 4, o: o * (1 - 0.7 * j) }); dots(g, (n) => mix(-h, 0, j) - a(n), 24, at(0), { c: 'green', r: 4, o: o * (1 - 0.7 * j) }); dots(g, () => 0, 24, j, { c: 'yellow', r: 4.5, o }); g.line([[0, 2], [25, 2]], { c: 'red', w: 2, dash: true, o: o * at(2) }); }, { h: 180 });
    if (s > 0) { const N = 12, L = [0]; for (let i = 0; i < N; i++) L.push(L[i] + Math.log(i % 2 ? Q : P)); const m = (Math.log(P) + Math.log(Q)) / 2, top = Math.max(2, ...L) * 1.08, lo = Math.min(-0.6, ...L) * 1.1; pic(g, [-0.3, N + 0.5, lo, top], () => { g.line([[0, 0], [N, 0]], { c: 'soft', w: 1.5, o: s }); g.line(L.map((y, i) => [i, y]), { c: 'blue', w: 2.5, upto: s }); L.forEach((y, i) => g.dot([i, y], { c: 'blue', r: 4, o: clamp(s * N - i) })); g.line([[0, 0], [N, m * N]], { c: 'yellow', w: 2.5, upto: at(4) }); g.line([[0, 0], [Math.min(N, top / Math.log(Math.max(P, Q, 1.01))), Math.min(N, top / Math.log(Math.max(P, Q, 1.01))) * Math.log(Math.max(P, Q, 1.01))]], { c: 'red', w: 1.8, dash: true, upto: at(5) }); }, { h: 180 }); word(g, 'log of the term', 24, 24, { c: 'blue', o: s, size: 12 }); }
    row(g, 0, '\\limsup x_n = \\limsup y_n = 1', at(0) * (1 - s)); row(g, 1, '\\limsup(x_n + y_n) = 0', at(1) * (1 - s), 'yellow'); row(g, 2, 'x_k + y_k \\le \\sup_{j \\ge n} x_j + \\sup_{j \\ge n} y_j', at(2) * (1 - s), 'red', 14); const hi = Math.max(P, Q); row(g, 0, `\\limsup\\tfrac{x_{n + 1}}{x_n} = ${n2(hi)}`, at(4), 'red'); row(g, 1, `\\lim x_n^{1/n} = \\sqrt{${n1(P)}\\cdot${n1(Q)}} = ${n2(Math.sqrt(P * Q))}`, at(4), 'yellow'); row(g, 2, 'x_n^{1/n} \\le q\\,(q^{-N}x_N)^{1/n} \\to q', at(5) * (1 - end)); row(g, 2, Math.abs(P - Q) < 0.01 ? '\\text{equal: the quotients have a limit too}' : '\\text{the root settles, the quotients do not}', end);
  } },
  '2.11': { title: 'Averages dilute the past', beats: [
    { say: 'A sequence with a bad start that settles at 1. Next to it, the average of the first $n$ terms.' },
    { say: 'The average carries the bad start along, but divided by $n$. It is a fixed sum shared among more and more terms.', move: 4 },
    { say: 'Split at $N$: the early part is $\\frac Cn$, below $\\frac{\\varepsilon}{2}$ in the end. The late terms are within $\\frac{\\varepsilon}{2}$ of 1, and so is their average.' },
    { say: 'The converse fails. $1 + (-1)^n$ jumps for ever, and its averages settle at 1.', move: 4 },
    { say: 'Even averages can swing for ever: twos and zeros in blocks, each twice as long as the last. The newest block always outweighs the past.', move: 4 },
    { say: 'Now a race. $n^5$ against $0.7^n$: the quotient of neighbours tends to 0.7. So from some point on, each term is at most 0.8 of the last.', move: 4 },
    { say: 'Change the power. The bump grows and moves right, but the fall always comes.' },
  ], controls: [slider('k', 'power', 0, 9, 1, 5, n0)],
  draw(g, at, v) {
    const con = at(3) * (1 - at(4)), blk = at(4) * (1 - at(5)), race = at(5), end = at(6), k = end > 0 ? mix(5, v.k, end) : 5, N = 60, a = (n) => { const base = n <= 6 ? 1 + [3, 2.4, -0.6, 2.8, 2, 1.6][n - 1] : 1 + 1.5 * Math.sin(2 * n) / n; const w = mix(base, 1 + (-1) ** n, con > 0 || blk > 0 || race > 0 ? Math.min(1, at(3)) : 0); return at(4) > 0 ? mix(w, 1 + (Math.floor(Math.log2(n + 1)) % 2 ? 1 : -1), at(4)) : w; };
    let s = 0; const av = range(N, (i) => (s += a(i + 1)) / (i + 1));
    if (race < 1) pic(g, [0, N + 1, -0.6, 4.4], () => { const o = 1 - race; g.line([[0, 1], [N + 1, 1]], { c: 'soft', w: 1.5, o }); dots(g, a, N, at(0), { o, r: 3 }); g.line(av.map((y, i) => [i + 1, y]), { c: 'yellow', w: 3, upto: at(0), o }); if (at(1) > 0 && at(3) < 1) range(6).forEach((i) => g.line([[i + 1, 1], [i + 1, a(i + 1)]], { c: 'red', w: 3, o: at(1) * o * (1 - at(3)) })); if (at(1) > 0 && at(3) < 1) { const C = 11.2; curve(g, (n) => 1 + C / n, 3.4, N, { c: 'red', w: 1.5, dash: true, o: at(1) * o * (1 - at(3)) }); } }, { h: 184 });
    if (race > 0) { const f = (n) => n ** k * 0.7 ** n, top = Math.max(...range(60, (i) => f(i + 1))); pic(g, [0, 61, -0.05, 1.12], () => { dots(g, (n) => f(n) / top, 60, race, { c: 'blue', r: 3.5 }); g.line([[0, 0], [61, 0]], { c: 'soft', w: 1.5, o: race }); const M = Math.ceil(1 / ((0.8 / 0.7) ** (1 / Math.max(k, 0.01)) - 1)); if (M < 60) g.line([[M, 0], [M, 1.1]], { c: 'green', w: 2, o: race }); }, { h: 184 }); row(g, 0, `x_n = n^{${n0(k)}}\\,0.7^n,\\quad \\tfrac{x_{n + 1}}{x_n} = 0.7\\left(1 + \\tfrac1n\\right)^{${n0(k)}}`, race, 'blue'); row(g, 1, `\\text{at most } 0.8 \\text{ from } n = ${Math.max(1, Math.ceil(1 / ((0.8 / 0.7) ** (1 / Math.max(k, 0.01)) - 1) - 1e-9))} \\text{ on, so } x_n \\to 0`, race, 'green'); row(g, 2, `\\text{largest term } ${top < 1e4 ? n2(top) : `${n1(top / 10 ** Math.floor(Math.log10(top)))}\\cdot10^{${Math.floor(Math.log10(top))}}`}`, end); }
    row(g, 0, '\\left|\\tfrac{x_1 + \\dots + x_n}{n} - 1\\right| \\le \\tfrac{C}{n} + \\tfrac{\\varepsilon}{2}', at(2) * (1 - at(3)), 'yellow'); row(g, 1, 'C = \\sum_{k \\le N}|x_k - 1| \\text{ does not depend on } n', at(2) * (1 - at(3)), 'red', 14); row(g, 0, '\\text{averages converge, terms do not}', con, 'yellow'); row(g, 0, '\\text{bounded terms, averages without a limit}', blk, 'red');
  } },
  '2.12': { title: 'Compare the steps, not the totals', beats: [
    { say: 'Two totals $a_n$ and $b_n$, drawn as a path: across by the steps of $b$, up by the steps of $a$. The slope from the start is $\\frac{a_n}{b_n}$.' },
    { say: 'Suppose the slopes of the single steps tend to $L$. The first steps may point anywhere.' },
    { say: 'From $N$ on, every step has a slope between $L - \\varepsilon$ and $L + \\varepsilon$. So the path stays inside a cone from that point.' },
    { say: 'The path runs off to the right without end, since $b_n \\to \\infty$. Seen from the start, the cone gives the slope $L$, and the beginning does not matter.', move: 5 },
    { say: 'Example: $1^2 + 2^2 + \\dots + n^2$ over $n^3$. The steps are $n^2$ and $3n^2 - 3n + 1$, and their quotient tends to $\\frac13$.', move: 4 },
    { say: 'If $b_n$ stayed bounded, the path would stop and the beginning would count for ever. Choose the power $k$ and compare with $\\frac{1}{k + 1}$.' },
  ], controls: [slider('k', '$k$', 1, 5, 1, 2, n0), slider('n', '$n$', 2, 60, 1, 10, n0)],
  draw(g, at, v) {
    const ex = at(4), end = at(5), L = 0.5, st = [[0.5, 1.6], [0.6, -0.4], [0.5, 1.2], [0.6, 0.1]]; const path = [[0, 0]]; for (let i = 0; i < 70; i++) { const [p, q] = st[i] ?? [0.6, 0.6 * (L + 0.8 * Math.sin(1.3 * i) / (i - 1))]; path.push([path[i][0] + p, path[i][1] + q]); } const far = at(3), X = mix(7, 41, far), Y = X * 0.62, N = 7, [x0, y0] = path[N];
    if (ex < 1) pic(g, [-0.02 * X, X, -0.04 * Y, Y], () => { const o = 1 - ex, e = 0.12; g.line([[0, 0], [X, 0]], { c: 'soft', w: 1.5, o }); if (at(2) > 0) g.poly([[x0, y0], [X, y0 + (L - e) * (X - x0)], [X, y0 + (L + e) * (X - x0)]], { c: 'yellow', w: 0, fill: 0.2, o: at(2) * o }); const shown = path.filter(([x, y]) => x < X && y < Y); g.line(shown, { c: 'blue', w: 2.5, upto: at(0), o }); shown.slice(0, mix(12, 70, far)).forEach((p, i) => g.dot(p, { c: i < N ? 'red' : 'blue', r: 3.5, o: o * at(1) })); const p = shown.at(-1); g.line([[0, 0], p], { c: 'green', w: 2, dash: true, o: at(0) * o }); }, { h: 184 });
    if (ex > 0) { const k = end > 0 ? Math.round(v.k) : 2, n = end > 0 ? Math.round(v.n) : 10, S = (m) => range(m, (i) => (i + 1) ** k).reduce((a, b) => a + b, 0), f = (m) => S(m) / m ** (k + 1); pic(g, [0, 61, 0, 1.05], () => { g.line([[0, 1 / (k + 1)], [61, 1 / (k + 1)]], { c: 'yellow', w: 1.5, dash: true, o: ex }); dots(g, f, 60, ex, { r: 3.5, c: 'blue' }); g.dot([n, f(n)], { c: 'red', r: 6, o: end }); }, { h: 184 }); row(g, 0, k === 2 ? '\\tfrac{n^2}{n^3 - (n - 1)^3} = \\tfrac{n^2}{3n^2 - 3n + 1} \\to \\tfrac13' : `\\tfrac{n^{${k}}}{n^{${k + 1}} - (n - 1)^{${k + 1}}} \\to \\tfrac{1}{${k + 1}}`, ex, 'green', 14); row(g, 1.1, `n = ${n}:\\ \\tfrac{1^{${k}} + \\dots + n^{${k}}}{n^{${k + 1}}} = ${n3(f(n))}`, ex, 'blue', 14); row(g, 2.1, `\\tfrac{1}{${k + 1}} = ${n3(1 / (k + 1))}`, ex, 'yellow'); }
    row(g, 0, '\\tfrac{a_{n + 1} - a_n}{b_{n + 1} - b_n} \\to L', at(1) * (1 - ex)); row(g, 1, '|(a_n - a_N) - L(b_n - b_N)| < \\varepsilon(b_n - b_N)', at(2) * (1 - ex), 'yellow'); row(g, 2, '\\left|\\tfrac{a_n}{b_n} - L\\right| \\le \\varepsilon + \\tfrac{|a_N - Lb_N|}{b_n}', at(3) * (1 - ex), 'green');
  } },
  '2.13': { title: 'How slowly does it go to 0?', beats: [
    { say: 'Start at $x_1 = \\frac12$ and repeat $x_{n + 1} = x_n - x_n^2$. The terms fall, but ever more slowly: near 0 the square is tiny.' },
    { say: 'They decrease and stay positive, so a limit $s$ exists, and $s = s - s^2$ forces $s = 0$. But how fast?' },
    { say: 'Look at the reciprocals instead. They climb almost along a straight line.', move: 4 },
    { say: 'Indeed $\\frac{1}{x_{n + 1}} - \\frac{1}{x_n} = \\frac{x_n}{x_{n + 1}}$, and this tends to 1. The steps settle.' },
    { say: 'Totals whose steps tend to 1 grow like $n$: that is the averaging theorem. So $\\frac{1}{nx_n} \\to 1$, and $x_n$ behaves like $\\frac1n$.' },
    { say: 'With $x_{n + 1} = x_n - cx_n^2$ the steps tend to $c$, so $nx_n \\to \\frac1c$. The start only delays it. Try both.' },
  ], controls: [slider('c', '$c$', 0.2, 1.8, 0.1, 0.5, (x) => x.toFixed(1)), slider('x', 'start', 0.05, 0.5, 0.05, 0.5)],
  draw(g, at, v) {
    const end = at(5), c = end > 0 ? mix(1, v.c, end) : 1, x1 = end > 0 ? mix(0.5, v.x, end) : 0.5, N = 40, X = [x1]; for (let i = 0; i < 400; i++) X.push(X[i] - c * X[i] ** 2); const inv = at(2), top = mix(0.55, 60, inv);
    pic(g, [0, N + 1, -0.03 * top, top], () => { g.line([[0, 0], [N + 1, 0]], { c: 'soft', w: 1.5 }); if (inv < 1) dots(g, (n) => X[n - 1], N, at(0), { o: 1 - inv }); if (inv < 1) dots(g, (n) => X[n - 1] - X[n], N, at(1), { c: 'red', r: 2.5, o: 1 - inv }); if (inv > 0) { range(N).forEach((i) => { const y = 1 / X[i]; if (y < top) g.dot([i + 1, y], { c: 'green', r: 4, o: inv }); if (i && at(3) > 0 && 1 / X[i] < top) g.line([[i, 1 / X[i - 1]], [i + 1, 1 / X[i - 1]], [i + 1, 1 / X[i]]], { c: 'yellow', w: 1.5, o: at(3) }); }); const Z = Math.min(N, top / c); g.line([[0, 0], [Z, c * Z]], { c: 'soft', w: 1.5, dash: true, upto: at(4) }); } }, { h: 184 });
    word(g, inv < 0.5 ? 'terms, and the steps in red' : 'reciprocals of the terms', 200, inv < 0.5 ? 24 : 178, { c: inv < 0.5 ? 'blue' : 'green', o: at(0) * Math.abs(1 - 2 * inv), size: 12, align: 'left' });
    row(g, 0, `x_{n + 1} = x_n - ${Math.abs(c - 1) < 0.01 ? '' : n1(c)}x_n^2`, at(0), 'blue'); row(g, 1, 's = s - s^2\\ \\Rightarrow\\ s = 0', at(1) * (1 - at(3))); row(g, 1, `\\tfrac{1}{x_{n + 1}} - \\tfrac{1}{x_n} = \\tfrac{${Math.abs(c - 1) < 0.01 ? '' : `${n1(c)}\\,`}x_n}{x_{n + 1}} \\to ${Math.abs(c - 1) < 0.01 ? 1 : n1(c)}`, at(3), 'yellow'); row(g, 2, `n = 400:\\ nx_n = ${n3(400 * X[399])},\\quad \\text{limit } ${n3(1 / c)}`, at(4), 'green');
  } },
  '2.14': { title: 'Wading and tiling: two limit theorems', beats: [
    { say: 'Suppose the steps $x_{n + 1} - x_n$ shrink to 0, but the sequence keeps swinging between two levels.' },
    { say: 'Pick any height $t$ between them, and a narrow band around it. The sequence is below it at some time and above it later.' },
    { say: 'Once the steps are shorter than the band, it can not jump over. It must put a foot inside, on every crossing.' },
    { say: 'So every height between liminf and limsup is a subsequential limit. A river too wide to jump must be waded.', move: 4 },
    { say: 'Another tool: costs with $a_{m + n} \\le a_m + a_n$. Joining two rows never costs more than the two apart.', move: 4 },
    { say: 'Take the best block $k$, repeat it, and add a remainder. For long rows the remainder is diluted, so $\\frac{a_n}{n}$ tends to its infimum, though not always downwards.' },
    { say: 'Tiles of length 2 and 5 at your prices. Which tile sets the limit, and why do the others still matter for short rows?' },
  ], controls: [slider('p', 'price of 2', 1, 6, 0.5, 3, (x) => x.toFixed(1)), slider('q', 'price of 5', 2, 12, 0.5, 6, (x) => x.toFixed(1))],
  draw(g, at, v) {
    const t2 = at(4), end = at(6), x = (n) => 1.6 * Math.sin(3.3 * Math.sqrt(n)), T = 0.5;
    if (t2 < 1) pic(g, [0, 91, -2, 2], () => { const o = 1 - t2, w = mix(0.3, 0.42, at(2)); for (const y of [-1.6, 1.6]) g.line([[0, y], [91, y]], { c: 'soft', w: 1.2, dash: true, o }); band(g, T, w / 2, 0, 91, { o: at(1) * o }); dots(g, x, 90, at(0), { o, r: 3, each: (n, y) => ({ c: at(2) > 0 && Math.abs(y - T) < w / 2 ? 'red' : 'blue', r: at(2) > 0 && Math.abs(y - T) < w / 2 ? 3 + 2.5 * at(2) : 3 }) }); if (at(3) > 0) band(g, mix(-1.4, 1.4, 0.5 + 0.5 * Math.sin(2 * PI * at(3))), 0.06, 0, 91, { c: 'green', o: at(3) * o }); }, { h: 184 });
    if (t2 > 0) { const p = end > 0 ? v.p : 3, q = end > 0 ? v.q : 6, A = [0]; for (let n = 1; n <= 60; n++) A.push(Math.min(n >= 2 ? A[n - 2] + p : Infinity, n >= 5 ? A[n - 5] + q : Infinity)); const inf = Math.min(p / 2, q / 5), hi = Math.max(3, inf * 1.8); pic(g, [0, 61, inf * 0.75, hi], () => { g.line([[0, inf], [61, inf]], { c: 'yellow', w: 2, dash: true, o: Math.max(at(5), end) }); for (let n = 2; n <= 60; n++) { const y = A[n] / n; if (Number.isFinite(y) && y < hi) g.dot([n, y], { c: 'blue', r: 4, o: clamp(t2 * 60 - n) }); } if (at(5) > 0) curve(g, (n) => inf + (p + q) / n, Math.max(2, (p + q) / (hi - inf)), 60, { c: 'green', w: 1.5, o: at(5) }); }, { h: 184 }); word(g, 'cost per unit length', 380, 24, { c: 'blue', align: 'right', o: t2, size: 12 }); row(g, 1, 'n = qk + r:\\ \\tfrac{a_n}{n} \\le \\tfrac{qk}{n}\\cdot\\tfrac{a_k}{k} + \\tfrac{M}{n}', at(5) * (1 - end), 'green'); row(g, 2, '\\tfrac{a_n}{n} \\to \\inf_k\\tfrac{a_k}{k}', at(5) * (1 - end), 'yellow'); row(g, 1, `\\tfrac{${n1(p)}}{2} = ${n2(p / 2)},\\quad \\tfrac{${n1(q)}}{5} = ${n2(q / 5)}`, end); row(g, 2, `\\text{limit } ${n2(inf)}`, end, 'yellow'); }
    row(g, 0, 'x_{n + 1} - x_n \\to 0', at(0) * (1 - t2), 'blue'); row(g, 1, '|x_{n + 1} - x_n| < 2\\varepsilon\\ \\Rightarrow\\ \\text{some } x_n \\in (t - \\varepsilon, t + \\varepsilon)', at(2) * (1 - t2), 'red'); row(g, 2, '\\text{all of } [\\liminf x_n, \\limsup x_n] \\text{ is filled}', at(3) * (1 - t2), 'green'); row(g, 0, 'a_{m + n} \\le a_m + a_n', t2);
  } },
};
void rowC;
