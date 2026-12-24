// Chapter 4, third pass: six lengths of one angle, and a turned picture that proves the addition formulas.
import { mix, slider, range, n0, n2, hud, PI, RAD } from './lib.js';

const arc = (a, b, R = 1) => range(41, (i) => [R * Math.cos(a + ((b - a) * i) / 40), R * Math.sin(a + ((b - a) * i) / 40)]);

export default {
  '4.3': {
    title: 'What happens when angles add',
    beats: [
      { say: 'A point stands at the angle $b$ on the unit circle. Blue is $\\cos b$, how far across it is. Green is $\\sin b$, how far up.' },
      { say: 'Now turn the whole picture by $a$: the axes, the two sides, and the point. It arrives at the angle $a + b$.', move: 4 },
      { say: 'Turning changes no length. Blue is still $\\cos b$, but it now points along the angle $a$. Its share across is $\\cos b\\cos a$.' },
      { say: 'Green is still $\\sin b$, at a right angle to blue. So it leans back: its share across is $\\sin b\\sin a$, to the left.' },
      { say: 'Put them together: $\\cos(a+b) = \\cos a\\cos b - \\sin a\\sin b$. The minus sign is the green side leaning back.' },
      { say: 'Do the same with heights. Here both sides climb, so both shares are added: $\\sin(a+b) = \\sin a\\cos b + \\cos a\\sin b$.' },
      { say: 'Set the two angles. With $a = b$ you get the double angle. When does the green share eat up the blue one completely?' },
    ],
    controls: [slider('a', '$a$ in degrees', 5, 60, 1, 45, n0), slider('b', '$b$ in degrees', 5, 60, 1, 45, n0)],
    draw(g, at, v) {
      const end = at(6), A = mix(35, v.a, end) * RAD * at(1), b = mix(28, v.b, end) * RAD, cb = Math.cos(b), sb = Math.sin(b), c = Math.cos(A), s = Math.sin(A), Q = [cb * c, cb * s], P = [Q[0] - sb * s, Q[1] + sb * c], up = at(5), low = (1 - end) * 1 + end, across = Math.max(at(2) * (1 - up), end);
      g.panel([4, 14, 244, 240], [-0.5, 1.28, -0.3, 1.33], () => {
        g.line([[-0.5, 0], [1.28, 0]], { c: 'soft', w: 1.5 }); g.line([[0, -0.3], [0, 1.33]], { c: 'soft', w: 1.5 }); g.line(arc(-0.2, PI * 0.68), { c: 'soft', w: 1.5 });
        const t = at(1); g.line([[0, 0], [1.22 * c, 1.22 * s]], { c: 'soft', w: 1.5, dash: true, o: t }); g.line([[0, 0], [-1.22 * s, 1.22 * c]], { c: 'soft', w: 1.5, dash: true, o: t });
        g.line(arc(0, A, 0.3), { c: 'pink', w: 3, o: t }); g.line(arc(A, A + b, 0.36), { c: 'yellow', w: 3 });
        if (across > 0) { g.line([[Q[0], 0], Q], { c: 'blue', w: 1.5, dash: true, o: across }); g.line([[0, -0.07], [Q[0], -0.07]], { c: 'blue', w: 6, o: across, upto: end > 0 ? 1 : at(2) }); const o = Math.max(at(3) * (1 - up), end); g.line([[P[0], 0], P], { c: 'green', w: 1.5, dash: true, o }); g.line([[Q[0], -0.17], [P[0], -0.17]], { c: 'green', w: 6, o, upto: end > 0 ? 1 : at(3) }); }
        const h = up * (1 - end); if (h > 0) { const x = 1.1; g.line([[Q[0], Q[1]], [x, Q[1]]], { c: 'blue', w: 1.5, dash: true, o: h }); g.line([P, [x, P[1]]], { c: 'green', w: 1.5, dash: true, o: h }); g.line([[x, 0], [x, Q[1]]], { c: 'blue', w: 6, o: h, upto: up * 2 }); g.line([[x, Q[1]], [x, P[1]]], { c: 'green', w: 6, o: h, upto: Math.max(0, up * 2 - 1) }); }
        g.line([[0, 0], Q], { c: 'blue', w: 5, upto: at(0) }); g.line([Q, P], { c: 'green', w: 5, upto: at(0) * low }); g.line([[0, 0], P], { c: 'ink', w: 2 }); g.dot(P, { r: 7, c: 'yellow' });
      }, false);
      hud(g); const L = 254, row = (y, tex, c0, o) => g.tex(tex, [L, y], { align: 'left', size: 13, c: c0, o });
      row(34, `b = ${n0(b / RAD)}^\\circ`, 'yellow', 1); row(56, `a = ${n0(A / RAD)}^\\circ`, 'pink', at(1)); row(88, `\\cos b = ${n2(cb)}`, 'blue', 1); row(108, `\\sin b = ${n2(sb)}`, 'green', 1);
      const X = Math.max(at(2) * (1 - up), end), X2 = Math.max(at(3) * (1 - up), end), X3 = Math.max(at(4) * (1 - up), end), H = up * (1 - end); row(146, `\\cos b\\cos a = ${n2(cb * c)}`, 'blue', X); row(168, `-\\sin b\\sin a = ${n2(-sb * s)}`, 'green', X2); row(194, `\\cos(a+b) = ${n2(P[0])}`, 'ink', X3);
      row(146, `\\cos b\\sin a = ${n2(cb * s)}`, 'blue', H); row(168, `\\sin b\\cos a = ${n2(sb * c)}`, 'green', H); row(194, `\\sin(a+b) = ${n2(P[1])}`, 'ink', H); row(224, `\\sin(a+b) = ${n2(P[1])}`, 'soft', end);
      g.text(H > 0.5 ? 'the two shares of the height' : 'the two shares across', [130, 276], { size: 13, c: 'soft', o: Math.max(X, H) });
    },
  },
  '4.4': {
    title: 'Six lengths of one angle',
    beats: [
      { say: 'The point at the angle $t$ on the unit circle is $\\cos t$ across and $\\sin t$ up. Where are the other four functions?' },
      { say: 'Stand a wall on the circle at $(1, 0)$ and let the ray run on until it meets it. The height it reaches there is $\\tan t$.' },
      { say: 'The way along the ray to the wall is $\\sec t$. The big triangle is the small one enlarged: its base has grown from $\\cos t$ to 1.' },
      { say: 'Pythagoras on that triangle says $1 + \\tan^2 t = \\sec^2 t$. No new theorem, only a new size.' },
      { say: 'Lay a ceiling on the circle instead. The ray meets it at the distance $\\cot t$, and the way there is $\\csc t$: $1 + \\cot^2 t = \\csc^2 t$.' },
      { say: 'Turn the ray. Which of the lengths grow without limit at 90 degrees, and which at 0?' },
    ],
    controls: [slider('t', '$t$ in degrees', 22, 72, 1, 60, n0)],
    draw(g, at, v) {
      const end = at(5), t = mix(38, v.t, end) * RAD, c = Math.cos(t), s = Math.sin(t), T = s / c, C = c / s, wall = Math.max(at(1), 0), top = at(4);
      g.panel([8, 10, 250, 252], [-0.2, 2.65, -0.2, 2.67], () => {
        g.line([[-0.2, 0], [2.65, 0]], { c: 'soft', w: 1.5 }); g.line([[0, -0.2], [0, 2.67]], { c: 'soft', w: 1.5 }); g.line(arc(-0.1, PI / 2 + 0.1), { c: 'ink', w: 2 });
        g.poly([[0, 0], [1, 0], [1, T]], { c: 'yellow', w: 0, fill: 0.16, o: at(3) * (1 - top * (1 - end)) }); g.poly([[0, 0], [0, 1], [C, 1]], { c: 'pink', w: 0, fill: 0.16, o: top });
        g.line([[1, -0.2], [1, 2.67]], { c: 'faint', w: 2, o: wall }); g.line([[1, 0], [1, T]], { c: 'yellow', w: 5, o: wall, upto: wall });
        g.line([[0, 1], [2.65, 1]], { c: 'faint', w: 2, o: top }); g.line([[0, 1], [C, 1]], { c: 'pink', w: 5, o: top, upto: top });
        g.line([[0, 0], [1, T]], { c: 'red', w: 3, o: Math.max(at(2), 0), upto: at(2) }); g.line([[0, 0], [C, 1]], { c: 'soft', w: 2, dash: true, o: top }); g.line([[0, 0], [c, s]], { c: 'ink', w: 2.5 });
        g.line([[0, 0], [c, 0]], { c: 'blue', w: 5, upto: at(0) }); g.line([[c, 0], [c, s]], { c: 'green', w: 5, upto: at(0) }); g.dot([c, s], { r: 6, c: 'ink' });
      }, false);
      hud(g); const row = (y, tex, col, o) => g.tex(tex, [272, y], { align: 'left', size: 15, c: col, o });
      row(36, `\\cos t = ${n2(c)}`, 'blue', at(0)); row(62, `\\sin t = ${n2(s)}`, 'green', at(0)); row(98, `\\tan t = ${n2(T)}`, 'yellow', at(1)); row(124, `\\sec t = ${n2(1 / c)}`, 'red', at(2)); row(160, `\\cot t = ${n2(C)}`, 'pink', top); row(186, `\\csc t = ${n2(1 / s)}`, 'soft', top);
      g.tex('1 + \\tan^2 t = \\sec^2 t', [272, 222], { align: 'left', size: 13, o: at(3) }); g.tex('1 + \\cot^2 t = \\csc^2 t', [272, 246], { align: 'left', size: 13, o: top }); g.tex(`t = ${n0(t / RAD)}^\\circ`, [130, 282], { size: 14, c: 'soft' });
    },
  },
};
