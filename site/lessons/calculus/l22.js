// Chapter 22: an integral nobody can find by an antiderivative, found by its mirror image.
import { mix, slider, range, n2, n0, hud, PI } from './lib.js';

const H = PI / 2, P = (n) => (x) => { const s = Math.max(Math.sin(x), 0) ** n, c = Math.max(Math.cos(x), 0) ** n; return s / (s + c); };

export default {
  '22.1': {
    title: 'A curve and its mirror image',
    beats: [
      { say: 'This curve is $\\frac{\\sin^n x}{\\sin^n x + \\cos^n x}$ from 0 to $\\frac{\\pi}{2}$. For most $n$ no simple antiderivative is in sight.' },
      { say: 'Turn the picture over, about the middle of the interval. This is what $u = \\frac{\\pi}{2} - x$ does. The area is the same.' },
      { say: 'Turning over swaps sine and cosine. Look at any one $x$ and put the two heights on top of each other.' },
      { say: 'They reach exactly 1, at every $x$. So the mirror image, hung from the top line, fits the first curve with no gap.' },
      { say: 'Two equal areas fill a rectangle. Each is half of it.' },
      { say: 'Change $n$ and see the curve bend. What has to be true of a fraction for this to work?' },
    ],
    controls: [slider('n', 'n', 1, 12, 0.5, 2, (x) => `${x}`), slider('x', 'x', 0.05, 1.5, 0.01, 1.1, n2)],
    draw(g, at, v) {
      const end = at(5), n = mix(3, v.n, end), f = P(n), x0 = mix(1.1, v.x, end), xs = range(101, (i) => (H * i) / 100), turn = at(1), hang = at(3), S = 1;
      g.panel([44, 40, 330, 200], [0, H, 0, 1.06], () => {
        g.poly([[0, 0], ...xs.map((x) => [x, f(x)]), [H, 0]], { c: 'blue', fill: 0.35, w: 0, o: at(0) });
        if (turn > 0) { // turning over about the middle: x runs from its own place to the mirrored one; then the region is hung from the top.
          const X = (x) => mix(x, H - x, turn), Y = (y) => mix(y, S - y, hang);
          g.poly([[X(0), Y(0)], ...xs.map((x) => [X(x), Y(f(x))]), [X(H), Y(0)]], { c: 'red', fill: mix(0.12, 0.35, hang), w: 2, o: Math.min(1, turn * 3) });
        }
        g.line([[0, 1], [H, 1]], { c: 'soft', w: 1.5, dash: true, o: at(2) }); g.line([[0, 0], [H, 0]], { c: 'soft', w: 1.5 }); g.line([[H / 2, 0], [H / 2, 1]], { c: 'soft', w: 1, dash: true, o: turn * (1 - at(4)) });
        g.line(xs.map((x) => [x, f(x)]), { c: 'blue', w: 3, upto: at(0) });
        const o = at(2); g.line([[x0, 0], [x0, f(x0)]], { c: 'blue', w: 5, o }); const b = mix(0, f(x0), at(2)); g.line([[x0, b], [x0, b + f(H - x0)]], { c: 'red', w: 5, o });
      });
      hud(g); g.text('1', [32, 52], { size: 13, c: 'soft', o: at(2) }); g.tex('\\frac{\\pi}{2}', [374, 258], { size: 13, c: 'soft' }); g.text('0', [44, 256], { size: 13, c: 'soft' });
      g.text(`${n2(f(x0))} + ${n2(f(H - x0))} = 1`, [28, 20], { align: 'left', size: 14, o: at(2) }); g.text(`each area ${n2(H / 2)}`, [384, 20], { align: 'right', size: 14, bold: true, c: 'yellow', o: at(4) });
      g.text(`n = ${end > 0.5 ? v.n : n0(3)}`, [210, 278], { size: 13, c: 'soft' });
    },
  },
};
