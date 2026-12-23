// Chapter 3: compounding towards e, and the logarithm as an area.
import { mix, n0, n2, n3, hud, slider } from './lib.js';

export default {
  '3.1': {
    title: 'Compounding more and more often',
    beats: [
      { say: 'Put 1 in a bank at 100% a year. If the interest is paid once, at the end, the balance jumps to 2.' },
      { say: 'Paid in two halves, the second payment earns interest on the first: $1.5 \\times 1.5 = 2.25$.' },
      { say: 'Split the year into $n$ periods. Each one multiplies the balance by $1 + \\frac1n$, so the year ends at $\\left(1 + \\frac1n\\right)^n$.', move: 4 },
      { say: 'More periods always help, but by less and less. The year-end balances pile up under a ceiling.', move: 4 },
      { say: 'The ceiling is $e = 2.718\\ldots$, and the staircase becomes the smooth curve $e^t$.' },
      { say: 'On that curve a tiny step $h$ multiplies the height by $1 + h$: it grows at a rate equal to its height. At the start, slope 1.' },
      { say: 'Choose the number of periods and compare the year-end balance with $e$.' },
    ],
    controls: [{ id: 'n', label: 'periods', min: 1, max: 60, step: 1, value: 4, format: n0 }],
    draw(g, at, v) {
      const end = at(6), n = Math.round(mix(mix(mix(mix(1, 2, at(1)), 12, at(2)), 60, at(3)), v.n, end)), k = 1 + 1 / n, top = k ** n;
      g.panel([14, 44, 372, 250], [-0.12, 1.3, 0.8, 2.95], () => {
        g.line([[0, 1], [1.08, 1]], { c: 'soft', w: 1.5 }); g.line([[0, 0.8], [0, 2.95]], { c: 'soft', w: 1.5 });
        for (const y of [1, 2]) g.text(String(y), [0, y], { c: 'soft', size: 11, dx: -10 }); g.text('start', [0, 1], { c: 'soft', size: 11, dy: 13, dx: 14 }); g.text('end of year', [1, 1], { c: 'soft', size: 11, dy: 13 });
        g.line([[0, Math.E], [1.08, Math.E]], { c: 'green', w: 1.5, dash: true, o: at(4) }); g.tex('e', [1.16, Math.E], { c: 'green', o: at(4) });
        g.plot((t) => Math.exp(t), 0, 1, { c: 'green', w: 3, o: at(4) }); g.line([[0, 1], [0.6, 1.6]], { c: 'yellow', w: 2.5, o: at(5), upto: at(5) }); g.tex('\\text{slope } 1', [0.6, 1.6], { c: 'yellow', size: 13, dx: 34, dy: 12, o: at(5) });
        const pts = [[0, 1]]; for (let i = 1; i <= n; i++) pts.push([i / n, k ** (i - 1)], [i / n, k ** i]);
        g.line(pts, { c: 'blue', w: n > 30 ? 2 : 3, upto: at(0) }); g.dot([1, top], { c: 'blue', o: at(0) });
        for (const m of [1, 2, 4, 12, 60]) g.line([[1.02, (1 + 1 / m) ** m], [1.07, (1 + 1 / m) ** m]], { c: 'blue', w: 2, o: at(3) * (m <= n ? 1 : 0.25) });
      });
      hud(g);
      g.tex(`\\left(1 + \\tfrac{1}{${n}}\\right)^{${n}} = ${n3(top)}`, [16, 24], { align: 'left', size: 16, c: 'blue', o: at(0) });
      g.tex('1.5 \\times 1.5', [210, 150], { size: 14, c: 'blue', align: 'left', o: at(1) * (1 - at(2)) });
      g.tex(`e = 2.718\\ldots`, [386, 24], { align: 'right', size: 16, c: 'green', o: at(4) });
    },
  },
  '3.2': {
    title: 'Why the area under 1/t turns multiplying into adding',
    beats: [
      { say: 'Shade the area under $y = \\frac1t$ from 1 to $b$, and call it $L(b)$.' },
      { say: 'Stretch that region sideways by a factor $a$. It is now $a$ times as wide.' },
      { say: 'Squash it down by the same factor. Width times $a$, height divided by $a$: the area has not changed.' },
      { say: 'And it fits under the curve again, because $(t, \\frac1t)$ has moved to $(at, \\frac{1}{at})$. It is the area from $a$ to $ab$.' },
      { say: 'So the area from 1 to $ab$ is the area from 1 to $a$ plus a copy of the area from 1 to $b$: $L(ab) = L(a) + L(b)$.' },
      { say: 'A function that turns products into sums is a logarithm. This one is $\\ln$, and $e$ is where the area reaches 1.' },
      { say: 'Change $a$ and $b$. The two pieces always add up to the area from 1 to $ab$.' },
    ],
    controls: [slider('a', '$a$', 1, 4, 0.01, 2.5), slider('b', '$b$', 1.1, 2.1, 0.01, 1.6)],
    draw(g, at, v) {
      const end = at(6), a = mix(3, v.a, end), b = mix(2, v.b, end), sx = mix(1, a, at(1)), sy = mix(1, a, at(2)), f = (t) => 1 / t, ts = Array.from({ length: 41 }, (_, i) => 1 + ((b - 1) * i) / 40);
      g.panel([10, 40, 380, 216], [-0.35, 8.8, -0.16, 1.4], () => {
        g.axes({}); for (const t of [1, 2, 4, 6, 8]) g.text(String(t), [t, 0], { c: 'soft', size: 11, dy: 12 });
        g.area(f, 1, a, { c: 'green', fill: 0.45, o: at(4) });
        g.area(f, 1, b, { c: 'blue', fill: 0.45, o: at(0) * (1 - 0.75 * at(4)) });
        g.poly([...ts.map((t) => [sx * t, f(t) / sy]), [sx * b, 0], [sx, 0]], { c: 'yellow', w: 1.5, fill: 0.5, o: at(1) });
        g.plot(f, 0.72, 8.7, { c: 'ink', w: 2.5 });
        g.line([[Math.E, 0], [Math.E, f(Math.E)]], { c: 'pink', w: 2, o: at(5) }); g.tex('e', [Math.E, 0], { c: 'pink', dy: -12, dx: 9, size: 15, o: at(5) });
        g.tex('1', [1, 1], { size: 13, dy: -11, c: 'soft', o: 0 });
      });
      hud(g);
      g.tex(`L(${n2(a)}) + L(${n2(b)}) = ${n2(Math.log(a))} + ${n2(Math.log(b))} = ${n2(Math.log(a * b))} = L(${n2(a * b)})`, [200, 20], { size: 14, o: at(4) });
      g.tex(`\\text{width} \\times ${n2(sx)}`, [200, 276], { size: 14, c: 'yellow', align: 'right', dx: -10, o: at(1) * (1 - at(3)) }); g.tex(`\\text{height} \\div ${n2(sy)}`, [200, 276], { size: 14, c: 'yellow', align: 'left', dx: 10, o: at(2) * (1 - at(3)) });
      g.tex('L(a)', [70, 276], { size: 14, c: 'green', o: at(4) }); g.tex('\\text{copy of } L(b)', [200, 276], { size: 14, c: 'yellow', o: at(4) });
    },
  },
};
