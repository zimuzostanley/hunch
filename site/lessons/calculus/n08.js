// Chapters 8 and 9, third pass: a tolerance handed back through a chain, and a limit that is a height game.
import { mix, slider, range, n0, n2, hud } from './lib.js';

const G = (x) => 0.62 * x + 0.22 * x * x, F = (u) => 1.1 * u + 0.25 * u ** 3;
/** The widest band round 0 that h sends into (-e, e), found by walking outwards. */
const back = (h, e) => { let d = 0; while (d < 1.05 && Math.abs(h(d + 0.004)) < e && Math.abs(h(-d - 0.004)) < e) d += 0.004; return d; };

export default {
  '8.2': {
    title: 'A tolerance handed back along a chain',
    beats: [
      { say: 'The top line holds $x$. The function $g$ sends each $x$ to a place on the middle line, and $f$ sends that to the bottom line.' },
      { say: 'Is the chain of the two continuous? Name a band round the final value. Which $x$ are sure to land in it?' },
      { say: '$f$ is continuous. So your band has a band on the middle line: all that starts in it is sent into yours.' },
      { say: 'And $g$ is continuous. So the middle band, which is now the target, has a band on the top line.' },
      { say: 'Whatever starts in the top band passes the middle band and lands in yours. Two steps, and the chain is continuous.' },
      { say: 'However narrow you make the last band, the other two follow. That is all that has to be shown.' },
      { say: 'Now let $f$ jump just after its middle. How large may the jump be before no band works?' },
    ],
    controls: [slider('e', 'last band', 0.06, 0.8, 0.02, 0.5, n2), slider('j', 'jump of $f$', 0, 0.8, 0.02, 0.6, n2)],
    draw(g, at, v) {
      const end = at(6), e = mix(mix(0.55, 0.16, at(5)), v.e, end), j = v.j * end, f = (u) => F(u) + (u > 1e-9 ? j : 0), y = back(f, e), d = y > 0.01 ? back(G, y) : 0, Y = [54, 146, 238], X = (x) => 214 + 160 * x; hud(g);
      const band = (k, w, c, o) => g.line([[X(-w), Y[k]], [X(w), Y[k]]], { c, w: 16, o: 0.42 * o });
      band(2, e, 'yellow', at(1)); if (y > 0.01) band(1, y, 'green', at(2)); if (d > 0.01) band(0, d, 'blue', at(3));
      const n = 27, flow = at(0), hot = Math.max(at(4), end);
      range(n, (i) => -1 + (2 * i) / (n - 1)).forEach((x) => { const u = G(x), z = f(u), ok = Math.abs(x) < d, o = mix(0.6, 0.35, hot), c = 'soft', on = [[X(x), Y[0]], [X(u), Y[1]], [X(z), Y[2]]]; g.line([[X(x), Y[0]], [X(u), Y[1]]], { c, w: 1, o, upto: Math.min(1, flow * 2) }); if (Math.abs(z) < 1.15) g.line([[X(u), Y[1]], [X(z), Y[2]]], { c, w: 1, o, upto: Math.max(0, flow * 2 - 1) }); if (ok && hot > 0) g.line(on, { c: 'green', w: 2, upto: hot }); });
      Y.forEach((q, k) => { g.line([[X(-1.1), q], [X(1.1), q]], { c: 'ink', w: 2 }); g.line([[X(0), q - 7], [X(0), q + 7]], { c: 'ink', w: 2 }); g.tex(['x', 'u = g(x)', 'f(u)'][k], [6, q - 20], { align: 'left', size: 14, c: 'soft' }); });
      g.tex('g', [386, 100], { size: 17, c: 'soft', o: 1 }); g.tex('f', [386, 192], { size: 17, c: 'soft' });
      const s = (w) => (w > 0.01 ? `\\pm ${n2(w)}` : '\\text{none}'); g.tex(`\\text{top } ${s(d)}`, [20, 282], { align: 'left', size: 13, c: 'blue', o: at(3) }); g.tex(`\\text{middle } ${s(y)}`, [200, 282], { size: 13, c: 'green', o: at(2) }); g.tex(`\\text{last } \\pm ${n2(e)}`, [382, 282], { align: 'right', size: 13, c: 'yellow', o: at(1) });
    },
  },
  '9.2': {
    title: 'A limit with no number to settle at',
    beats: [
      { say: 'Near 0 the curve $\\frac{1}{x^2}$ climbs without end. No band of heights can hold it, so it has no limit that is a number.' },
      { say: 'So play for height. Your opponent names a height $H$ and says: you will not stay above it.' },
      { say: 'You answer with a distance. Everywhere in this strip, except at 0 itself, the curve is above $H$.' },
      { say: 'A larger height only makes the strip narrower. Its half width is $\\delta = \\frac{1}{\\sqrt H}$, and that is never 0.' },
      { say: 'This is all that $\\lim_{x \\to 0} \\frac{1}{x^2} = \\infty$ says: you win for every height. The curve never reaches a point called infinity.' },
      { say: 'Change the height and the power. For which powers do you win on both sides of 0?' },
    ],
    controls: [slider('h', 'height $H$', 3, 34, 1, 16, n0), slider('p', 'power of $x$', 1, 4, 1, 3, n0)],
    draw(g, at, v) {
      const end = at(5), p = end > 0.5 ? Math.round(v.p) : 2, H = mix(mix(7, 28, at(3)), v.h, end) - 22 * Math.sin(Math.PI * at(4)) * (1 - end), f = (x) => 1 / x ** p, d = H ** (-1 / p), low = p % 2 ? -14 : -2, both = p % 2 === 0;
      g.panel([40, 12, 340, 238], [-1.7, 1.7, low, 38], () => {
        const s = Math.max(at(2), end); g.rect(both ? -d : 0, low, both ? 2 * d : d, 38 - low, { c: 'green', w: 0, fill: 0.2 * s }); if (!both) g.rect(-d, low, d, 38 - low, { c: 'red', w: 0, fill: 0.14 * s });
        g.line([[-1.7, 0], [1.7, 0]], { c: 'soft', w: 1.5 }); g.line([[0, low], [0, 38]], { c: 'soft', w: 1.5, dash: true });
        for (const k of [-1, 1]) { const pts = range(161, (i) => { const x = k * (1.7 - (1.7 - 0.02) * (i / 160) ** 0.6); return [x, f(x)]; }).filter((q) => q[1] < 60 && q[1] > -30); g.line(pts, { c: 'blue', w: 3, upto: Math.max(at(0), 0.02) }); if (s > 0) g.line(pts.filter((q) => q[1] >= H), { c: 'green', w: 4.5, o: s }); }
        g.line([[-1.7, H], [1.7, H]], { c: 'yellow', w: 2.5, o: at(1), upto: at(1) }); g.dot([0, 0], { r: 5, c: 'back', o: s });
      }, true);
      hud(g); g.tex(`H = ${n0(H)}`, [40, 272], { align: 'left', size: 15, c: 'yellow', o: at(1) }); g.tex(`\\delta = ${n2(d)}`, [382, 272], { align: 'right', size: 15, c: 'green', o: at(2) }); g.text(both ? 'above H on both sides' : 'on the left it falls', [210, 272], { size: 13, c: both ? 'green' : 'red', o: end });
    },
  },
};
