// Chapter 1: gaps, suprema, Archimedes, building the reals, sizes of infinite sets.
import { PI, clamp, during, hud, m2, math, mix, n0, n2, n3, n4, numline, pic, range, row, rowC, rowR, seg, slider, word } from './lib.js';

const imp = (q, m = 2, n = 2) => q - (q * q - n) / (q + m);
/** A small table of words or numbers in stage pixels. */
const grid = (g, rows, x, y, dx, dy, o, look = () => ({})) => rows.forEach((r, i) => r.forEach((s, j) => { const e = look(i, j) ?? {}; hud(g); g.text(s, [x + j * dx, y + i * dy], { size: 13, mono: true, o, ...e }); }));

export default {
  '1': { title: 'A gap with no edge', beats: [
    { say: 'Colour the positive rationals: blue if the square is below 2, yellow if it is above. Is there a last blue one?' },
    { say: 'Take any blue $q$ and put $p = q - \\frac{q^2 - 2}{q + 2}$. Since $q^2 - 2$ is negative, $p$ lies further right.' },
    { say: 'Not too far, though. A short calculation gives $p^2 - 2 = \\frac{2(q^2 - 2)}{(q + 2)^2}$: still negative, so $p$ is blue too.' },
    { say: 'Repeat, and zoom in. Every blue number is beaten by another blue one, so there is no greatest.', move: 5 },
    { say: 'The same formula starting from a yellow number moves left and stays yellow. There is no least yellow one either.', move: 4 },
    { say: 'So the blue set has upper bounds, but no best one among the rationals. That is the gap. It has nothing to do with decimals that never end.' },
    { say: 'Replace the 2 below the fraction by $m$. For which $m$ does a blue start jump over the gap?' },
  ], controls: [slider('m', '$m$', 0, 4, 0.1, 2, (x) => x.toFixed(1)), slider('q', 'start $q$', 0.6, 1.4, 0.05, 1)],
  draw(g, at, v) {
    const end = at(6), zoom = at(3) * (1 - end), w = mix(0.75, 0.012, zoom), c = Math.SQRT2 + (1 - zoom) * -0.02, lo = c - w, hi = c + w, m = mix(2, v.m, end), q0 = mix(1, v.q, end);
    pic(g, [lo, hi, -1, 1], () => {
      g.line([[lo, 0], [Math.SQRT2, 0]], { c: 'blue', w: 5, o: at(0) }); g.line([[Math.SQRT2, 0], [hi, 0]], { c: 'yellow', w: 5, o: at(0) }); g.dot([Math.SQRT2, 0], { c: 'back', r: 5 }); g.dot([Math.SQRT2, 0], { c: 'soft', r: 5, ring: true });
      let q = q0; for (let i = 0; i < 6; i++) { const p = imp(q, m), o = i === 0 ? Math.max(at(1), 0) : at(3) * (1 - end); if (o > 0) { const H = 0.55 * Math.min(1, 0.4 + i), pts = range(21, (k) => [mix(q, p, k / 20), Math.sin((PI * k) / 20) * H]); g.line(pts, { c: 'green', w: 2, upto: o }); g.dot([p, 0], { c: 'green', r: 5, o }); } if (i === 0) g.dot([q, 0], { c: 'ink', r: 5, o: at(1) }); q = p; }
      let y = 2; for (let i = 0; i < 6; i++) { const p = imp(y), o = at(4) * (1 - end); if (o > 0) { g.line(range(21, (k) => [mix(y, p, k / 20), -Math.sin((PI * k) / 20) * 0.55]), { c: 'red', w: 2, upto: o }); g.dot([p, 0], { c: 'red', r: 5, o }); } y = p; }
    }, { h: 170 });
    const p = imp(q0, m); word(g, 'square below 2', 20, 24, { c: 'blue', o: at(0) }); word(g, 'square above 2', 380, 24, { c: 'yellow', align: 'right', o: at(0) });
    word(g, `window: ${n4(lo)} to ${n4(hi)}`, 200, 194, { align: 'center', c: 'soft', o: Math.max(0.01, 1) });
    row(g, 0, `q = ${n3(q0)},\\quad p = ${n3(p)}`, at(1), 'green'); row(g, 1, 'p^2 - 2 = \\tfrac{2(q^2 - 2)}{(q + 2)^2}', at(2) * (1 - end)); row(g, 1, `p^2 = ${n3(p * p)}`, end, p * p > 2 ? 'red' : 'blue'); row(g, 2, '\\text{no greatest blue, no least yellow}', at(5) * (1 - end), 'yellow');
  } },
  '1.1': { title: 'Why a root cannot be a fraction', beats: [
    { say: 'Suppose $\\sqrt 7$ were a fraction. Then some whole number of copies of it would be whole. Let $b$ be the least such number.' },
    { say: 'So here are two whole lengths: $b$, and $b\\sqrt 7$, which is between $2b$ and $3b$.' },
    { say: 'Cut two copies of $b$ off the long one. What is left, $c = b\\sqrt 7 - 2b$, is whole, and shorter than $b$.' },
    { say: 'Multiply $c$ by $\\sqrt 7$: you get $7b - 2b\\sqrt 7$, a difference of whole numbers. So $c\\sqrt 7$ is whole as well.' },
    { say: 'Then $c$ does what $b$ did, and $c < b$. But $b$ was the least. The assumption has destroyed itself.' },
    { say: 'Another route for a prime $p$: from $a^2 = pb^2$, $p$ divides $a$, then $b$. So the fraction was never in lowest terms.' },
    { say: 'Change $n$. The argument needs only a remainder strictly between 0 and $b$. When is there none?' },
  ], controls: [slider('n', '$n$', 2, 26, 1, 7, n0)],
  draw(g, at, v) {
    const end = at(6), n = end > 0.5 ? v.n : 7, s = Math.sqrt(n), k = Math.floor(s + 1e-9), L = 5.3, b = 1, cut = at(2);
    pic(g, [-0.15, L, -0.2, 3.2], () => {
      g.rect(0, 2.3, b * during(at(0), 0, 1), 0.5, { c: 'blue', fill: 0.5 });
      g.rect(0, 1.2, s * at(1), 0.5, { c: 'yellow', fill: 0.35 }); range(k).forEach((i) => { g.rect(i, 1.2, 1, 0.5, { c: 'soft', fill: 0.3, o: cut }); }); if (s - k > 1e-6) g.rect(k, 1.2, s - k, 0.5, { c: 'red', fill: 0.7, o: cut });
      const t = at(3); if (s - k > 1e-6) { g.rect(mix(k, 0, t), mix(1.2, 0.1, t), s - k, 0.5, { c: 'red', fill: 0.7, o: t }); }
    }, { h: 180 });
    const px = (x) => 14 + (372 * (x + 0.15)) / (L + 0.15), py = (y) => 12 + (180 * (3.2 - y)) / 3.4; hud(g);
    g.tex('b', [px(1.12), py(2.55)], { c: 'blue', align: 'left', o: at(0) }); g.tex(`b\\sqrt{${n}}`, [px(s) + 8, py(1.45)], { c: 'yellow', align: 'left', o: at(1), size: 15 }); g.tex(s - k > 1e-6 ? 'c' : 'c = 0', [px(s - k) + 8, py(0.35)], { c: 'red', align: 'left', o: at(3) });
    row(g, 0, `${k} < \\sqrt{${n}} < ${k + 1}`, at(1) * (s - k > 1e-6 ? 1 : 0)); row(g, 0, `\\sqrt{${n}} = ${k}`, end * (s - k > 1e-6 ? 0 : 1), 'green'); row(g, 1, `c = b(\\sqrt{${n}} - ${k}),\\quad c\\sqrt{${n}} = ${n}b - ${k === 1 ? '' : k}b\\sqrt{${n}}`, at(3)); row(g, 2, s - k > 1e-6 ? '0 < c < b:\\ \\text{impossible, as } b \\text{ was least}' : '\\text{no contradiction: } n \\text{ is a square}', at(4) * (1 - at(5)) + end, 'yellow'); row(g, 2, 'a^2 = pb^2 \\Rightarrow p \\mid a \\Rightarrow p^2 \\mid pb^2 \\Rightarrow p \\mid b', at(5) * (1 - end), 'green');
  } },
  '1.2': { title: 'What an order demands', beats: [
    { say: 'An ordered field has positive elements. Two rules: sums and products of positives are positive, and each $x \\ne 0$ has exactly one of $x$, $-x$ positive.' },
    { say: 'Square anything but 0. If $x$ is positive, so is $x \\cdot x$. If $-x$ is, so is $(-x)(-x)$. That is the same number: squares are positive.', move: 4 },
    { say: 'So $1 = 1^2$ is positive, and then $1 + 1$, $1 + 1 + 1$ and so on. They march off and never come back to 0.' },
    { say: 'The complex numbers fail at once: $i^2 = -1$. A square would have to be negative, so no order can work.' },
    { say: 'Remainders modulo 7 fail too. Adding 1 seven times walks round a circle back to 0.', move: 4 },
    { say: 'The test is always the same: if 0 is a sum of nonzero squares, there is no order. Choose the clock and look for one.' },
  ], controls: [slider('p', 'clock', 0, 6, 1, 2, (x) => String([3, 5, 7, 11, 13, 17, 19][Math.round(x)])), slider('a', '$a$', 0, 9, 1, 2, n0)],
  draw(g, at, v) {
    const end = at(5), p = end > 0.5 ? [3, 5, 7, 11, 13, 17, 19][Math.round(v.p)] : 7, c = Math.max(at(4), 0), a = Math.round(v.a) % p, need = (((-1 - a * a) % p) + p) % p, b = range(p).find((x) => (x * x) % p === need);
    pic(g, [-4, 8.5, -2.6, 2.6], () => {
      const o = 1 - c; g.line([[-4, 0], [8.5, 0]], { c: 'soft', w: 2, o: o * at(0) }); g.dot([0, 0], { c: 'ink', r: 5, o }); g.line([[0, 0], [8.5, 0]], { c: 'green', w: 4, upto: at(0), o });
      const x = mix(-1.7, 1.7, at(1)); if (at(1) > 0) { g.dot([x, 0], { c: 'blue', r: 6, o: o * (1 - at(2)) }); g.dot([x * x, 0], { c: 'yellow', r: 6, o: o * (1 - at(2)) }); g.line(range(21, (i) => [mix(x, x * x, i / 20), Math.sin((PI * i) / 20) * 1.4]), { c: 'yellow', w: 2, o: o * (1 - at(2)) }); }
      range(8).forEach((i) => g.dot([i + 1, 0], { c: 'green', r: 5, o: o * during(at(2), i / 9, (i + 1.5) / 9) }));
      if (at(3) > 0 && c < 1) g.arrow([0, 0], [0, 1.6], { c: 'red', upto: at(3), o }), g.tex('i', [0, 1.9], { c: 'red', o: o * at(3) }), g.arrow([0, 1.2], [-1, 0.12], { c: 'red', w: 2, upto: at(3), o }), g.tex('i^2 = -1', [-1, -0.55], { c: 'red', o: o * at(3) });
    }, { h: 180 });
    if (c > 0) { const R = 78, P = (i) => { const t = PI / 2 - (2 * PI * i) / p; return [200 + R * Math.cos(t), 104 - R * Math.sin(t)]; }; hud(g); g.line(range(61, (i) => { const t = (2 * PI * i) / 60; return [200 + R * Math.cos(t), 104 - R * Math.sin(t)]; }), { c: 'soft', w: 1.5, o: c }); range(p).forEach((i) => g.node(String(i), P(i), { r: 10, size: 11, c: !i ? 'red' : end && i === (a * a) % p ? 'yellow' : end && i === need ? 'blue' : 'green', o: c })); const walk = at(4) * p * (1 - end); if (walk > 0) { const t = PI / 2 - (2 * PI * walk) / p; g.dot([200 + (R - 20) * Math.cos(t), 104 - (R - 20) * Math.sin(t)], { c: 'yellow', r: 6, o: 1 - end }); } }
    row(g, 0, 'x \\cdot x = (-x)(-x) > 0', at(1), 'yellow'); row(g, 1, '1 = 1^2 > 0,\\quad 1 + 1 > 0,\\ \\dots', at(2) * (1 - end)); row(g, 1, `1 + ${a}^2 + b^2 = 0 \\text{ modulo } ${p}`, end); row(g, 2, b === undefined ? `-${1 + a * a} \\text{ is no square here: try another } a` : `b = ${b} \\text{ works, so there is no order}`, end, b === undefined ? 'soft' : 'green');
  } },
  '1.3': { title: 'The least upper bound', beats: [
    { say: 'The set $\\frac{n}{n + 1}$: the points $\\frac12, \\frac23, \\frac34$ and so on. They climb. Everything from 1 upwards is an upper bound.' },
    { say: 'Slide a bound down as far as it will go. It stops at 1. That is the supremum: the least of all upper bounds.', move: 4 },
    { say: 'Why can it go no lower? Try $1 - \\varepsilon$. Some point of the set lies beyond it, so it is not a bound.', move: 4 },
    { say: 'That is the working form: $s$ is an upper bound, and for every $\\varepsilon > 0$ some element is greater than $s - \\varepsilon$.' },
    { say: 'The point 1 itself is not in the set. A supremum may belong to its set or not. If it does, it is also the maximum.' },
    { say: 'The completeness axiom: every nonempty set of reals with an upper bound has a supremum. In the rationals this fails.' },
    { say: 'Choose $\\varepsilon$. How far along must you go to find an element beyond $1 - \\varepsilon$?' },
  ], controls: [slider('e', '$\\varepsilon$', 0.02, 0.4, 0.01, 0.15)],
  draw(g, at, v) {
    const end = at(6), e = mix(0.15, v.e, end), eo = Math.max(at(2), end), n = Math.floor(1 / e - 1 + 1e-9) + 1, u = mix(1.35, 1, at(1));
    pic(g, [0.4, 1.4, -1, 1], () => {
      g.line([[0.4, 0], [1.4, 0]], { c: 'soft', w: 2 }); g.line([[1, 0], [1.4, 0]], { c: 'green', w: 5, o: at(0) * 0.8 }); range(60, (i) => i + 1).forEach((k) => g.dot([k / (k + 1), 0], { c: k === n && eo > 0.5 ? 'yellow' : 'blue', r: k === n && eo > 0.5 ? 7 : 4, o: clamp(at(0) * 12 - k / 6) }));
      g.line([[u, -0.7], [u, 0.7]], { c: 'green', w: 3, o: at(1) }); if (eo > 0) { g.line([[1 - e, -0.6], [1 - e, 0.6]], { c: 'red', w: 2, dash: true, o: eo }); }
      g.dot([1, 0], { c: 'back', r: 6, o: at(4) }); g.dot([1, 0], { c: 'green', r: 6, ring: true, o: at(4) });
    }, { h: 170 });
    const px = (x) => 14 + 372 * (x - 0.4); hud(g); g.tex('s = 1', [px(1), 22], { c: 'green', o: at(1) > 0.95 ? 1 : 0 }); g.tex('1 - \\varepsilon', [px(1 - e), 168], { c: 'red', o: eo }); word(g, 'upper bounds', 386, 122, { c: 'green', align: 'right', o: at(0) * (1 - during(at(1), 0, 0.2) * 0) });
    row(g, 0, `\\text{for every } \\varepsilon > 0 \\text{ some } a > s - \\varepsilon`, at(3), 'yellow'); row(g, 1, '\\text{nonempty, bounded above} \\Rightarrow \\text{a supremum exists}', at(5) * (1 - end)); row(g, 1, `\\varepsilon = ${n2(e)}:\\quad \\text{first beyond is } n = ${n},\\ \\tfrac{${n}}{${n + 1}} = ${n3(n / (n + 1))}`, end);
  } },
  '1.4': { title: 'Suprema of sums, multiples and mirror images', beats: [
    { say: 'Two sets, $A$ in blue and $B$ in green, each with its supremum $\\alpha$ and $\\beta$.' },
    { say: 'Add every element of one to every element of the other. No sum passes $\\alpha + \\beta$, so that is an upper bound.', move: 4 },
    { say: 'It is the least. Given $\\varepsilon$, pick $a$ beyond $\\alpha - \\frac{\\varepsilon}{2}$ and $b$ beyond $\\beta - \\frac{\\varepsilon}{2}$. Then $a + b$ is beyond $\\alpha + \\beta - \\varepsilon$.' },
    { say: 'Multiply $A$ by $c \\ge 0$: distances stretch, order stays, so $\\sup(cA) = c\\sup A$.', move: 4 },
    { say: 'Multiply by $-1$: the set is reflected in 0. Upper bounds become lower bounds, and $\\inf A = -\\sup(-A)$.', move: 4 },
    { say: 'So the axiom about suprema gives infima free of charge: reflect, take the supremum, reflect back.' },
    { say: 'Choose the factor $c$. For negative $c$ which end of $A$ becomes the supremum?' },
  ], controls: [slider('c', '$c$', -2, 2, 0.1, -1.6)],
  draw(g, at, v) {
    const end = at(6), A = [0.3, 1.4], B = [0.2, 0.9], sum = at(1) * (1 - at(3)), c = end > 0 ? mix(-1, v.c, end) : at(4) > 0 ? mix(1.8, -1, at(4)) : mix(1, 1.8, at(3)), two = 1 - at(3), im = [A[0] * c, A[1] * c].sort((x, y) => x - y);
    pic(g, [-3, 3, -0.4, 3.2], () => {
      for (const y of [2.6, 1.7, 0.6]) g.line([[-3, y], [3, y]], { c: 'faint', w: 2, o: y === 1.7 ? two : 1 }); g.line([[0, -0.2], [0, 3]], { c: 'faint', w: 1.5 });
      seg(g, ...A, 2.6, { c: 'blue', o: at(0) }); seg(g, ...B, 1.7, { c: 'green', o: at(0) * two }); if (sum > 0) { seg(g, A[0] + B[0], mix(A[0] + B[0], A[1] + B[1], at(1)), 0.6, { c: 'yellow', o: sum }); }
      if (at(2) > 0 && two > 0) { const e = 0.36; g.line([[A[1] - e / 2, 2.35], [A[1] - e / 2, 2.85]], { c: 'red', w: 2, o: at(2) * two }); g.line([[B[1] - e / 2, 1.45], [B[1] - e / 2, 1.95]], { c: 'red', w: 2, o: at(2) * two }); g.line([[A[1] + B[1] - e, 0.35], [A[1] + B[1] - e, 0.85]], { c: 'red', w: 2, o: at(2) * two }); }
      if (at(3) > 0) seg(g, im[0], im[1], 0.6, { c: 'yellow', o: at(3) }); if (at(3) > 0) for (const x of A) g.line([[x, 2.5], [x * c, 0.75]], { c: 'soft', w: 1, dash: true, o: at(3) });
    }, { h: 184 });
    const px = (x) => 14 + 62 * (x + 3), py = (y) => 12 + (184 * (3.2 - y)) / 3.6; hud(g); g.tex('A', [26, py(2.6) - 14], { c: 'blue', o: at(0) }); g.tex('B', [26, py(1.7) - 14], { c: 'green', o: at(0) * two }); g.tex('\\alpha', [px(1.4), py(2.6) - 16], { c: 'blue', o: at(0) }); g.tex('\\beta', [px(0.9), py(1.7) - 16], { c: 'green', o: at(0) * two }); g.tex(at(3) > 0 ? 'cA' : 'A + B', [36, py(0.6) - 14], { c: 'yellow', o: Math.max(sum, at(3)) }); g.tex('\\alpha + \\beta', [px(2.3) + 15, py(0.6) - 18], { c: 'yellow', o: sum });
    row(g, 0, '\\sup(A + B) = \\sup A + \\sup B', at(2)); row(g, 1, 'c \\ge 0:\\quad \\sup(cA) = c\\sup A', at(3)); row(g, 2, end > 0 ? `c = ${n2(c)}:\\quad \\sup(cA) = ${n2(im[1])}` : '\\inf A = -\\sup(-A)', Math.max(at(5), end), 'yellow');
  } },
  '1.5': { title: 'Small steps cover any distance', beats: [
    { say: 'A tiny step $x$ and a distant target $y$. Does some whole number of steps pass $y$? It looks obvious. It is a theorem.' },
    { say: 'Suppose not. Then all the multiples $x, 2x, 3x, \\dots$ stay below $y$. By completeness they have a supremum $s$.', move: 4 },
    { say: 'Step back from $s$ by $x$. The point $s - x$ is no longer an upper bound, so some multiple $nx$ lies beyond it.' },
    { say: 'Take one more step: $(n + 1)x$ is beyond $s$. But $s$ was above every multiple. Contradiction.' },
    { say: 'Without completeness it can fail. Order the quotients of polynomials by their values for large $x$. Then $1, 2, 3, \\dots$ all stay below $x$.', move: 4 },
    { say: 'In that field $\\frac1x$ is positive, yet no whole number of copies of it reaches 1. It is infinitely small.' },
    { say: 'In the reals this never happens. Shrink the step: how many are needed to pass 1?' },
  ], controls: [slider('x', 'step $x$', 0.01, 0.4, 0.01, 0.15)],
  draw(g, at, v) {
    const end = at(6), non = at(4) * (1 - end), x = end > 0 ? mix(0.15, v.x, end) : 0.12, s = 0.9, k = end > 0 ? Math.floor(1 / x + 1e-9) + 1 : 7;
    pic(g, [-0.05, 1.3, -1, 1], () => {
      const o = 1 - non; g.line([[0, 0], [1.3, 0]], { c: 'soft', w: 2, o }); g.dot([0, 0], { c: 'ink', r: 4, o }); const y = 1; g.dot([y, 0], { c: 'green', r: 6, o: o * at(0) });
      const n = end > 0 ? k : Math.round(mix(1, 7, at(1))); range(Math.min(n, 101)).forEach((i) => g.line(range(9, (j) => [x * (i + j / 8), Math.sin((PI * j) / 8) * Math.min(0.35, x * 2.5)]), { c: 'blue', w: 1.6, o: o * (i ? 1 : at(0)) }));
      if (!end) { g.line([[s, -0.55], [s, 0.55]], { c: 'yellow', w: 3, o: o * at(1) }); g.line([[s - x, -0.55], [s - x, 0.55]], { c: 'red', w: 2, dash: true, o: o * at(2) }); g.dot([7 * x, 0], { c: 'blue', r: 6, o: o * at(2) }); g.line(range(9, (j) => [x * (7 + j / 8), Math.sin((PI * j) / 8) * 0.35]), { c: 'red', w: 3, o: o * at(3), upto: at(3) }); g.dot([8 * x, 0], { c: 'red', r: 6, o: o * at(3) }); }
    }, { h: 170 });
    if (non > 0) pic(g, [0, 12, -0.5, 10], () => { g.line([[0, 0], [12, 0]], { c: 'soft', w: 1.5, o: non }); g.plot((t) => t, 0, 12, { c: 'yellow', o: non }); range(5, (i) => i + 1).forEach((i) => g.line([[0, i], [12, i]], { c: 'blue', w: 2, o: non, upto: during(at(4), i / 8, (i + 3) / 8) })); g.plot((t) => 4 / t, 0.4, 12, { c: 'red', o: non * at(5) }); }, { h: 170 });
    const px = (t) => 14 + (372 * (t + 0.05)) / 1.35; hud(g); g.tex('y', [px(1), 118], { c: 'green', o: (1 - non) * at(0) }); if (!end) { g.tex('s', [px(s) - 8, 30], { c: 'yellow', o: (1 - non) * at(1), align: 'right' }); g.tex('s - x', [px(s - x) - 6, 152], { c: 'red', align: 'right', o: (1 - non) * at(2) }); } g.tex('x', [340, 40], { c: 'yellow', o: non }); g.tex('1, 2, 3, \\dots', [350, 78], { c: 'blue', o: non }); g.tex('\\tfrac{4}{x}', [60, 70], { c: 'red', o: non * at(5) });
    row(g, 0, 'nx > s - x \\ \\Rightarrow\\ (n + 1)x > s', at(3) * (1 - non)); row(g, 1, `x = ${n2(x)}:\\quad ${k}x = ${n2(k * x)} > 1`, end, 'yellow'); row(g, 0, 'n < x \\text{ for every whole } n', non, 'yellow'); row(g, 1, '0 < \\tfrac{n}{x} < 1 \\text{ for every whole } n', non * at(5), 'red');
  } },
  '1.6': { title: 'A rational in every gap', beats: [
    { say: 'Two reals very close together, $x$ and $y$. We want a rational strictly between them.' },
    { say: 'Magnify: multiply everything by a whole number $n$. The gap becomes $n(y - x)$. By Archimedes it can be made longer than 1.', move: 5 },
    { say: 'A gap longer than 1 cannot fit between neighbouring whole numbers, so a whole number $m$ falls inside: $nx < m < ny$.' },
    { say: 'Shrink back by $n$. The whole number becomes $\\frac mn$, a rational between $x$ and $y$.', move: 4 },
    { say: 'For an irrational, shift: find a rational $q$ between $x - \\sqrt2$ and $y - \\sqrt2$. Then $q + \\sqrt2$ is irrational and lies between $x$ and $y$.' },
    { say: 'So every gap holds rationals and irrationals. Choose how close the two reals are. Which $n$ is needed?' },
  ], controls: [slider('d', 'gap', 0.02, 0.6, 0.01, 0.14), slider('x', '$x$', 0.1, 2, 0.01, 0.59)],
  draw(g, at, v) {
    const end = at(5), x = mix(0.59, v.x, end), d = mix(0.14, v.d, end), y = x + d, n = Math.floor(1 / d + 1e-9) + 1, m = Math.floor(n * x + 1e-9) + 1, z = end > 0 ? 1 : at(1) * (1 - at(3)), s = mix(1, n, z), c = s * (x + d / 2), w = mix(1.1, 1.6, z);
    pic(g, [c - w, c + w, -1, 1], () => {
      g.line([[c - w, 0], [c + w, 0]], { c: 'soft', w: 2 }); for (let i = Math.floor(c - w); i <= c + w + 1; i++) { if (Math.abs(i - c) > w - 0.1) continue; g.line([[i, -0.22], [i, 0.22]], { c: 'ink', w: 2 }); g.text(String(i), [i, -0.42], { size: 13, c: 'soft' }); }
      g.line([[s * x, 0], [s * y, 0]], { c: 'yellow', w: 7, o: 0.9 * at(0) }); g.dot([s * x, 0], { c: 'blue', r: 6, o: at(0) }); g.dot([s * y, 0], { c: 'blue', r: 6, o: at(0) }); const h = Math.max(at(2), end); g.dot([(s * m) / n, 0], { c: 'green', r: 7, o: h });
    }, { h: 170 });
    const px = (t) => 14 + (186 * (t - c + w)) / w; hud(g); const lab = (t, a) => (z > 0.5 ? `n${t}` : t) + (a ?? ''); g.tex(lab('x'), [px(s * x) - 10, 62], { c: 'blue', o: at(0), align: 'right' }); g.tex(lab('y'), [px(s * y) + 10, 62], { c: 'blue', o: at(0), align: 'left' }); g.tex(z > 0.5 ? 'm' : '\\tfrac mn', [px((s * m) / n), 40], { c: 'green', o: Math.max(at(2), end) });
    row(g, 0, `n = ${n}:\\quad n(y - x) = ${n2(n * d)} > 1`, at(1), 'yellow'); row(g, 1, `m = ${m}:\\quad x < \\tfrac{${m}}{${n}} = ${n3(m / n)} < y`, Math.max(at(3), end), 'green'); row(g, 2, 'x - \\sqrt2 < q < y - \\sqrt2 \\ \\Rightarrow\\ x < q + \\sqrt2 < y', at(4) * (1 - end));
  } },
  '1.7': { title: 'How completeness makes a root', beats: [
    { say: 'Does a number with cube 5 exist? Look at $y = x^3$ and the height 5. We need the curve to have a point there.' },
    { say: 'Collect all $x > 0$ with $x^3 < 5$. The set is not empty, and it is bounded. By completeness it has a supremum $s$.' },
    { say: 'A tool: for $0 < x < y$ we have $y^3 - x^3 \\le 3y^2(y - x)$. So a small step along the axis changes the height only a little.', move: 4 },
    { say: 'Could $s^3$ be below 5? Then a small step $h$ to the right still keeps $(s + h)^3 < 5$. So $s$ would not be an upper bound.', move: 4 },
    { say: 'Could $s^3$ be above 5? Then a small step to the left keeps $(s - h)^3 > 5$. So $s - h$ would be a smaller upper bound.', move: 4 },
    { say: 'Both fail, so $s^3 = 5$. The same works for every power and every positive number, and $x < y$ gives $x^k < y^k$, so there is only one.' },
    { say: 'Place a wrong guess for $s$. The room in height gives a safe step $h$ in the right direction.' },
  ], controls: [slider('s', 'guess $s$', 1.2, 2.2, 0.02, 1.5)],
  draw(g, at, v) {
    const end = at(6), r = Math.cbrt(5), s = end > 0 ? mix(1.5, v.s, end) : at(4) > 0 ? mix(1.5, mix(1.95, r, at(5)), at(4)) : mix(r, 1.5, at(3)), F = (x) => x ** 3, low = F(s) < 5 - 1e-3, high = F(s) > 5 + 1e-3, h = low ? Math.min(0.5, (5 - F(s)) / (3 * (s + 0.5) ** 2)) : high ? (F(s) - 5) / (3 * s * s) : 0, show = Math.max(at(3) * (1 - at(5)), end), tool = at(2) * (1 - at(3)), y1 = mix(2.15, 1.35, at(2));
    pic(g, [0, 2.5, -0.8, 11], () => {
      g.axes({ step: 0, ystep: 0 }); g.plot(F, 0, 2.3, { c: 'blue', upto: at(0) }); g.line([[0, 5], [2.5, 5]], { c: 'yellow', w: 2, dash: true, o: at(0) }); g.line([[0, 0], [s, 0]], { c: 'green', w: 6, o: at(1) }); g.dot([s, 0], { c: 'green', r: 6, o: at(1) }); g.line([[s, 0], [s, F(s)]], { c: 'green', w: 1.5, dash: true, o: at(1) }); g.dot([s, F(s)], { c: 'green', r: 5, o: at(1) });
      if (tool > 0) { g.line([[1.1, F(1.1)], [y1, F(1.1)], [y1, F(y1)]], { c: 'red', w: 3, o: tool }); for (const x of [1.1, y1]) g.dot([x, F(x)], { c: 'red', r: 5, o: tool }); }
      const t = low ? s + h : s - h; if (h > 0) { g.dot([t, F(t)], { c: 'red', r: 5, o: show }); g.line([[t, 0], [t, F(t)]], { c: 'red', w: 1.5, dash: true, o: show }); g.line([[s, 0], [t, 0]], { c: 'red', w: 5, o: show }); }
    }, { h: 190 });
    hud(g); g.tex('5', [24, 96], { c: 'yellow', o: at(0) }); g.tex('s', [14 + 148.8 * s, 201], { c: 'green', o: at(1), size: 14 }); g.tex('y = x^3', [276, 40], { c: 'blue', o: at(0) });
    row(g, 0, end > 0 ? `s^3 = ${n2(F(s))}${low ? ' < 5' : high ? ' > 5' : ' = 5'}` : at(5) > 0 ? 's^3 = 5' : at(4) > 0 ? 's^3 > 5?' : 's^3 < 5?', Math.max(at(3), end), 'yellow'); row(g, 1, 'y^3 - x^3 \\le 3y^2(y - x)', at(2) * (1 - end)); row(g, 2, '(s + h)^3 \\le s^3 + 3(s + h)^2h < 5 \\text{ for small } h', at(3) * (1 - at(4)), 'red'); row(g, 2, '(s - h)^3 \\ge s^3 - 3s^2h > 5 \\text{ for small } h', at(4) * (1 - at(5)), 'red'); row(g, 1, h > 1e-3 ? `\\text{safe step } h = ${n3(h)}:\\quad ${low ? '(s + h)^3' : '(s - h)^3'} = ${n2(F(low ? s + h : s - h))}` : '\\text{no room on either side: this is } \\sqrt[3]{5}', end, 'red');
  } },
  '1.8': { title: 'Intervals inside intervals', beats: [
    { say: 'Closed intervals, each inside the one before: $[a_1, b_1] \\supset [a_2, b_2] \\supset \\dots$ Is there a point in all of them?', move: 4 },
    { say: 'Every left end lies left of every right end. To compare $a_m$ with $b_n$, look at the later interval: it lies inside both.' },
    { say: 'So the left ends are bounded above, by any $b_n$. By completeness they have a supremum $s$.' },
    { say: '$s$ is at least every $a_n$. And it is at most every $b_n$, since each $b_n$ is an upper bound. So $s$ is in every interval.' },
    { say: 'If the lengths shrink to 0, two common points would have no room to differ. So there is exactly one.' },
    { say: 'Remove the end points and it breaks. In $(0, \\frac1n)$ every positive number is thrown out sooner or later, and 0 was never in.', move: 4 },
    { say: 'Change how fast each end moves. What is left in the limit, a point or a whole interval?' },
  ], controls: [slider('a', 'left end stops at', 0.1, 0.5, 0.05, 0.45), slider('b', 'right end stops at', 0.5, 0.95, 0.05, 0.55)],
  draw(g, at, v) {
    const end = at(6), open = at(5) * (1 - end), A = mix(end > 0 ? v.a : mix(0.35, 0.5, at(4)), 0.08, open), B = mix(end > 0 ? v.b : mix(0.62, 0.5, at(4)), 0.08, open), a = (n) => A - (A - 0.05 * (1 - open) - 0.08 * open) / n, b = (n) => B + (0.95 - B) / n, N = 9;
    pic(g, [0, 1, -10.3, 0.2], () => {
      range(N, (i) => i + 1).forEach((n) => seg(g, a(n), b(n), -n, { c: 'blue', w: 5, o: clamp(at(0) * N * 1.2 - n + 1), open: open > 0.5 }));
      g.line(range(N, (i) => [a(i + 1), -(i + 1)]), { c: 'green', w: 1.5, o: at(1) }); g.line(range(N, (i) => [b(i + 1), -(i + 1)]), { c: 'yellow', w: 1.5, o: at(1) });
      g.line([[A, 0], [A, -10.2]], { c: 'green', w: 2.5, dash: true, o: at(2) }); g.line([[B, 0], [B, -10.2]], { c: 'yellow', w: 2.5, dash: true, o: at(3) * (B - A > 0.01 ? 1 : 0) * (1 - open) });
    }, { h: 190 });
    row(g, 0, 'a_m \\le b_n \\text{ for all } m, n', at(1) * (1 - open)); row(g, 1, 'a_n \\le s \\le b_n \\text{ for all } n', at(3) * (1 - open), 'green'); row(g, 0, '(0, \\tfrac1n):\\ \\text{nothing is in all of them}', open, 'red'); row(g, 2, B - A > 0.01 ? `\\text{common part: } [${n2(A)}, ${n2(B)}]` : `\\text{common part: the point } ${n2(A)}`, end, 'yellow');
  } },
  '1.9': { title: 'A number made of rationals', beats: [
    { say: 'Suppose only the rationals exist. How could we make $\\sqrt2$? Cut the rational line at the gap and keep the left part.' },
    { say: 'That set of rationals is called a cut: not empty, not everything, closed downwards, and with no greatest element.' },
    { say: 'Now declare that the cut is the number. Rational numbers have cuts too: all rationals below $\\frac12$ play the part of $\\frac12$.', move: 4 },
    { say: 'Order is inclusion. The larger number is the larger set.' },
    { say: 'Take many cuts, all inside one big cut. Their union is again a cut, and the smallest one that contains them all.', move: 4 },
    { say: 'So a bounded set of numbers has a supremum, and it is simply the union. Completeness is no longer an axiom: it has been built.' },
    { say: 'Sums: add every element of one cut to every element of the other. The sums form a cut again, and the edges add.' },
    { say: 'Products of positive cuts: all $pq$ with $p, q > 0$, and every $q \\le 0$. Sign rules do the rest. The field axioms carry over from $\\mathbb Q$. Move the edges.' },
  ], controls: [slider('a', 'edge of $\\alpha$', -1, 1.4, 0.05, 0.5), slider('b', 'edge of $\\beta$', -1, 1.4, 0.05, 0.7)],
  draw(g, at, v) {
    const end = at(6), H = [-1.5, 3], ticks = range(41, (i) => -1.5 + (4.5 * i) / 40), cut = (e, y, c, o) => { if (o <= 0) return; g.line([[H[0], y], [H[1], y]], { c: 'faint', w: 2, o }); g.line([[H[0], y], [e, y]], { c, w: 6, o }); g.dot([e, y], { c: 'back', r: 5, o }); g.dot([e, y], { c, r: 5, ring: true, o }); };
    pic(g, [H[0], H[1], 0, 4], () => {
      const o = 1 - end, many = at(4) * o; cut(mix(3, Math.SQRT2, at(0)), 3.2, 'blue', o); if (at(1) > 0 && many < 1) ticks.filter((x) => x < Math.SQRT2).forEach((x, i) => g.line([[x, 3.35], [x, 3.6]], { c: 'blue', w: 1.5, o: o * clamp(at(1) * 40 - i) * (1 - many) })); cut(0.5, 2.1, 'green', o * at(2) * (1 - many)); g.poly([[H[0], 2.1], [0.5, 2.1], [0.5, 3.2], [H[0], 3.2]], { c: 'green', w: 0, fill: 0.2, o: at(3) * (1 - many) * o });
      range(5).forEach((i) => cut(Math.SQRT2 - 1.8 / (i + 1.6), 2.65 - i * 0.42, 'yellow', many * during(at(4), i / 7, (i + 2) / 7))); if (at(5) > 0) g.line([[Math.SQRT2, 0.4], [Math.SQRT2, 3.2]], { c: 'blue', w: 1.5, dash: true, o: at(5) * o });
      cut(v.a, 3.2, 'blue', end); cut(v.b, 2.1, 'green', end); cut(v.a + v.b, 1.25, 'yellow', end); cut(v.a * v.b, 0.4, 'pink', at(7));
    }, { h: 190 });
    hud(g); g.tex('\\sqrt2', [14 + 82.7 * (Math.SQRT2 + 1.5) + 20, 34], { c: 'blue', o: at(0) * (1 - end) }); g.tex('\\tfrac12', [14 + 82.7 * 2 + 18, 94], { c: 'green', o: at(2) * (1 - at(4)) });
    row(g, 0, end > 0 ? `\\alpha = \\{q < ${n2(v.a)}\\},\\quad \\beta = \\{q < ${n2(v.b)}\\}` : '\\alpha \\le \\beta \\iff \\alpha \\subset \\beta', Math.max(at(3), end)); row(g, 1, end > 0 ? `\\alpha + \\beta = \\{q < ${n2(v.a + v.b)}\\}` : '\\sup = \\text{the union of the cuts}', Math.max(at(5), end), 'yellow'); row(g, 2, `\\alpha\\beta = \\{q < ${n4(v.a * v.b)}\\}`, at(7), 'pink');
  } },
  '1.10': { title: 'A number made of sequences', beats: [
    { say: 'A second way to build the reals. Rational approximations $1, 1.4, 1.41, 1.414, \\dots$ crowd together, though no rational is their limit.', move: 4 },
    { say: 'Such a sequence is called Cauchy: its terms get and stay close to each other. That can be said using rationals only.' },
    { say: 'Another sequence, from above, closes in on the same place. The difference between the two tends to 0.', move: 4 },
    { say: 'So call the two equivalent, and let the number be the whole class. A real number is all the ways to approach one place.' },
    { say: 'Multiply term by term. Is the class of the product the same for other choices? $xy - x\'y\' = (x - x\')y + x\'(y - y\')$.' },
    { say: 'Each part is something tending to 0 times something bounded. So the product depends only on the classes.' },
    { say: 'Two complete ordered fields share the rationals. Match points with the same rationals below them. This keeps order, sums and products (not checked here). So there is only one real line.' },
    { say: 'Choose two speeds. The sequences differ in every term, and still name the same number.' },
  ], controls: [slider('r', 'first ratio', -0.9, 0.9, 0.05, 0.5), slider('q', 'second ratio', -0.9, 0.9, 0.05, -0.7)],
  draw(g, at, v) {
    const end = at(7), L = Math.SQRT2, x = (n) => (end > 0.5 ? L - 0.41 * v.r ** (n - 1) : Math.floor(L * 10 ** (n - 1)) / 10 ** (n - 1)), y = (n) => (end > 0.5 ? L + 0.45 * v.q ** (n - 1) : L + 0.5 / n ** 1.3), N = 12;
    pic(g, [0, N + 1, 0.8, 2.1], () => {
      g.line([[0, L], [N + 1, L]], { c: 'soft', w: 1.5, dash: true, o: 0.6 * at(0) }); range(N, (i) => i + 1).forEach((n) => { g.dot([n, x(n)], { c: 'blue', r: 5, o: clamp(at(0) * N - n + 1.5) }); g.dot([n, y(n)], { c: 'green', r: 5, o: clamp(at(2) * N - n + 1.5) }); g.line([[n, x(n)], [n, y(n)]], { c: 'red', w: 2, o: 0.8 * at(3) * clamp(at(2) * N - n + 1) }); });
      const b = at(1) * (1 - at(2)); if (b > 0) g.rect(3.5, L - 0.05, 9, 0.1, { c: 'yellow', w: 1, fill: 0.2, o: b });
    }, { h: 176 });
    row(g, 0, 'x_n - x\'_n \\to 0', at(3) * (1 - at(6)), 'red'); row(g, 1, '|x_ny_n - x\'_ny\'_n| \\le K|x_n - x\'_n| + L|y_n - y\'_n|', at(4) * (1 - at(6))); row(g, 2, '\\text{the right side tends to 0}', at(5) * (1 - at(6)), 'yellow');
    row(g, 0, 'x \\mapsto \\sup\\{q \\in \\mathbb Q : q < x\\}', at(6) * (1 - end)); row(g, 1, '\\text{one complete ordered field, up to names}', at(6) * (1 - end), 'yellow'); row(g, 0, `x_6 - y_6 = ${n3(x(6) - y(6))},\\quad x_{12} - y_{12} = ${n4(x(12) - y(12))}`, end, 'red'); row(g, 1, '\\text{same class, same number}', end, 'yellow');
  } },
  '1.11': { title: 'Listing what seems too much to list', beats: [
    { say: 'Infinitely many sets $A_1, A_2, \\dots$, each with its elements in a list. Can all of them go into one list?' },
    { say: 'Row by row is hopeless: the first row never ends. But every diagonal is finite.', move: 4 },
    { say: 'Follow the diagonals one after another. Every element is reached after finitely many steps. So the union is countable.', move: 5 },
    { say: 'With $\\frac{i}{j}$ in the square this lists the positive rationals, once repeats are left out.' },
    { say: 'Polynomials with whole coefficients: give each a height, its degree plus the sizes of its coefficients. Each height has finitely many.' },
    { say: 'Each has finitely many roots. So all roots together, the algebraic numbers, are a countable union of finite sets: countable.' },
    { say: 'One quiet assumption: for every row we chose a list, infinitely many choices at once. That is the axiom of countable choice.' },
    { say: 'Choose a cell. Its position in the list is always finite, however far out it lies.' },
  ], controls: [slider('i', 'row', 1, 6, 1, 2, n0), slider('j', 'column', 1, 9, 1, 3, n0)],
  draw(g, at, v) {
    const end = at(7), R = 6, C = 9, X = (j) => 34 + 40 * (j - 1), Y = (i) => 26 + 31 * (i - 1), pos = (i, j) => ((i + j - 2) * (i + j - 1)) / 2 + i, all = []; for (let s = 2; s <= R + C; s++) for (let i = 1; i < s; i++) if (i <= R && s - i <= C) all.push([i, s - i]);
    const reached = Math.max(at(2) * 28, end > 0 ? pos(v.i, v.j) : 0), poly = at(4) * (1 - at(6)) * (1 - end); hud(g);
    for (let i = 1; i <= R; i++) for (let j = 1; j <= C; j++) { const p = pos(i, j), on = p <= reached, o = (1 - poly) * clamp(at(0) * 14 - i - j + 3), me = end > 0 && i === v.i && j === v.j; const f = at(3), s = { size: 13, mono: true, c: me ? 'yellow' : on ? 'green' : 'soft', bold: me }; if (f < 0.5) g.text(on ? String(p) : '·', [X(j), Y(i)], { ...s, o: o * (1 - 2 * f) }); else g.text(`${i}/${j}`, [X(j), Y(i)], { ...s, o: o * (2 * f - 1) }); }
    const d = at(1) * (1 - at(2)); if (d > 0) range(4, (s) => s + 2).forEach((s) => g.line([[X(s) - 6, Y(1) - 12], [X(1) - 14, Y(s)]], { c: 'yellow', w: 1.5, o: d, upto: d }));
    if (poly > 0) [['2', 'x'], ['3', '2x,\\ x \\pm 1,\\ x^2'], ['4', '3x,\\ 2x \\pm 1,\\ x \\pm 2,\\ 2x^2,\\ x^2 \\pm x,\\ \\dots'], ['5', '\\text{again finitely many}']].forEach(([h, s], i) => { const o = poly * during(at(4), i / 5, (i + 2) / 5); g.tex(`h = ${h}`, [24, 40 + 38 * i], { align: 'left', c: 'yellow', o }); g.tex(s, [96, 40 + 38 * i], { align: 'left', o }); });
    row(g, 0, 'A_1 \\cup A_2 \\cup \\dots \\text{ is countable}', at(2) * (1 - poly) * (1 - end), 'green'); row(g, 0, '\\text{degree } d \\Rightarrow \\text{at most } d \\text{ roots}', at(5) * poly, 'green'); row(g, 1, '\\text{for every } i \\text{ choose a list of } A_i', at(6) * (1 - end), 'yellow'); row(g, 0, `(i, j) = (${n0(v.i)}, ${n0(v.j)}) \\text{ is number } ${pos(v.i, v.j)}`, end, 'yellow'); row(g, 1, '\\tfrac12(i + j - 2)(i + j - 1) + i', end);
  } },
  '1.12': { title: 'Every list of reals misses one', beats: [
    { say: 'Let $x_1, x_2, x_3, \\dots$ be any list of real numbers. We shall find a number that is not in it.' },
    { say: 'Cut an interval into three closed thirds. The point $x_1$ cannot lie in all three. Keep a third that avoids it.', move: 4 },
    { say: 'Cut that third in three, and keep a part that avoids $x_2$. Go on for ever.', move: 5 },
    { say: 'Nested closed intervals have a common point $p$. It differs from $x_n$, because interval $n$ was chosen to avoid $x_n$. So the list missed $p$.' },
    { say: 'The same in digits. Go down the diagonal: for a 4 write 5, for anything else 4. The new row differs from row $n$ in place $n$. Without 0 and 9, no number has a second expansion.', move: 5 },
    { say: 'Try it on a list of all rationals: the new number need not be rational. So nothing is proved about them. They can be listed.' },
    { say: 'Move the first points of the list. The interval always slips away, and what is left is never one of them.' },
  ], controls: [slider('a', '$x_1$', 0, 1, 0.01, 0.2), slider('b', '$x_2$', 0, 1, 0.01, 0.55), slider('c', '$x_3$', 0, 1, 0.01, 0.47)],
  draw(g, at, v) {
    const end = at(6), dig = at(4) * (1 - end), xs = end > 0 ? [v.a, v.b, v.c, 0.5, 0.41] : [0.2, 0.5, 0.47, 0.5, 0.41], I = [[0, 1]]; xs.forEach((x) => { const [a, b] = I.at(-1), h = (b - a) / 3, k = [1, 2, 0].find((j) => x < a + j * h - 1e-9 || x > a + (j + 1) * h + 1e-9); I.push([a + k * h, a + (k + 1) * h]); });
    if (dig < 1) pic(g, [-0.03, 1.03, -5.6, 0.7], () => { const o = 1 - dig; range(4).forEach((i) => { const t = i === 0 ? 1 : i === 1 ? at(1) : clamp(at(2) * 2.4 - (i - 2)); if (t <= 0) return; const [a, b] = I[i]; g.line([[0, -i * 1.6], [1, -i * 1.6]], { c: 'faint', w: 2, o }); seg(g, mix(I[Math.max(0, i - 1)][0], a, t), mix(I[Math.max(0, i - 1)][1], b, t), -i * 1.6, { c: 'blue', o: o * t }); if (i < 3) g.dot([xs[i], -(i + 1) * 1.6], { c: 'red', r: 5, o: o * (i === 0 ? Math.max(at(0), 0) : clamp(at(2) * 2.4 - (i - 1))) }); if (i < 3) g.tex(`x_${i + 1}`, [xs[i], -(i + 1) * 1.6 + 0.75], { c: 'red', size: 13, o: o * (i === 0 ? at(0) : clamp(at(2) * 2.4 - (i - 1))) }); }); g.line([[(I[4][0] + I[4][1]) / 2, 0.5], [(I[4][0] + I[4][1]) / 2, -5.5]], { c: 'yellow', w: 2, dash: true, o: o * at(3) }); }, { h: 190 });
    if (dig > 0) { const D = ['3141592', '7182818', '5000000', '4142135', '3333333', '1428571', '6180339']; hud(g); D.forEach((s, i) => { word(g, `x${i + 1} = 0.`, 44, 24 + 24 * i, { mono: true, size: 13, c: 'soft', o: dig }); [...s].forEach((d, j) => word(g, d, 126 + 24 * j, 24 + 24 * i, { mono: true, size: 14, o: dig, c: i === j && at(4) * 8 > i ? 'red' : 'ink', bold: i === j })); }); word(g, 'new = 0.', 44, 200, { mono: true, size: 13, c: 'yellow', o: dig }); D.forEach((s, i) => word(g, s[i] === '4' ? '5' : '4', 126 + 24 * i, 200, { mono: true, size: 14, bold: true, c: 'yellow', o: dig * clamp(at(4) * 8 - i) })); }
    row(g, 0, 'p \\in I_n,\\quad x_n \\notin I_n \\ \\Rightarrow\\ p \\ne x_n', at(3) * (1 - dig), 'yellow'); row(g, 0, '\\text{digit } n \\text{ of the new number is not digit } n \\text{ of } x_n', dig, 'yellow', 14); row(g, 1, '\\text{over } \\mathbb Q:\\ \\text{the new number may be irrational}', at(5) * (1 - end), 'red'); const p = (I[5][0] + I[5][1]) / 2; row(g, 1, `p \\approx ${n3(p)}`, end);
  } },
  '1.13': { title: 'There are always more subsets', beats: [
    { say: 'Any set, finite or not, here five points. Suppose each element $a$ is sent to a subset $f(a)$. Row $a$ shows which elements are in $f(a)$.' },
    { say: 'Look at the diagonal: is $a$ in its own set $f(a)$? Some are, some are not.' },
    { say: 'Collect those that are not: $B = \\{a : a \\notin f(a)\\}$. That is the diagonal with every answer turned round.', move: 4 },
    { say: '$B$ is not in row 1, as they differ at 1. Not in row 2, as they differ at 2. It is in no row at all.', move: 4 },
    { say: 'So no map from a set to its subsets reaches them all. The set of subsets is always larger, even for infinite sets.' },
    { say: 'Apply it to $\\mathbb N$, then to the set of subsets, then again. There is no largest infinity.' },
    { say: 'Turn answers on the diagonal. $B$ changes too, and always escapes.' },
  ], controls: [slider('k', 'pattern', 0, 31, 1, 13, n0)],
  draw(g, at, v) {
    const end = at(6), base = ['11010', '01100', '10010', '00111', '10100'], k = Math.round(v.k), f = (i, j) => (end > 0.5 && i === j ? (k >> i) & 1 : Number(base[i][j])), S = 28, X = (j) => 104 + S * j, Y = (i) => 40 + S * i; hud(g);
    range(5).forEach((i) => { g.text(String(i + 1), [X(i), 20], { size: 13, c: 'soft', o: at(0) }); g.tex(`f(${i + 1})`, [70, Y(i)], { size: 13, c: 'soft', o: at(0) }); range(5).forEach((j) => { const on = f(i, j), o = clamp(at(0) * 9 - i - j + 1); g.rect(X(j) - 12, Y(i) - 12, 24, 24, { c: i === j && at(1) > 0 ? 'red' : 'soft', w: i === j ? 1 + 2 * at(1) : 1, fill: on ? 0.55 : 0.04, o }); }); });
    range(5).forEach((j) => g.rect(X(j) - 14, Y(j) - 14, 28, 28, { c: 'red', w: 2, fill: 0, o: clamp(at(1) * 6 - j) }));
    const t = at(2); range(5).forEach((j) => { const on = 1 - f(j, j); g.rect(X(j) - 12, mix(Y(j), 192, t) - 12, 24, 24, { c: 'yellow', w: 2, fill: on ? 0.7 : 0.05, o: t }); }); g.tex('B', [70, 192], { c: 'yellow', o: t });
    const hit = at(3) * 5; if (hit > 0) range(5).forEach((i) => g.text('differs', [282, Y(i)], { size: 13, c: 'yellow', o: clamp(hit - i) })), range(5).forEach((i) => g.line([[X(4) + 18, Y(i)], [254, Y(i)]], { c: 'yellow', w: 1, dash: true, o: 0.6 * clamp(hit - i) }));
    row(g, 0, 'B = \\{a : a \\notin f(a)\\}', t * (1 - end) * (1 - 0), 'yellow'); row(g, 1, '|A| < |\\mathcal P(A)|', at(4)); row(g, 2, '|\\mathbb N| < |\\mathcal P(\\mathbb N)| < |\\mathcal P(\\mathcal P(\\mathbb N))| < \\dots', at(5)); row(g, 0, `B = \\{${range(5).filter((j) => !f(j, j)).map((j) => j + 1).join(', ')}\\}`, end, 'yellow');
  } },
  '1.14': { title: 'Two injections make a bijection', beats: [
    { say: 'Two sets and two one to one maps: $f$ from left to right, $g$ from right to left. Neither needs to be onto. Is there a perfect pairing?' },
    { say: 'Follow the arrows. As both maps are one to one, no two arrows meet, so everything falls into separate chains.', move: 4 },
    { say: 'Trace each chain back. It starts on the left, or on the right, or never starts at all.' },
    { say: 'A chain that starts on the left: pair along $f$. Each left element takes the one it points to, and nothing on the right is left over.' },
    { say: 'A chain that starts on the right: there $f$ would miss the first element. Pair along $g$ instead.', move: 4 },
    { say: 'Chains without a start work with $f$. Put together, all chains give a bijection. This is the Schröder-Bernstein theorem.' },
    { say: 'Here is $f(x) = cx$ between $[0, 1]$ and $[0, 1)$, with $g(x) = x$. Which points must be paired differently?' },
  ], controls: [slider('c', '$c$', 0.3, 0.9, 0.05, 0.5)],
  draw(g, at, v) {
    const end = at(6), L = 120, R = 280, o = 1 - end, Y = (i) => 28 + 24 * i; hud(g); // two chains: rows 0..3 start on the left, rows 4..7 start on the right
    if (o > 0) { range(8).forEach((i) => { const c2 = i > 3, k = c2 ? i - 4 : i, y = Y(i), lo = o * at(0); g.dot([L, y], { c: 'blue', r: 5, o: lo }); g.dot([R, y], { c: 'green', r: 5, o: lo }); const pf = c2 ? at(4) : 0, gf = !c2 ? at(3) : 0;
      if (!c2) { g.arrow([L + 8, y], [R - 8, y], { c: 'blue', w: mix(2, 4, at(3)), upto: at(1), o }); if (k < 3) g.arrow([R - 8, y + 2], [L + 8, Y(i + 1) - 2], { c: 'green', w: 2, upto: at(1), o: o * (1 - 0.75 * gf) }); }
      else { g.arrow([R - 8, y], [L + 8, y], { c: 'green', w: mix(2, 4, at(4)), upto: at(1), o }); if (k < 3) g.arrow([L + 8, y + 2], [R - 8, Y(i + 1) - 2], { c: 'blue', w: 2, upto: at(1), o: o * (1 - 0.75 * pf) }); } });
      g.dot([L, Y(0)], { c: 'yellow', r: 9, ring: true, o: o * at(2) }); g.dot([R, Y(4)], { c: 'yellow', r: 9, ring: true, o: o * at(2) }); g.tex('A', [L - 40, 110], { c: 'blue', size: 20, o: o * at(0) }); g.tex('B', [R + 40, 74], { c: 'green', size: 20, o: o * at(0) }); word(g, 'starts left', 20, Y(0), { c: 'yellow', size: 12, o: o * at(2) }); word(g, 'starts right', 380, Y(4), { c: 'yellow', size: 12, align: 'right', o: o * at(2) }); }
    if (end > 0) { const X = (x) => 40 + 320 * x; for (const [y, c] of [[60, 'blue'], [150, 'green']]) { g.line([[X(0), y], [X(1), y]], { c, w: 5, o: end }); } g.dot([X(1), 60], { c: 'blue', r: 6, o: end }); g.dot([X(1), 150], { c: 'back', r: 6, o: end }); g.dot([X(1), 150], { c: 'green', r: 6, ring: true, o: end }); let p = 1; range(7).forEach(() => { const q = p * v.c; g.arrow([X(p), 66], [X(q), 144], { c: 'yellow', w: 2.5, o: end }); g.dot([X(p), 60], { c: 'yellow', r: 4.5, o: end }); p = q; }); for (const x of [0.05, 0.22, 0.4, 0.62, 0.8]) g.arrow([X(x), 66], [X(x), 144], { c: 'soft', w: 1.5, o: end * 0.7 }); }
    row(g, 0, '\\text{starts in } A:\\ a \\mapsto f(a)', at(3) * o, 'blue'); row(g, 1, '\\text{starts in } B:\\ a \\mapsto g^{-1}(a)', at(4) * o, 'green'); row(g, 2, '\\text{no start}:\\ a \\mapsto f(a)', at(5) * o); row(g, 0, `\\text{only } 1,\\ ${n2(v.c)},\\ ${n2(v.c ** 2)},\\ ${n3(v.c ** 3)}, \\dots \\text{ move}`, end, 'yellow'); row(g, 1, '\\text{every other point stays where it is}', end);
  } },
  '1.15': { title: 'Who moves second knows more', beats: [
    { say: 'A table of heights. One player picks a row and wants a high number, the other picks a column and wants a low one.' },
    { say: 'If the row is chosen first, the opponent answers with the least entry of that row. The best row then gives $\\max\\min$.', move: 4 },
    { say: 'If the column is chosen first, the answer is the greatest entry of that column. The best column gives $\\min\\max$.', move: 4 },
    { say: 'Compare: for any row and any column, the least of the row is at most the entry where they cross, and that is at most the greatest of the column.' },
    { say: 'So every row minimum is below every column maximum, and $\\sup_x\\inf_y f \\le \\inf_y\\sup_x f$, for any function at all.' },
    { say: 'The gap can be real. Equality holds when some entry is least in its row and greatest in its column: a saddle.' },
    { say: 'Change one entry. When do the two numbers meet?' },
  ], controls: [slider('t', 'top left entry', -9, 9, 1, 7, n0)],
  draw(g, at, v) {
    const end = at(6), M = [[end > 0.5 ? Math.round(v.t) : 3, -4, 6], [1, 7, 4], [-2, 5, 0]], mn = M.map((r) => Math.min(...r)), mx = range(3, (j) => Math.max(...M.map((r) => r[j]))), a = Math.max(...mn), b = Math.min(...mx), X = (j) => 110 + 62 * j, Y = (i) => 44 + 42 * i, s = (x) => String(x).replace('-', '−'); hud(g);
    range(3).forEach((i) => range(3).forEach((j) => { const o = clamp(at(0) * 6 - i - j + 1); g.rect(X(j) - 28, Y(i) - 18, 56, 36, { c: 'soft', w: 1, fill: 0.08, o }); g.text(s(M[i][j]), [X(j), Y(i)], { size: 17, o, bold: (at(1) > 0 && at(2) === 0 && M[i][j] === mn[i]) || (at(2) > 0 && !end && M[i][j] === mx[j]), c: at(3) > 0 && !end && i === 1 && j === 0 ? 'yellow' : 'ink' }); }));
    range(3).forEach((i) => g.text(s(mn[i]), [X(3) + 4, Y(i)], { size: 17, c: 'blue', bold: mn[i] === a, o: clamp(at(1) * 4 - i) })); range(3).forEach((j) => g.text(s(mx[j]), [X(j), Y(3) - 2], { size: 17, c: 'red', bold: mx[j] === b, o: clamp(at(2) * 4 - j) })); word(g, 'least in row', 330, 18, { c: 'blue', size: 12, align: 'center', o: at(1) }); word(g, 'greatest\nin column', 48, Y(3) - 2, { c: 'red', size: 12, align: 'center', o: at(2) });
    if (at(3) > 0 && at(4) < 1 && !end) { g.line([[X(0) - 34, Y(1)], [X(3) - 16, Y(1)]], { c: 'blue', w: 2, dash: true, o: at(3) * (1 - at(4)) * 0.7 }); }
    const z = end > 0.5 ? range(9).find((k) => { const i = Math.floor(k / 3), j = k % 3; return M[i][j] === mn[i] && M[i][j] === mx[j]; }) : undefined; if (z !== undefined) g.rect(X(z % 3) - 30, Y(Math.floor(z / 3)) - 20, 60, 40, { c: 'yellow', w: 3, fill: 0.1 });
    g.rect(X(0) - 30, Y(1) - 20, 60, 40, { c: 'yellow', w: 3, fill: 0.1, o: at(5) * (1 - end) }); word(g, '1 is least in its row, but not greatest in its column', 200, 204, { align: 'center', size: 12, c: 'yellow', o: at(5) * (1 - end) });
    row(g, 0, `\\max\\min = ${a}`, at(1), 'blue'); rowR(g, 0, `\\min\\max = ${b}`, at(2), 'red'); row(g, 1, '\\inf_y f(x_0, y) \\le f(x_0, y_0) \\le \\sup_x f(x, y_0)', at(3) * (1 - end)); row(g, 2, '\\sup_x\\inf_y f \\le \\inf_y\\sup_x f', at(4), 'yellow'); row(g, 1, z === undefined ? '\\text{no saddle: a gap remains}' : '\\text{a saddle: the two agree}', end);
  } },
  '1.16': { title: 'One axiom, three faces', beats: [
    { say: 'The supremum axiom gave us two tools: increasing bounded sequences converge, and nested closed intervals meet. Can either one replace it?' },
    { say: 'An increasing sequence, bounded by $M$. Halve the interval up to $M$, and keep the upper half if it contains a term, otherwise the lower.', move: 5 },
    { say: 'Each interval kept contains all later terms. The intervals are nested, so they meet in some point $p$.' },
    { say: 'Now Archimedes enters: the lengths halve each time and get below every $\\varepsilon$. So the terms are within $\\varepsilon$ of $p$, and the sequence converges.' },
    { say: 'In a field with infinitely small elements, halving never gets below those. In some such fields nested intervals always meet, and suprema still fail. That is not proved here.' },
    { say: 'And a supremum comes back from halving too: keep an upper bound on the right, and a point that is no bound on the left.' },
    { say: 'Choose the sequence’s limit and the number of halvings. The interval always closes on the limit.' },
  ], controls: [slider('p', 'limit', 0.3, 0.95, 0.01, 0.55), slider('k', 'halvings', 0, 9, 1, 4, n0)],
  draw(g, at, v) {
    const end = at(6), p = mix(0.7, v.p, end), term = (n) => p - 0.55 * 0.72 ** n, I = [[term(0), 1]], K = 8; range(9).forEach(() => { const [a, b] = I.at(-1), m = (a + b) / 2; I.push(p > m ? [m, b] : [a, m]); });
    const lo = -0.3 * end; pic(g, [lo, 1.05, -8.6, 1], () => {
      range(30).forEach((n) => g.dot([term(n), 0.4], { c: 'blue', r: 4, o: clamp(at(0) * 30 - n) })); g.line([[1, 0.8], [1, 0]], { c: 'green', w: 3, o: at(0) });
      const shown = end > 0 ? v.k : at(1) * 7; range(K).forEach((i) => seg(g, ...I[i], -i - 0.6, { c: 'yellow', w: 4, o: clamp(shown - i + 1) * (at(1) > 0 ? 1 : 0) })); g.line([[p, 1], [p, -8.5]], { c: 'red', w: 2, dash: true, o: at(2) });
    }, { h: 186 });
    const k = end > 0 ? Math.round(v.k) : 7, len = (1 - term(0)) / 2 ** k; hud(g); g.tex('M', [(372 * (1 - lo)) / (1.05 - lo), 34], { c: 'green', o: at(0) }); row(g, 0, '\\text{terms} \\in I_k \\text{ from some point on},\\quad p \\in I_k', at(2)); row(g, 1, `\\text{length after } ${k} \\text{ halvings: } ${n4(len)}`, at(3), 'yellow'); row(g, 2, '\\text{nested intervals} + \\text{Archimedes} \\iff \\text{completeness}', at(5) * (1 - end) + end, 'green', 14); if (at(4) > 0 && at(5) < 1) row(g, 2, '\\text{without Archimedes, } (M - x_1)2^{-k} \\text{ may stay large}', at(4) * (1 - at(5)), 'red', 14);
  } },
};
