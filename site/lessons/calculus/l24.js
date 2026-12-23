// Chapter 24: a fraction as a sum of single blow-ups, a sector and a triangle under a circle, and waves whose products cancel.
import { mix, slider, range, n1, n2, n0, hud, PI } from './lib.js';

const cut = (f, a, b, poles, lo, hi) => { const at = [a, ...poles.filter((p) => p > a && p < b).sort((x, y) => x - y), b]; return at.slice(1).map((z, i) => range(141, (k) => { const x = at[i] + 0.004 + ((z - at[i] - 0.008) * k) / 140; return [x, f(x)]; }).filter(([, y]) => y > lo && y < hi)).filter((c) => c.length > 1); };

export default {
  24: {
    title: 'One curve, made of single blow-ups',
    beats: [
      { say: 'This fraction has two factors below, so it blows up in two places. Nothing on our list integrates it as it stands.' },
      { say: 'Here is $\\frac{A}{x+1}$ alone. It blows up at $-1$, and nowhere else.' },
      { say: 'And here is $\\frac{B}{x-2}$, which blows up only at 2. Each one integrates to a logarithm.' },
      { say: 'Add the two heights at every $x$. The sum is the first curve, exactly.' },
      { say: 'Go close to $x = 2$. The other piece is an ordinary number there, so $B$ alone sets how the curve blows up. That is why one constant can be read off at each root.' },
      { say: 'Choose $A$ and $B$. When does the curve cross the axis between the two walls, and when does it never cross at all?' },
    ],
    controls: [slider('A', 'A', -3, 3, 0.1, 1.5, n1), slider('B', 'B', -3, 3, 0.1, 1, n1)],
    draw(g, at, v) {
      const end = at(5), A = mix(1.5, v.A, end), B = mix(1, v.B, end), z = Math.max(0, at(4) - end), Y = mix(6, 14, z), x0 = mix(-4, 1.35, z), x1 = mix(5, 2.65, z), p = (x) => A / (x + 1), q = (x) => B / (x - 2), s = (x) => p(x) + q(x), pr = 1 - 0.55 * Math.max(at(3), 0);
      g.panel([20, 14, 360, 236], [x0, x1, -Y, Y], () => {
        g.line([[x0, 0], [x1, 0]], { c: 'soft', w: 1.5 }); if (x0 < -1) g.line([[-1, -Y], [-1, Y]], { c: 'soft', w: 1, dash: true }); g.line([[2, -Y], [2, Y]], { c: 'soft', w: 1, dash: true });
        cut(p, x0, x1, [-1], -Y, Y).forEach((c) => g.line(c, { c: 'green', w: 2.5, o: at(1) * (z > 0 ? 1 : pr) })); cut(q, x0, x1, [2], -Y, Y).forEach((c) => g.line(c, { c: 'red', w: 2.5, o: at(2) * (z > 0 ? 1 : pr) }));
        cut(s, x0, x1, [-1, 2], -Y, Y).forEach((c) => g.line(c, { c: 'blue', w: 3.5, upto: at(0), o: at(1) > 0 && at(3) < 1 ? mix(1, 0.3, at(1)) + 0.7 * at(3) : 1 }));
        const x = mix(-0.6, 1.2, at(3)), o = at(3) * (1 - at(4)); g.line([[x, 0], [x, p(x)]], { c: 'green', w: 4, o }); g.line([[x, p(x)], [x, s(x)]], { c: 'red', w: 4, o }); g.dot([x, s(x)], { c: 'blue', r: 6, o });
      });
      hud(g); g.tex('\\frac{A}{x+1}', [60, 276], { size: 15, c: 'green', o: at(1) }); g.text('+', [96, 276], { size: 15, o: at(2) }); g.tex('\\frac{B}{x-2}', [134, 276], { size: 15, c: 'red', o: at(2) });
      g.text(`A = ${n1(A)}   B = ${n1(B)}`, [384, 276], { align: 'right', size: 14, bold: true, c: 'yellow', o: at(1) });
    },
  },
  '24.1': {
    title: 'The arcsine is an angle in the picture',
    beats: [
      { say: 'The curve $y = \\sqrt{a^2 - x^2}$ is an arc of a circle. We want the area under it from 0 to $x$.' },
      { say: 'Draw the radius to the end of the arc. It cuts the region in two.' },
      { say: 'Below it is a right triangle with legs $x$ and $\\sqrt{a^2 - x^2}$. Its area is half their product.' },
      { say: 'Above it is a slice of the disc, with angle $\\theta$. Its area is $\\frac12 a^2\\theta$.' },
      { say: 'In the triangle, $\\sin\\theta = \\frac{x}{a}$. So $\\theta$ is $\\arcsin\\frac{x}{a}$, and that is where the arcsine in the answer comes from.' },
      { say: 'Move $x$ along. Which of the two parts grows at first, and what is left of each when $x$ reaches $a$?' },
    ],
    controls: [slider('x', 'x / a', 0, 1, 0.01, 0.6, n2)],
    draw(g, at, v) {
      const end = at(5), x = mix(0.64 * Math.min(1, 0.3 + 0.7 * at(0)), v.x, end), y = Math.sqrt(Math.max(0, 1 - x * x)), th = Math.asin(Math.min(1, x)), arc = range(61, (i) => { const t = (th * i) / 60; return [Math.sin(t), Math.cos(t)]; }), tri = at(2), sec = at(3);
      g.panel([40, 16, 236, 236], [-0.04, 1.1, -0.04, 1.1], () => {
        g.poly([[0, 0], ...arc, [x, 0]], { c: 'blue', w: 0, fill: 0.35 * (1 - 0.9 * Math.max(tri, sec)) });
        g.poly([[0, 0], [x, 0], [x, y]], { c: 'yellow', w: 1.5, fill: 0.45, o: tri }); g.poly([[0, 0], ...arc], { c: 'green', w: 1.5, fill: 0.45, o: sec });
        g.line([[0, 1.08], [0, 0], [1.08, 0]], { c: 'soft', w: 1.5 }); g.line(range(91, (i) => [Math.sin((PI / 180) * i), Math.cos((PI / 180) * i)]), { c: 'blue', w: 3, upto: at(0) });
        g.line([[0, 0], [x * at(1), y * at(1)]], { c: 'ink', w: 2.5, o: at(1) }); g.line([[x, 0], [x, y]], { c: 'soft', w: 1.5, dash: true, o: at(0) });
        const r = 0.24; if (th > 0.12) { g.line(range(25, (i) => { const t = (th * i) / 24; return [r * Math.sin(t), r * Math.cos(t)]; }), { c: 'red', w: 2.5, o: sec }); g.tex('\\theta', [0.33 * Math.sin(th / 2), 0.33 * Math.cos(th / 2)], { c: 'red', size: 15, o: sec }); }
        if (x > 0.2) g.tex('x', [x / 2, -0.0], { c: 'yellow', size: 14, dy: 12, o: tri * (x > 0.2 ? 1 : 0) }); g.dot([x, y], { c: 'blue', r: 5, o: at(0) });
      });
      hud(g); const T = (x * y) / 2, S = th / 2; g.text(`triangle ${n2(T)} a²`, [390, 70], { align: 'right', size: 13, c: 'yellow', o: tri }); g.text(`slice ${n2(S)} a²`, [390, 100], { align: 'right', size: 13, c: 'green', o: sec }); g.text(`sum ${n2(T + S)} a²`, [390, 130], { align: 'right', size: 13, bold: true, o: sec });
      g.text(`θ = ${n2(th)}`, [390, 166], { align: 'right', size: 13, c: 'red', o: at(4) });
    },
  },
  '24.2': {
    title: 'Why different waves cancel',
    beats: [
      { say: 'Two waves on one full turn, $\\sin x$ and $\\sin 2x$. Multiply their heights at every $x$.' },
      { say: 'Below is the product. Some of it is above the axis and some below.' },
      { say: 'The product is half the difference of two plain waves, $\\cos x$ and $\\cos 3x$. Each has as much above the axis as below.' },
      { say: 'So the total is 0. The two waves are called orthogonal.' },
      { say: 'Now multiply $\\sin 2x$ by itself. A square is never negative, so nothing can cancel. It averages one half, and the total is $\\pi$.' },
      { say: 'Choose both frequencies. Is there any other pair that does not give 0?' },
    ],
    controls: [slider('m', 'first', 1, 6, 1, 2, n0), slider('n', 'second', 1, 6, 1, 3, n0)],
    draw(g, at, v) {
      const end = at(5), same = at(4), m = end > 0 ? mix(2, v.m, end) : mix(1, 2, same), n = end > 0 ? mix(2, v.n, end) : 2, T = 2 * PI, xs = range(241, (i) => (T * i) / 240), a = (x) => Math.sin(m * x), b = (x) => Math.sin(n * x), pr = (x) => a(x) * b(x), show = at(1), sum = xs.slice(1).reduce((s, x) => s + pr(x - T / 480) * (T / 240), 0);
      g.panel([20, 8, 360, 104], [0, T, -1.15, 1.15], () => { g.line([[0, 0], [T, 0]], { c: 'soft', w: 1 }); g.line(xs.map((x) => [x, a(x)]), { c: 'green', w: 2.5, upto: at(0) }); g.line(xs.map((x) => [x, b(x)]), { c: 'yellow', w: 2.5, upto: at(0) }); });
      g.panel([20, 128, 360, 118], [0, T, -1.15, 1.15], () => {
        g.poly([[0, 0], ...xs.map((x) => [x, Math.max(0, pr(x))]), [T, 0]], { c: 'blue', w: 0, fill: 0.5, o: show }); g.poly([[0, 0], ...xs.map((x) => [x, Math.min(0, pr(x))]), [T, 0]], { c: 'red', w: 0, fill: 0.5, o: show });
        g.line([[0, 0], [T, 0]], { c: 'soft', w: 1, o: at(0) }); g.line(xs.map((x) => [x, pr(x)]), { c: 'ink', w: 3, upto: show });
        const o = at(2) * (1 - at(3)); g.line(xs.map((x) => [x, Math.cos((m - n) * x) / 2]), { c: 'green', w: 2, dash: true, o }); g.line(xs.map((x) => [x, -Math.cos((m + n) * x) / 2]), { c: 'yellow', w: 2, dash: true, o });
        g.line([[0, 0.5], [T, 0.5]], { c: 'yellow', w: 1.5, dash: true, o: same * (1 - end) });
      });
      hud(g); const k = (x) => (Math.abs(x - 1) < 0.01 ? '' : n0(x)); g.text(`sin ${k(m)}x`, [24, 278], { align: 'left', size: 14, c: 'green', o: at(0) }); g.text(`sin ${k(n)}x`, [104, 278], { align: 'left', size: 14, c: 'yellow', o: at(0) }); g.text(`total ${n2(Math.abs(sum) < 0.005 ? 0 : sum)}`, [384, 278], { align: 'right', size: 14, bold: true, o: at(3) });
    },
  },
};
