// Chapter 12: the tangent to e^x always lands one unit behind; mirrored in y = x, the same triangle gives the slope of ln x.
import { mix, slider, n2, hud } from './lib.js';

export default {
  '12.1': {
    title: 'Why the slope of ln x is 1/x',
    beats: [
      { say: 'The curve $e^x$, and its tangent at one point. How far back does the tangent land on the axis?' },
      { say: 'The slope equals the height. So going back 1 brings the line down by the whole height, every time.' },
      { say: 'Move the point. The triangle grows, but its base is always exactly 1.', move: 4 },
      { say: 'Now hold a mirror along $y = x$. The curve turns into $\\ln x$, and the triangle turns with it.', move: 3 },
      { say: 'The mirror swapped the sides. The tangent to $\\ln x$ rises 1 while it runs a distance $x$. So its slope is $\\frac1x$.' },
      { say: 'One picture, two derivatives. Slide the point and tip the mirror back and forth. Where do both curves have slope 1?' },
    ],
    controls: [slider('t', 'point', -1.2, 1.38, 0.01, 1), slider('m', 'mirror', 0, 1, 0.01, 1)],
    draw(g, at, v) {
      const end = at(5), t = mix(mix(mix(1, -0.6, Math.min(1, at(2) * 2)), 1.3, Math.max(0, at(2) * 2 - 1)) - 0.9 * at(4), v.t, end), m = mix(at(3), v.m, end), h = Math.exp(t), F = ([x, y]) => [mix(x, y, m), mix(y, x, m)], on = at(1), lab = on * Math.max(0, 1 - 12 * Math.min(m, 1 - m));
      g.panel([14, 12, 372, 240], [-3.2, 5.8, -1.7, 4.106], () => {
        g.line([[-3.2, 0], [5.8, 0]], { c: 'soft', w: 1.5 }); g.line([[0, -1.7], [0, 4.106]], { c: 'soft', w: 1.5 });
        for (const k of [-3, -2, -1, 1, 2, 3, 4, 5]) g.line([[k, -0.07], [k, 0.07]], { c: 'soft', w: 1.5 }); for (const k of [-1, 1, 2, 3, 4]) g.line([[-0.07, k], [0.07, k]], { c: 'soft', w: 1.5 });
        g.line([[-1.7, -1.7], [4.1, 4.1]], { c: 'violet', w: 1.5, dash: true, o: Math.max(at(3), end) });
        const pts = []; for (let i = 0; i <= 140; i++) { const x = -5.5 + (i * 7.3) / 140; pts.push(F([x, Math.exp(x)])); } g.line(pts.slice(0, Math.max(2, Math.round(141 * at(0)))), { c: 'blue', w: 3 });
        g.poly([F([t - 1, 0]), F([t, 0]), F([t, h])], { c: 'green', w: 0, fill: 0.18, o: on });
        g.line([F([t - 2.6, -1.6 * h]), F([t + 1.5, 2.5 * h])], { c: 'yellow', w: 2.5, o: at(0) });
        g.line([F([t - 1, 0]), F([t, 0])], { c: 'green', w: 4, o: on }); g.line([F([t, 0]), F([t, h])], { c: 'red', w: 4, o: on });
        g.dot(F([t, h]), { c: 'text', r: 5.5, o: at(0) });
      });
      hud(g); g.tex(m < 0.5 ? 'y = e^x' : 'y = \\ln x', [386, 30], { align: 'right', size: 17, c: 'blue', o: at(0) * Math.max(0, 1 - 12 * Math.min(m, 1 - m)) });
      g.tex(m < 0.5 ? `\\text{rise } ${n2(h)}` : `\\text{run } ${n2(h)}`, [18, 276], { align: 'left', size: 16, c: 'red', o: lab }); g.tex(m < 0.5 ? '\\text{run } 1' : '\\text{rise } 1', [122, 276], { align: 'left', size: 16, c: 'green', o: lab });
      g.tex(m < 0.5 ? `\\text{slope } = \\frac{${n2(h)}}{1} = ${n2(h)}` : `\\text{slope } = \\frac{1}{${n2(h)}} = ${n2(1 / h)}`, [386, 276], { align: 'right', size: 16, c: 'yellow', o: lab });
    },
  },
};
