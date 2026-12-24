// Chapters 18, 19 and 21, third pass: a power as a rectangle, coloured starts of Newton's method, an edge that is steered.
import { clamp, mix, slider, range, n0, n1, n2, n3, hud } from './lib.js';

const step = (x) => x - (x ** 3 - x) / (3 * x * x - 1), COL = { '-1': 'blue', 0: 'yellow', 1: 'green' }, P = 1 / Math.sqrt(5);
const goes = (x) => { for (let i = 0; i < 80; i++) { const r = Math.round(x); if (Math.abs(r) < 2 && Math.abs(x - r) < 1e-3) return r; x = step(x); if (!Number.isFinite(x)) return 1; } return 0; };
/** The colours of a stretch of starting points, as runs [from, to, root] in pixels. */
const runs = (mid, half, W) => { const out = []; for (let i = 0; i < W; i++) { const r = goes(mid + half * ((2 * (i + 0.5)) / W - 1)); if (out.length && out.at(-1)[2] === r) out.at(-1)[1] = i + 1; else out.push([i, i + 1, r]); } return out; };
const H = (t) => 1.1 + 0.55 * Math.sin(1.2 * t);

export default {
  '18.2': {
    title: 'When the base and the power disagree',
    beats: [
      { say: 'Look at $\\left(1 + \\frac2n\\right)^n$. The base sinks to 1, and 1 to any power is 1. But the power grows for ever. Which one decides?' },
      { say: 'Take the logarithm: $\\ln y = n \\cdot \\ln\\left(1 + \\frac2n\\right)$. The power has become a product, so it is the area of a rectangle.' },
      { say: 'Let $n$ grow. The rectangle gets wider and flatter, and its corner runs into the curve on which every rectangle has the area 2.', move: 6 },
      { say: 'So $\\ln y$ tends to 2, and $y$ itself to $e^2 \\approx 7.39$. Neither side won. They settled on a number between.' },
      { say: 'Now $x^x$ with $x \\to 0$. Here $-\\ln x$ is the width and $x$ the height. The corner dives, the area dies away, and $x^x \\to e^0 = 1$.', move: 6 },
      { say: 'So $1^\\infty$ and $0^0$ say nothing by themselves. The area decides. Set $k$ in $\\left(1 + \\frac kn\\right)^n$ so that $y$ heads for 5.' },
    ],
    controls: [slider('k', '$k$', 0.2, 3, 0.1, 1, n1), slider('n', '$n$', 1, 9.8, 0.1, 3, n1)],
    draw(g, at, v) {
      const end = at(5), xx = at(4) > 0 && !end, k = end ? v.k : 2, w = end ? mix(1, v.n, end) : xx ? mix(0.4, 4.2, at(4)) : mix(1.2, 9.6, at(2)), h = xx ? Math.exp(-w) : Math.log(1 + k / w), A = w * h, corner = (t) => (xx ? Math.exp(-t) : Math.log(1 + k / t)), o = Math.max(at(1), 0);
      g.panel([44, 14, 342, 196], [0, 10, 0, 1.5], () => {
        if (at(2) > 0 && !xx) g.plot((t) => k / t, 0.2, 10, { c: 'yellow', w: 2, dash: true, o: end ? 1 : at(2) }); g.rect(0, 0, w, h, { c: 'blue', w: 2.5, fill: 0.3, o }); g.plot(corner, 0.05, w, { c: 'pink', w: 2, o: Math.max(at(2), end) }); g.dot([w, h], { r: 5, c: 'pink', o }); g.line([[0, 0], [10, 0]], { c: 'soft', w: 1.5 }); g.line([[0, 0], [0, 1.5]], { c: 'soft', w: 1.5 });
        if (!o || at(1) < 1) range(24, (i) => i + 1).forEach((n) => { const y = (1 + 2 / (n * 0.4)) ** (n * 0.4) / 5.2; g.dot([n * 0.4, y], { r: 4, c: 'green', o: clamp(at(0) * 26 - n) * (1 - at(1)) }); });
      }, true);
      hud(g); const y = xx ? Math.exp(-A) : Math.exp(A); g.text(xx ? `width -ln x = ${n2(w)}` : at(1) > 0 ? `width n = ${n1(w)}  (any n above 0 will do)` : 'n', [215, 226], { size: 13, c: 'soft' }); g.tex(at(1) > 0 ? '' : 'y', [28, 100], { size: 16, c: 'green', o: 1 - at(1) }); g.text(xx ? `height x = ${n3(h)}` : `height = ${n3(h)}`, [380, 34], { align: 'right', size: 13, c: 'soft', o });
      g.text(`area ${n2(A)}`, [44, 256], { align: 'left', size: 15, bold: true, c: 'blue', o }); g.tex(`y = e^{${xx ? '-' : ''}${n2(A)}} = ${n2(y)}`, [386, 256], { align: 'right', size: 16, c: 'green', o: Math.max(at(2), end) }); g.text(`n = ${n1(Math.max(0.4, 9.6 * at(0)))}: y = ${n2((1 + 2 / Math.max(0.4, 9.6 * at(0))) ** Math.max(0.4, 9.6 * at(0)))}`, [386, 256], { align: 'right', size: 14, c: 'green', o: 1 - 4 * at(1) });
      g.text(xx ? 'area tends to 0, y tends to 1' : `for ever: area ${n1(k)}, y ${n2(Math.exp(k))}`, [386, 281], { align: 'right', size: 13, c: 'yellow', o: end || (xx ? at(4) : at(3)) });
    },
  },
  '19.2': {
    title: 'Which root do you land on?',
    beats: [
      { say: '$x^3 - x$ has three roots. Give each a colour. Newton\'s method starts somewhere and ends at one of them.' },
      { say: 'Now colour every starting point by the root it ends at. Far out it is what you expect: the nearest one wins.', move: 4 },
      { say: 'But here, near a level place of the curve, the tangent is almost flat. It throws the next guess far away, even past the middle root.' },
      { say: 'Magnify the place where the colours meet, 36 times. There is no clean border. All three colours are there again.', move: 5 },
      { say: 'And 36 times more. The same picture once more, and so on without end. A tiny change of the start can change the answer.', move: 5 },
      { say: 'Choose a start and a magnification. Can you find a place where two colours meet and the third one is not near?' },
    ],
    controls: [slider('x', 'start', 0.4, 0.62, 0.0005, 0.4655, (x) => (Math.round(x * 1e4) / 1e4).toFixed(4)), slider('z', 'magnify', 0, 4, 0.05, 1, (z) => `×${Math.round(6 ** z)}`)],
    draw(g, at, v) {
      const end = at(5), X = (x) => 200 + 110 * x, f = (x) => x ** 3 - x, start = end ? v.x : at(2) > 0 ? mix(1.45, 0.52, at(2)) : 1.45, W = 372;
      g.panel([14, 10, 372, 120], [-186 / 110, 186 / 110, -1, 1], () => {
        g.line([[-1.7, 0], [1.7, 0]], { c: 'soft', w: 1.5 }); g.plot(f, -1.6, 1.6, { c: 'ink', w: 2.5, upto: Math.max(at(0), 0.02) }); let x = start; const n = end ? 6 : Math.ceil(6 * Math.max(at(0) * (at(2) > 0 ? 1 : 1), 0)); for (let i = 0; i < n; i++) { const y = step(x); g.line([[x, 0], [x, f(x)]], { c: 'pink', w: 1.5, dash: true }); g.line([[x, f(x)], [y, 0]], { c: 'pink', w: 2 }); x = y; } g.dot([start, 0], { r: 5, c: 'pink' }); for (const r of [-1, 0, 1]) g.dot([r, 0], { r: 6.5, c: COL[r], o: at(0) });
      }, true);
      hud(g); const bar = (list, y, t, o, upto = 1) => list.forEach(([a, b, r]) => { if (a < W * upto) g.rect(14 + a, y, Math.min(b, W * upto) - a, t, { c: COL[r], w: 0, fill: 0.9, o }); });
      const o1 = Math.max(at(1), end); if (o1 > 0) bar(runs(0, 186 / 110, W), 142, 26, 1, o1);
      const wedge = (y0, y1, c, half, o) => { g.line([[c - half, y0], [14, y1]], { c: 'soft', w: 1.2, o }); g.line([[c + half, y0], [386, y1]], { c: 'soft', w: 1.2, o }); };
      const z3 = end || at(3), h1 = end ? (186 / 110) / 6 ** v.z : 186 / 110 / 36, mid1 = end ? v.x : P; if (z3 > 0) { wedge(168, 196, X(mid1), end ? Math.max(1, h1 * 110) : 5.2, z3); bar(runs(mid1, h1, W), 196, 26, z3, 1); }
      const z4 = at(4) * (1 - end); if (z4 > 0) { wedge(222, 250, 200, 5.2, z4); bar(runs(P, 186 / 110 / 1296, W), 250, 26, z4, 1); }
      if (at(3) > 0 && !end) { g.text('×36', [374, 187], { align: 'right', size: 12, c: 'soft', o: at(3) }); g.text('×1296', [374, 241], { align: 'right', size: 12, c: 'soft', o: z4 }); }
      if (end) { g.line([[200, 192], [200, 226]], { c: 'ink', w: 2 }); g.text(`start ${v.x.toFixed(4)} ends at ${goes(v.x)}`, [200, 262], { size: 15, bold: true, c: COL[goes(v.x)] }); }
    },
  },
  '21.2': {
    title: 'An area with a steered edge',
    beats: [
      { say: 'The area under a curve, up to an edge at $u$. Push the edge a little: a strip is added, as tall as the curve there.' },
      { say: 'Now the edge is not free. It is tied to a handle $x$ below, by the rule $u = x^2$.' },
      { say: 'Move the handle evenly. The edge does not move evenly: it runs faster and faster, because $x^2$ has the slope $2x$.', move: 6 },
      { say: 'A step $dx$ of the handle moves the edge by $2x\\,dx$. That is the width of the new strip. Its height is still $f(x^2)$.' },
      { say: 'So the area grows at the rate $f(x^2) \\cdot 2x$: height at the edge, times the speed of the edge. This is the chain rule in the picture.' },
      { say: 'Let the left edge move too, tied by $\\frac x2$. It takes strips away, so its term gets a minus: $f(x^2) \\cdot 2x - f\\left(\\frac x2\\right) \\cdot \\frac12$.' },
      { say: 'Move the handle. Between which places does the growth slow down, although the edge keeps getting faster?' },
    ],
    controls: [slider('x', 'handle $x$', 0.6, 2.45, 0.01, 1.2, n2)],
    draw(g, at, v) {
      const end = at(6), x = end ? mix(1.7, v.x, end) : at(3) > 0 ? mix(2.2, 1.7, at(3)) : mix(1.3, 2.2, at(2)), u = x * x, left = Math.max(at(5), end), lo = left * x / 2, dx = 0.13, free = 0.35, w = at(3) > 0 || end ? 2 * x * dx + dx * dx : at(1) > 0 ? 0 : free * at(0);
      g.panel([14, 12, 372, 158], [0, 6.4, 0, 2], () => {
        g.area(H, Math.min(lo, u), Math.max(lo, u), { c: u > lo ? 'blue' : 'red', fill: 0.35 }); if (w > 0) g.area(H, u, u + w, { c: 'yellow', fill: 0.75 }); if (left > 0) g.area(H, lo, lo + dx / 2, { c: 'red', fill: 0.75, o: left }); g.plot(H, 0, 6.4, { c: 'ink', w: 3 }); g.line([[u, 0], [u, H(u)]], { c: 'yellow', w: 3 }); g.line([[lo, 0], [lo, H(lo)]], { c: 'red', w: 3, o: left }); g.line([[0, 0], [6.4, 0]], { c: 'soft', w: 1.5 });
      }, true);
      hud(g); const U = (t) => 14 + (372 * t) / 6.4, y0 = 170, y1 = 226, tie = Math.max(at(1), 0); g.line([[14, y1], [386, y1]], { c: 'soft', w: 1.5, o: tie }); [1, 2].forEach((t) => { g.line([[U(t), y1 - 4], [U(t), y1 + 4]], { c: 'soft', w: 1.5, o: tie }); g.text(String(t), [U(t), y1 + 15], { size: 12, c: 'soft', o: tie }); });
      g.arrow([U(x), y1], [U(u), y0 + 5], { c: 'yellow', w: 2.5, o: tie }); g.arrow([U(x), y1], [U(lo), y0 + 5], { c: 'red', w: 2.5, o: left }); g.dot([U(x), y1], { r: 7, c: 'pink', o: tie }); g.tex('u = x^2', [386, 194], { align: 'right', size: 15, c: 'yellow', o: tie }); g.tex('x', [386, 240], { align: 'right', size: 15, c: 'pink', o: tie });
      const s = Math.max(at(2), end), R = H(u) * 2 * x, L = left * H(lo) / 2; g.text(`speed of the edge ${n2(2 * x)}`, [14, 260], { align: 'left', size: 13.5, c: 'yellow', o: s * (1 - at(4)) }); g.text(`height ${n2(H(u))} × speed ${n2(2 * x)}${left > 0.5 ? ` - ${n2(H(lo))} × 0.50` : ''} ≈ ${n2(R - (left > 0.5 ? L : 0))}`, [14, 260], { align: 'left', size: 13.5, bold: true, o: at(4) }); g.rect(14, 277, 60 * Math.max(0, R - L), 9, { c: 'green', w: 0, fill: 0.85, o: Math.max(at(4), end) }); void n0;
    },
  },
};
