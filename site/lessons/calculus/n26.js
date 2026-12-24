// Chapters 26 and 30, third pass: straight pieces along a curve, bars that settle to a density, and a curve flatter than every power.
import { clamp, mix, slider, range, n0, n1, n2, n3, hud, PI } from './lib.js';
import { seeded } from '../../books/kit.js';

const rnd = seeded(20), WAIT = range(4000, () => -Math.log(1 - rnd())), EXP = (l) => (x) => l * Math.exp(-l * x);
const flat = (x) => (x ? Math.exp(-1 / (x * x)) : 0), bell = (x, n) => { let s = 0, t = 1; for (let k = 0; 2 * k <= n; k++) { s += t; t *= (-x * x) / (k + 1); } return s; };

export default {
  '26.3': {
    title: 'Measuring a bent line with straight pieces',
    beats: [
      { say: 'How long is this curve? A ruler is straight, so it cannot lie along it.' },
      { say: 'Mark a few points and join them by straight pieces. Each one is a short cut, so together they are a little too short.' },
      { say: 'Take more points. The pieces hug the curve, the total grows, and it closes in on one number: the length.', move: 6 },
      { say: 'Look at one piece. It is the long side of a triangle: $\\sqrt{dx^2 + dy^2}$. And $dy$ is the slope times $dx$.' },
      { say: 'So a piece is $\\sqrt{1 + f\'(x)^2}\\,dx$. Where the curve is flat this is just $dx$. Where it is steep, much curve stands over little ground.' },
      { say: 'Change the height of the waves and the number of pieces. When is the curve twice as long as the ground below it?' },
    ],
    controls: [slider('a', 'height of the waves', 0, 2, 0.05, 1, n2), slider('n', 'pieces', 1, 40, 1, 8, n0)],
    draw(g, at, v) {
      const end = at(5), a = end ? v.a : 1, f = (x) => 1.9 + a * 0.8 * Math.sin(1.5 * x + 0.4), n = end ? Math.round(v.n) : at(2) > 0 ? Math.round(mix(4, 32, at(2) ** 2)) : 4, X = range(n + 1, (i) => (6 * i) / n), len = X.slice(1).reduce((s, x, i) => s + Math.hypot(x - X[i], f(x) - f(X[i])), 0); let L = 0; for (let i = 0; i < 3000; i++) L += Math.hypot(0.002, f((i + 1) * 0.002) - f(i * 0.002));
      const zoom = Math.max(at(3), 0) * (1 - end);
      g.panel([14, 14, 372, 214], [-0.1, 6.1, -0.02, 3.57], () => {
        g.line([[0, 0.12], [6, 0.12]], { c: 'soft', w: 2 }); g.plot(f, 0, 6, { c: 'blue', w: 3, upto: Math.max(at(0), 0.02) }); const o = Math.max(at(1), end); g.line(X.map((x) => [x, f(x)]), { c: 'yellow', w: 2.5, o, upto: end ? 1 : at(1) }); if (n < 41) X.forEach((x, i) => g.dot([x, f(x)], { r: n > 16 ? 2.5 : 4, c: 'yellow', o: o * clamp(at(1) * (n + 1) - i + end * 99) }));
        if (zoom > 0) { const m = at(4), x = mix(1.6, 3.6, m), d = 0.75, s = (f(x + d) - f(x)) / d; g.poly([[x, f(x)], [x + d, f(x)], [x + d, f(x) + s * d]], { c: 'pink', w: 2.5, fill: 0.35, o: zoom }); g.line([[x, 0.12], [x + d, 0.12]], { c: 'pink', w: 5, o: zoom }); }
      }, true);
      hud(g); g.text(`${n} pieces: ${n2(len)}`, [20, 250], { align: 'left', size: 15, bold: true, c: 'yellow', o: Math.max(at(1), end) }); g.text(`ground: 6`, [20, 276], { align: 'left', size: 13, c: 'soft', o: Math.max(at(4), end) }); g.text(`curve: ${n2(L)}`, [384, 250], { align: 'right', size: 15, bold: true, c: 'blue', o: Math.max(at(2), end) });
      const x = mix(1.6, 3.6, at(4)), d = 0.75, s = Math.abs(f(x + d) - f(x)) / d; g.text(`dx ${n2(d)}   dy ${n2(s * d)}   piece ${n2(d * Math.hypot(1, s))}`, [384, 276], { align: 'right', size: 13, c: 'pink', o: zoom });
    },
  },
  '26.4': {
    title: 'When a chance is an area',
    beats: [
      { say: '4000 waiting times, sorted into bars. Make the area of each bar the share of the times that fall in it. Together the bars have the area 1.' },
      { say: 'Take thinner bars. They get rough, but their tops settle along a curve. The total area stays 1.', move: 5 },
      { say: 'This curve is the density. Its height is not a chance: it can even be more than 1. A chance is an area under it.' },
      { say: 'The chance of a wait between $a$ and $b$ is the area between them. For one exact time the strip has no width, so the chance is 0.', move: 5 },
      { say: 'Cut the shape out of card. It balances at the mean, $\\int x\\,p(x)\\,dx$: far places pull harder, exactly like weights on a plank.' },
      { say: 'Set the rate and the two walls. How likely is a wait longer than the mean? Does the rate change that?' },
    ],
    controls: [slider('l', 'rate', 0.5, 2, 0.05, 1, n2), slider('a', 'from', 0, 4, 0.05, 1, n2), slider('b', 'width', 0, 4, 0.05, 1, n2)],
    draw(g, at, v) {
      const end = at(5), l = end ? v.l : 1, p = EXP(l), w = [1, 0.5, 0.25, 0.125][Math.min(3, Math.floor(at(1) * 3.999))], a = end ? v.a : 0.8, b = end ? v.a + v.b : mix(2, 0.8, Math.max(0, at(3) * 2 - 1)), hide = Math.max(at(2), end), mean = Math.max(at(4), end);
      g.panel([14, 14, 372, 200], [-0.15, 5.6, -0.12, end ? 2.1 : 1.25], () => {
        for (let x = 0; x < 5.5; x += w) { const h = WAIT.filter((t) => t >= x && t < x + w).length / WAIT.length / w; g.rect(x, 0, w, h * Math.min(1, at(0) * 1.2), { c: 'blue', w: 1.2, fill: 0.35, o: (1 - 0.85 * hide) * (1 - end) }); }
        g.plot(p, 0, 5.6, { c: 'yellow', w: 3, o: Math.max(at(1), end) }); if (at(2) > 0 && !end && !at(3)) g.area(p, 0, 5.6 * at(2), { c: 'yellow', fill: 0.25 }); const s = Math.max(at(3), end) * (end ? 1 : 1 - at(4)); if (s > 0) { g.area(p, a, Math.max(b, a + 0.001), { c: 'green', fill: 0.55, o: s }); g.line([[a, 0], [a, p(a)]], { c: 'green', w: 2.5, o: s }); g.line([[b, 0], [b, p(b)]], { c: 'green', w: 2.5, o: s }); }
        g.area(p, 0, 5.6, { c: 'yellow', fill: 0.3, o: at(4) * (1 - end) }); g.line([[-0.15, 0], [5.6, 0]], { c: 'soft', w: 1.5 });
      }, true);
      hud(g); const X = (x) => 14 + (372 * (x + 0.15)) / 5.75, y = 14 + (200 * (end ? 2.1 : 1.25)) / ((end ? 2.1 : 1.25) + 0.12); range(5, (i) => i + 1).forEach((i) => g.text(String(i), [X(i), 231], { size: 12, c: 'soft' }));
      g.poly([[X(1 / l), y + 1], [X(1 / l) - 9, y + 16], [X(1 / l) + 9, y + 16]], { c: 'red', w: 2, fill: 0.8, o: mean }); g.text(`mean ${n2(1 / l)}`, [384, 276], { align: 'right', size: 14, bold: true, c: 'red', o: mean });
      const C = Math.exp(-l * a) - Math.exp(-l * b); g.text(`bars ${w} wide, total area 1`, [20, 252], { align: 'left', size: 14, c: 'blue', o: at(0) * (1 - hide) }); g.text(`chance from ${n2(a)} to ${n2(b)}: ${n3(C)}`, [20, 252], { align: 'left', size: 14, bold: true, c: 'green', o: end || at(3) * (1 - at(4)) }); g.text(`longer than ${n2(b)}: ${n3(Math.exp(-l * b))}`, [20, 276], { align: 'left', size: 14, o: end });
    },
  },
  '30.2': {
    title: 'A curve flatter than every power',
    beats: [
      { say: '$f(x) = e^{-1/x^2}$, with $f(0) = 0$. It is smooth everywhere, also at 0. What does its Taylor series there look like?' },
      { say: 'Compare it with $x^2$ and magnify round 0. The window keeps $x^2$ in the same place, and $f$ sinks to the floor below it.', move: 6 },
      { say: 'Try $x^8$. At first $f$ is far above it. Magnify, and it loses again. However high the power, $f$ is flatter in the end.', move: 6 },
      { say: 'So no power has a share in $f$ at 0: every slope there is 0, and every coefficient too. The whole Taylor series is $0 + 0x + 0x^2 + \\dots$' },
      { say: 'It converges everywhere, to 0. But $f$ is 0 only at one point. The series settles, and it settles on another function.', move: 4 },
      { say: 'For $e^{-x^2}$ the same recipe works: there the error really dies out. So it is always the error that has to be checked.', move: 6 },
      { say: 'Take any power and magnify until $f$ is below it. How much further must you go when the power doubles?' },
    ],
    controls: [slider('n', 'power', 2, 20, 2, 10, n0), slider('z', 'magnify', 0, 1, 0.01, 0.2, (z) => `×${n1(8 ** z)}`)],
    draw(g, at, v) {
      const end = at(6), other = at(5) > 0 && !end, tay = at(3) > 0 && !end && !other, n = end ? Math.round(v.n) : at(2) > 0 ? 8 : 2, z = end ? v.z * end : at(2) > 0 ? at(2) : at(1), S = 8 ** z, log = (a, b, t) => Math.exp(mix(Math.log(a), Math.log(b), clamp(t))), X = other ? 2.4 : tay ? log(1.25 / 8, 2.4, 2 * at(3)) : end || at(2) > 0 ? 1.25 / S : log(2.4, 1.25, 4 * at(1)) / S, U = other ? 1.05 : tay ? log(1.15 * (1.25 / 8) ** 8, 1.05, 2 * at(3)) : end || at(2) > 0 ? 1.15 * X ** n : log(1.05, 1.15 * X ** n, 4 * at(1));
      g.panel([14, 14, 372, 214], [-X, X, -0.08 * U, U], () => {
        g.line([[-X, 0], [X, 0]], { c: 'soft', w: 1.5 }); g.line([[0, -0.08 * U], [0, U]], { c: 'soft', w: 1.2 });
        if (other) { const d = Math.min(24, 2 * Math.floor(at(5) * 12.99)); g.plot((x) => Math.exp(-x * x), -X, X, { c: 'blue', w: 3 }); g.plot((x) => { const y = bell(x, d); return Math.abs(y) < 3 ? y : NaN; }, -X, X, { c: 'pink', w: 2.5, n: 300 }); }
        else { if (!tay && (at(1) > 0 || end)) g.plot((x) => x ** n, -X, X, { c: 'yellow', w: 2.5 }); g.plot(flat, -X, X, { c: 'blue', w: 3, n: 300, upto: at(1) > 0 ? 1 : Math.max(0.02, at(0)) }); if (tay) { g.line([[-X, 0], [X, 0]], { c: 'pink', w: 4, o: at(3) }); const x = mix(0, 1.6, at(4)); if (at(4) > 0) { g.line([[x, 0], [x, flat(x)]], { c: 'red', w: 3 }); g.dot([x, flat(x)], { r: 5, c: 'red' }); } } }
        g.dot([0, other ? 1 : 0], { r: 4.5, c: 'ink' });
      }, true);
      hud(g); const r = flat(X) / X ** n;
      if (other) { g.text('blue: the function', [20, 252], { align: 'left', size: 14, c: 'blue' }); g.text(`pink: series up to power ${Math.min(24, 2 * Math.floor(at(5) * 12.99))}`, [384, 252], { align: 'right', size: 14, c: 'pink' }); } else if (tay) { g.text('pink: the whole Taylor series', [20, 252], { align: 'left', size: 14, c: 'pink', o: at(3) }); g.text(`gap at ${n1(mix(0, 1.6, at(4)))}: ${n2(flat(mix(0, 1.6, at(4))))}`, [384, 252], { align: 'right', size: 14, c: 'red', o: at(4) }); } else if (at(1) > 0 || end) { g.text(`yellow: power ${n}`, [20, 252], { align: 'left', size: 14, c: 'yellow' }); g.text(`magnified ×${n1(S)}`, [20, 277], { align: 'left', size: 13, c: 'soft' }); g.text(`f ÷ power at the edge: ${r > 0.001 ? n2(r) : 'near 0'}`, [384, 277], { align: 'right', size: 14, bold: true, c: r < 1 ? 'green' : 'red' }); }
      void PI;
    },
  },
};
