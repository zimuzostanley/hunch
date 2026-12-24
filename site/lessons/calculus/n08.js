// Chapters 8 and 9: functions that are broken nearly everywhere, a tolerance handed back through a chain, and a limit that is a height game.
import { mix, slider, range, n0, n2, n3, hud } from './lib.js';

const G = (x) => 0.62 * x + 0.22 * x * x, F = (u) => 1.1 * u + 0.25 * u ** 3;
/** The widest band round 0 that h sends into (-e, e), found by walking outwards. */
const back = (h, e) => { let d = 0; while (d < 1.05 && Math.abs(h(d + 0.004)) < e && Math.abs(h(-d - 0.004)) < e) d += 0.004; return d; };

const prime = (p, q) => { let [a, b] = [Math.abs(p), q]; while (b) [a, b] = [b, a % b]; return a === 1; }, C = Math.SQRT1_2;
/** The fractions in lowest terms from a to b with a bottom of at most n, as [p / q, q]. */
const fractions = (a, b, n) => range(n, (i) => i + 1).flatMap((q) => { const l = Math.ceil(a * q), h = Math.floor(b * q); return h < l ? [] : range(h - l + 1, (i) => l + i).filter((p) => prime(p, q)).map((p) => [p / q, q]); });
const ALL = fractions(-1, 1, 24), LOST = range(170, (k) => 2 * (((k + 1) * Math.SQRT2) % 1) - 1);

export default {
  '8.3': {
    title: 'Broken everywhere, or only at the fractions',
    beats: [
      { say: 'Give every rational number the height 1 and every irrational number the height 0. Only some of the points can be drawn, but both rows are dense.', move: 3 },
      { say: 'Pick a point and close in on it. However small the window is, it holds rational and irrational numbers.', move: 5 },
      { say: 'So close to every point the height is still both 1 and 0. No level $L$ is less than $\\frac12$ away from both. There is no limit anywhere: this function is continuous nowhere.', move: 4 },
      { say: 'Now multiply it by $x$. The rational points move onto the line $y = x$, the others stay on the axis.', move: 4 },
      { say: 'The two meet at 0. For any band round 0, a window just as wide keeps both inside. So this function is continuous at 0, and at no other point.', move: 4 },
      { say: 'A third function: 0 at the irrational numbers, and height $\\frac1q$ at the fraction $\\frac pq$ in lowest terms.', move: 4 },
      { say: 'Draw any level $\\varepsilon$. A height above it needs a small bottom $q$, and there are only finitely many such fractions here.', move: 4 },
      { say: 'Take an irrational point $c$. It is none of these few, so there is a gap $\\delta$ round it without them. Inside, all heights are below $\\varepsilon$: continuous at $c$.', move: 4 },
      { say: 'At a fraction the point itself sticks out, and the function is broken. Lower $\\varepsilon$ and watch the gap: it shrinks, but it never closes.' },
    ],
    controls: [slider('e', 'level $\\varepsilon$', 0.045, 0.6, 0.005, 0.08, n3)],
    draw(g, at, v) {
      const end = at(8), near = at(1) * (1 - at(2)), w = Math.exp(Math.log(0.02) * near), mid = C * near, slant = at(3), teeth = at(5), e = mix(0.22, v.e, end), third = at(5) > 0, show = 1 - near, low = mix(mix(-0.25, -1.15, slant), -0.12, teeth), top = mix(1.3, 1.12, teeth);
      const pts = near > 0 ? fractions(mid - w, mid + w, Math.min(64, Math.round(9 / Math.sqrt(w)) + Math.round(15 * show))) : ALL, h = ([x, q]) => mix(mix(1, x, slant), 1 / q, teeth), tall = at(6) > 0 ? ALL.filter(([, q]) => 1 / q >= e) : [], gap = Math.min(...ALL.filter(([, q]) => 1 / q >= e).map(([x]) => Math.abs(x - C)), 1 - C), at0 = at(4) * (1 - teeth);
      g.panel([24, 16, 352, 216], [mid - w * 1.05, mid + w * 1.05, low, top], () => {
        g.line([[mid - 2, 0], [mid + 2, 0]], { c: 'faint', w: 1 });
        const lost = near > 0 ? range(70, (k) => mid + w * (2 * (((k + 1) * Math.SQRT2) % 1) - 1)) : LOST; if (near > 0 && near < 1) LOST.forEach((x) => g.dot([x, 0], { c: 'pink', r: 1.8, o: show })); lost.forEach((x, i) => g.dot([x, 0], { c: 'pink', r: 1.8, o: near > 0 ? near : at(0) * 2 - i / lost.length }));
        if (at(2) > 0 && slant < 1) { const L = 0.5 + 0.28 * Math.sin(at(2) * 6.3), o = at(2) * (1 - slant); g.poly([[-2, L - 0.5], [2, L - 0.5], [2, L + 0.5], [-2, L + 0.5]], { c: 'yellow', w: 1, fill: 0.16, o }); g.line([[-2, L], [2, L]], { c: 'yellow', w: 2, o }); }
        if (at0 > 0) { const s = mix(0.9, 0.3, at(4)); g.poly([[-s, -s], [s, -s], [s, s], [-s, s]], { c: 'green', w: 2, fill: 0.2, o: at0 }); }
        if (at(7) > 0) { const d = gap * at(7); g.poly([[C - d, -0.03], [C + d, -0.03], [C + d, e], [C - d, e]], { c: 'green', w: 1.5, fill: 0.3 }); g.line([[C, -0.05], [C, e]], { c: 'green', w: 2 }); }
        if (at(6) > 0) g.line([[-1.05, e], [1.05, e]], { c: 'yellow', w: 2, upto: at(6) });
        pts.forEach((p, i) => { const y = h(p), hot = at(6) > 0 && 1 / p[1] >= e; if (third) g.line([[p[0], 0], [p[0], y]], { c: hot ? 'red' : 'blue', w: 1, o: 0.4 * teeth }); g.dot([p[0], y], { c: hot ? 'red' : 'blue', r: hot ? 3.6 : 2.4, o: near > 0 ? 1 : at(0) * 2 - i / pts.length }); });
      });
      hud(g); const lab = (s, y, o, c = 'soft') => g.tex(s, [200, y], { size: 15, c, o });
      const x0 = 24 + 176, px = (x) => 24 + (352 * (x + 1.05)) / 2.1; if (near <= 0) [-1, 0, 1].forEach((x) => g.text(String(x).replace('-', '−'), [px(x), 246], { size: 12, c: 'soft', o: at(0) })); else g.tex(`\\text{window of width } ${n3(2 * w)}`, [x0, 246], { size: 13, c: 'soft' });
      if (slant <= 0) { lab('\\text{rational: height } 1', 264, at(0), 'blue'); lab('\\text{irrational: height } 0', 284, at(0), 'pink'); } else if (!third) { lab('\\text{rational: height } x', 264, slant, 'blue'); lab('\\text{irrational: height } 0', 284, slant, 'pink'); }
      else if (at(6) <= 0) { lab('\\text{at } \\tfrac pq \\text{: height } \\tfrac1q', 264, teeth, 'blue'); lab('\\text{irrational: height } 0', 286, teeth, 'pink'); }
      else { lab(`\\varepsilon = ${n3(e)}\\text{, reached or passed by ${tall.length} fractions}`, 264, at(6), 'red'); if (at(7) > 0) { lab(`\\text{gap round } c \\text{: } \\delta = ${n3(gap)}`, 284, at(7), 'green'); g.tex('c', [px(C), 246], { size: 14, c: 'green', o: at(7) }); } }
    },
  },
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
