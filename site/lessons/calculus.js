import { clamp, during, mix } from './stage.js';

const f = (x) => 0.12 * x ** 3 - 0.55 * x * x + 0.9 * x + 1.1, df = (x) => 0.36 * x * x - 1.1 * x + 0.9;
const n1 = (x) => (Math.round(x * 10) / 10).toFixed(1).replace(/^-0\.0$/, '0.0'), n2 = (x) => (Math.round(x * 100) / 100).toFixed(2).replace(/^-0\.00$/, '0.00'), n3 = (x) => (Math.round(x * 1000) / 1000).toFixed(3).replace(/^-0\.000$/, '0.000'), n0 = (x) => String(Math.round(x));
const PI = Math.PI, RAD = PI / 180, range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const slider = (id, label, min, max, step, value, format = n2) => ({ id, label, min, max, step, value, format });
/** Stage pixels, y downwards, for captions. */
const hud = (g) => g.view([0, 400, 300, 0], true);
const math = (g, s, x, y, o = {}) => { hud(g); g.tex(s, [x, y], { align: 'left', ...o }); };
const word = (g, s, x, y, o = {}) => { hud(g); g.text(s, [x, y], { align: 'left', ...o }); };
/** Four-step path of a differential equation, as a list of points [t, ...y]. */
const path = (F, y, h, n) => { const out = [[0, ...y]], go = (k, c) => y.map((v, i) => v + c * k[i]); for (let i = 0; i < n; i++) { const t = i * h, a = F(t, y), b = F(t + h / 2, go(a, h / 2)), c = F(t + h / 2, go(b, h / 2)), d = F(t + h, go(c, h)); y = y.map((v, j) => v + (h / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); out.push([t + h, ...y]); } return out; };
/** A point of space seen from the side: x to the right, y going back, z up, turned by t degrees. */
const see = ([x, y, z], t = 25, tilt = 0.4) => { const c = Math.cos(t * RAD), s = Math.sin(t * RAD); return [c * x - s * y, z * Math.sqrt(1 - tilt * tilt) + (s * x + c * y) * tilt]; };

export default {
  1: {
    title: 'Why the area of a circle is πr²',
    beats: [
      { say: 'The rim of a circle is $2\\pi$ times its radius. That is what $\\pi$ means. But why should the area inside involve $\\pi$ too?' },
      { say: 'Cut the disc into thin rings, like the rings of a tree.' },
      { say: 'Take one ring and unroll it. It is almost a straight strip: as long as its rim, $2\\pi r$, and very thin.' },
      { say: 'Unroll them all and stand them in order of radius. The strips get longer steadily.' },
      { say: 'With thinner rings, the staircase of strips becomes a triangle.' },
      { say: 'Its base is $R$ and its height is $2\\pi R$. Half of base times height is $\\pi R^2$.' },
      { say: 'Cut, add up, and let the pieces shrink: that is calculus. Change the number of rings, with $R = 1$.' },
    ],
    controls: [slider('n', 'rings', 3, 60, 1, 12, n0)],
    draw(g, at, v) {
      const end = at(6), n = Math.round(mix(mix(8, 48, at(4)), v.n, end)), R = 70, c = [88, 158], x0 = 226, wide = 130, tall = 0.52, floor = 276;
      hud(g); g.circle(c, R, { c: 'blue', w: 3, to: 360 * at(0), o: 1 - 0.6 * at(3) }); g.line([c, [c[0] + R * at(0), c[1]]], { c: 'ink', w: 2, o: 1 - at(1) }); g.tex('R', [c[0] + 36, c[1]], { dy: -12, o: at(0) * (1 - at(1)) });
      const pick = Math.round(n * 0.72) - 1;
      for (let k = 0; k < n; k++) {
        const r = (R * (k + 1)) / n, go = k === pick ? Math.max(at(2), at(3)) : during(at(3), (0.5 * k) / n, 0.5 + (0.5 * k) / n), rr = mix(r - R / n / 2, r, go), L = 2 * PI * rr, s = mix(1, tall, go), bar = [x0 + (wide * (k + 0.5)) / n, floor - (L * tall) / 2], open = 1 - go, a = mix([c[0] - rr, c[1]], bar, go);
        const pts = range(49, (i) => { const u = i / 48 - 0.5; if (open < 1e-3) return [a[0], a[1] + u * L * s]; const p = (rr * s) / open, t = u * 2 * PI * open; return [a[0] + p * (1 - Math.cos(t)), a[1] + p * Math.sin(t)]; });
        const w = Math.max(1.2, mix(R, wide, go) / n - 1.2); if (go > 0.999) g.rect(bar[0] - w / 2, floor - L * tall, w, L * tall, { c: k === pick && at(4) < 0.5 ? 'yellow' : 'blue', w: 0, fill: 0.8 }); else g.line(pts, { c: k === pick && at(2) > 0 && at(4) < 0.5 ? 'yellow' : 'blue', w, o: at(1) * mix(0.55, 0.8, go) });
        if (go > 0.5) g.circle(c, r, { c: 'faint', w: 1, o: go });
      }
      g.line([[x0, floor], [x0 + wide, floor], [x0 + wide, floor - 2 * PI * R * tall], [x0, floor]], { c: 'yellow', w: 2.5, upto: at(5) });
      g.tex('2\\pi r', [300, 190], { align: 'right', c: 'yellow', o: at(2) * (1 - at(3)) });
      g.tex('R', [x0 + wide / 2, floor + 12], { o: at(5), size: 14 }); g.tex('2\\pi R', [x0 + wide + 6, 160], { align: 'left', c: 'yellow', o: at(5), size: 14 });
      g.tex('\\text{area} = \\tfrac12 \\times R \\times 2\\pi R = \\pi R^2', [16, 28], { align: 'left', c: 'yellow', o: at(5) * (1 - end) });
      g.tex(`\\text{strips add to } ${n3((PI * (n + 1)) / n)}`, [16, 24], { align: 'left', c: 'blue', o: end }); g.tex('\\pi = 3.142', [16, 48], { align: 'left', c: 'yellow', o: end });
    },
  },
  2: {
    title: 'Why changes inside a function work backwards',
    beats: [
      { say: 'Here is a graph of $f$. Its peak is reached when the input is 4.' },
      { say: 'Change the outside: $\\tfrac12 f(x)$. Every height is halved, just as you’d expect.' },
      { say: 'Now change the inside instead: $f(2x)$. You might expect it to get twice as wide.' },
      { say: 'Stand at $x$. The machine is fed $2x$, so its height comes from twice as far along.', move: 4 },
      { say: 'So the peak, which needs an input of 4, now arrives at $x = 2$. The graph is squeezed.' },
      { say: 'The same goes for $f(x+3)$. The input is 3 ahead, so everything happens 3 sooner, to the left.' },
      { say: 'The inside is about when, the outside is about how much. Set $a$ and $b$ in $f(ax+b)$ to bring the peak to $x = 6$.' },
    ],
    controls: [slider('a', '$a$', 0.4, 3, 0.1, 1, n1), slider('b', '$b$', -4, 4, 0.1, 0, n1)],
    draw(g, at, v) {
      const end = at(6), F = (u) => 0.35 + 2.6 * Math.exp(-((u - 4) ** 2) / 1.7) + 0.5 * Math.exp(-((u - 7) ** 2) / 0.5), sq = at(3) * (1 - at(5)), a = mix(mix(1, 2, sq), v.a, end), b = mix(3 * at(5), v.b, end), k = 1 - 0.5 * at(1) * (1 - at(2)), P = (4 - b) / a;
      g.panel([14, 14, 372, 250], [-0.6, 10, -0.7, 3.9], () => {
        g.axes({ step: 1, ystep: 0 }); g.plot(F, 0, 9.6, { c: 'blue', upto: at(0), o: mix(1, 0.45, at(1)) }); g.line([[4, 0], [4, F(4)]], { c: 'blue', dash: true, w: 1.5, o: at(0) * mix(1, 0.6, at(1)) });
        g.plot((x) => k * F(a * x + b), 0, 9.6, { c: 'yellow', o: Math.max(at(1) * (1 - at(2)), during(at(3), 0.5, 1)), upto: at(3) > 0 ? during(at(3), 0.35, 1) : 1, w: 3.5 });
        const guess = at(2) * (1 - during(at(3), 0, 0.3)); g.plot((x) => F(x / 2), 0, 9.6, { c: 'red', dash: true, w: 2, o: guess, upto: at(2) }); g.text('twice as wide?', [8, F(4)], { c: 'red', size: 13, dy: -14, o: guess });
        const walk = at(3) * (1 - at(4)), x = mix(0.4, 3.4, at(3)), y = F(2 * x);
        g.dot([x, 0], { c: 'yellow', o: walk }); g.line([[2 * x, 0], [2 * x, y]], { c: 'blue', w: 3, o: walk }); g.line([[2 * x, y], [x, y]], { c: 'soft', dash: true, w: 1.5, o: walk }); g.dot([x, y], { c: 'yellow', o: walk }); g.tex('x', [x, 0], { dy: 25, c: 'yellow', o: walk }); g.tex('2x', [2 * x, 0], { dy: 25, c: 'blue', o: walk * during(at(3), 0.1, 0.3) });
        const mark = Math.max(at(4), end); if (P > 0 && P < 9.6) { g.line([[P, 0], [P, F(4)]], { c: 'yellow', w: 2, dash: true, o: mark }); g.dot([P, F(4)], { c: 'yellow', o: mark }); g.tex(`${n2(P)}`.replace('.00', ''), [P, F(4)], { dy: -15, c: 'yellow', o: mark }); }
        g.arrow([4, 3.66], [P, 3.66], { c: 'yellow', w: 2, o: Math.max(at(4) * (1 - at(5)), during(at(5), 0.4, 1) * (1 - end)) });
      });
      const lab = (s, o, c = 'yellow') => math(g, s, 386, 28, { align: 'right', c, o }); lab('f(x)', at(0) * (1 - at(1)), 'blue'); lab('\\tfrac12 f(x)', at(1) * (1 - during(at(2), 0, 0.4))); lab('f(2x)', during(at(2), 0.5, 1) * (1 - during(at(5), 0, 0.4))); lab('f(x+3)', during(at(5), 0.5, 1) * (1 - during(end, 0, 0.4))); lab(`f(${n1(a)}x ${b < 0 ? '-' : '+'} ${n1(Math.abs(b))})`, during(end, 0.5, 1));
      word(g, 'dashed lines mark the peak', 386, 282, { align: 'right', size: 12, c: 'soft', o: at(4) });
    },
  },
  3: {
    title: 'The curve whose height is its slope',
    beats: [
      { say: 'This is $y = 2^x$. The higher it gets, the steeper it gets. How closely are the two linked?' },
      { say: 'Follow a point. The yellow bar is its height and the green bar is its slope. They grow in step.', move: 4.5 },
      { say: 'For base 2 the slope is always 0.69 of the height, wherever you stand.' },
      { say: 'For base 3 it is 1.10 of the height. Too much this time.' },
      { say: 'So somewhere between 2 and 3 there is a base for which the two bars match exactly.' },
      { say: 'That base is $e$, about 2.718. For $y = e^x$, the slope at any point is the height there.' },
      { say: 'Change the base, move the point, and see where the tangent meets the axis. For $e$ it is always 1 behind.' },
    ],
    controls: [slider('b', 'base', 1.4, 3.6, 0.01, 2.72), slider('x', '$x$', -1.5, 1.6, 0.01, 1)],
    draw(g, at, v) {
      const end = at(6), b = mix(mix(mix(2, 3, at(3)), Math.E, at(4)), v.b, end), x = mix(mix(mix(-1.6, 1.4, at(1)), 0.9, at(3)), v.x, end), y = b ** x, k = Math.log(b), s = y * k;
      g.panel([12, 12, 268, 276], [-2.9, 2.2, -0.55, 4.7], () => {
        g.axes({ step: 1 }); g.plot((t) => b ** t, -2.9, 2.2, { c: 'blue', upto: at(0), w: 3.5 });
        g.line([[x - 4 , y - 4 * s], [x + 4, y + 4 * s]], { c: 'green', w: 2, o: at(1) }); g.line([[x, 0], [x, y]], { c: 'yellow', w: 3, o: at(1) }); g.dot([x, y], { c: 'ink', o: at(1) });
        const foot = x - 1 / k, m = Math.max(at(5) * (1 - end), end); g.line([[foot, 0], [x, 0]], { c: 'pink', w: 5, o: m }); g.dot([foot, 0], { c: 'pink', o: m, r: 4 });
      });
      hud(g); const U = 40, base = 236, on = at(1); g.line([[300, base], [388, base]], { c: 'soft', w: 1.5, o: on }); g.rect(308, base - y * U, 30, y * U, { c: 'yellow', w: 0, fill: 0.85, o: on }); g.rect(350, base - s * U, 30, s * U, { c: 'green', w: 0, fill: 0.85, o: on });
      g.text('height', [323, base + 13], { size: 12, c: 'yellow', o: on }); g.text('slope', [365, base + 13], { size: 12, c: 'green', o: on });
      g.tex(`\\text{ratio} = ${n2(k)}`, [340, 276], { size: 13, o: at(2) }); g.tex(`y = ${n2(b)}^x`, [36, 28], { align: 'left', c: 'blue', o: at(0) });
      g.tex(`${n2(1 / k)}\\text{ behind}`, [36, 56], { align: 'left', c: 'pink', size: 14, o: at(5) });
    },
  },
  4: {
    title: 'Where the sine wave comes from',
    beats: [
      { say: 'A point walks round a circle of radius 1. Measure its angle by how far it has walked: that’s a radian.' },
      { say: 'Watch only its height above the middle. That height is the sine of the angle.' },
      { say: 'Plot the height against the distance walked, and the circle unrolls into a wave.', move: 5 },
      { say: 'After $2\\pi$ the point is back where it began, so the wave has to repeat for ever.' },
      { say: 'Where is the sine equal to $\\tfrac12$? A level line cuts the circle twice, so the wave takes that height twice each turn.' },
      { say: 'Move the point, and move the level. When does the line meet the wave only once in a turn, or never?' },
    ],
    controls: [slider('t', 'angle', 0, 6.28, 0.01, 1), slider('c', 'level', -1.2, 1.2, 0.01, 0.5)],
    draw(g, at, v) {
      const end = at(5), t = mix(mix(mix(1.1 * at(0), 2.2, at(1)) * (1 - during(at(2), 0, 0.12)) + 2 * PI * during(at(2), 0.12, 1), 2 * PI + 0.6 * at(3), at(3)), v.t, end), c = mix(0.5, v.c, end), o = at(4), C = [74, 150], R = 56, x0 = 148, U = 34, Y = (h) => C[1] - R * h, p = [C[0] + R * Math.cos(t), Y(Math.sin(t))];
      hud(g); g.circle(C, R, { c: 'soft', w: 2 }); g.line([[C[0] - R - 6, C[1]], [386, C[1]]], { c: 'soft', w: 1 }); g.circle(C, R, { c: 'blue', w: 5, from: 0, to: -Math.min(t, 2 * PI) / RAD }); g.line([C, p], { c: 'soft', w: 2 });
      g.line([[p[0], C[1]], p], { c: 'yellow', w: 4, o: at(1) });
      const w = Math.max(at(2), 0), turn = (k) => x0 + U * k; g.line(range(121, (i) => { const u = (t * i) / 120; return [turn(u), Y(Math.sin(u))]; }), { c: 'yellow', w: 3, o: w * (1 - end) }); g.line(range(121, (i) => { const u = (6.95 * i) / 120; return [turn(u), Y(Math.sin(u))]; }), { c: 'yellow', w: 3, o: Math.max(at(3), end) });
      g.line([p, [turn(t), p[1]]], { c: 'ink', w: 1, dash: true, o: w }); g.line([[x0, C[1]], [turn(t), C[1]]], { c: 'blue', w: 5, o: w * (1 - 0.6 * o) }); g.dot(p, { c: 'yellow' }); g.dot([turn(t), p[1]], { c: 'yellow', o: w });
      for (const [k, s] of [[PI, '\\pi'], [2 * PI, '2\\pi']]) { g.line([[turn(k), C[1] - 4], [turn(k), C[1] + 4]], { c: 'ink', w: 1.5, o: w }); g.tex(s, [turn(k) + (k > 4 ? 14 : 0), C[1] + 16], { size: 13, o: w }); }
      const on = o; g.line([[10, Y(c)], [386, Y(c)]], { c: 'green', w: 2, dash: true, o: on }); if (Math.abs(c) <= 1) for (const a of [Math.asin(c), PI - Math.asin(c)]) { const q = (a + 2 * PI) % (2 * PI); g.dot([turn(q), Y(c)], { c: 'green', r: 5, o: on }); g.dot([C[0] + R * Math.cos(a), Y(c)], { c: 'green', r: 5, o: on }); }
      g.tex(`\\text{angle } ${n2(t % 6.2832 || t)}`, [16, 26], { align: 'left', c: 'blue', o: Math.max(at(0) * (1 - at(3)), end) }); g.tex(`\\sin = ${n2(Math.sin(t))}`, [130, 26], { align: 'left', c: 'yellow', o: Math.max(at(1) * (1 - at(3)), end) });
      const hits = Math.abs(c) > 1.0001 ? 'none' : Math.abs(c) > 0.9999 ? 'one' : 'two'; g.text(`meets the wave: ${hits}`, [386, 26], { align: 'right', c: 'green', o: end });
    },
  },
  5: {
    title: 'What a limit does and doesn’t see',
    beats: [
      { say: 'This graph has a hole. At $x = 2$ the function has no value at all.' },
      { say: 'Yet walk towards 2 from the left, and there is no doubt which height you’re heading for.' },
      { say: 'Coming from the right leads to the same height, 3. We call 3 the limit at 2.' },
      { say: 'Give the function a value there, any value. The limit doesn’t notice: it only asks about nearby points.' },
      { say: 'Now lift the right-hand piece. The two walks head for different heights, so there is no single limit.' },
      { say: 'Choose how far off to stand, and how big the jump is. When do the two heights agree as you close in?' },
    ],
    controls: [slider('h', 'distance', 0.01, 1.6, 0.01, 0.8), slider('j', 'jump', -1.5, 1, 0.05, 0.9)],
    draw(g, at, v) {
      const end = at(5), j = mix(at(4) * 0.9, Math.abs(v.j) < 0.024 ? 0 : v.j, end), L = (x) => 3 - 0.5 * (2 - x) - 0.22 * (2 - x) ** 2, R = (x) => 3 + j - 0.35 * (x - 2) + 0.16 * (x - 2) ** 2, hl = mix(mix(mix(1.7, 0.05, at(1)), 1.2, during(at(4), 0, 0.3)), 0.05, during(at(4), 0.4, 1)), hr = mix(mix(mix(1.8, 0.05, at(2)), 1.2, during(at(4), 0, 0.3)), 0.05, during(at(4), 0.4, 1)), a = mix(hl, v.h, end), b = mix(hr, v.h, end), hole = (p, o = 1) => { g.dot(p, { c: 'back', r: 5, o }); g.dot(p, { c: 'blue', r: 5, ring: true, o }); };
      g.panel([10, 10, 380, 264], [-0.5, 5, -0.4, 4.6], () => {
        g.axes({ step: 1 }); g.plot(L, 0, 2, { c: 'blue', upto: during(at(0), 0, 0.5), w: 3.5 }); g.plot(R, 2, 4.8, { c: 'blue', upto: during(at(0), 0.5, 1), w: 3.5 }); g.line([[2, 0], [2, 4.4]], { c: 'faint', w: 1.5, o: at(0) });
        const pl = [2 - a, L(2 - a)], pr = [2 + b, R(2 + b)]; g.line([[0, pl[1]], pl], { c: 'yellow', dash: true, w: 1.5, o: at(1) }); g.dot(pl, { c: 'yellow', o: at(1), r: 6 }); g.line([[4.9, pr[1]], pr], { c: 'green', dash: true, w: 1.5, o: at(2) }); g.dot(pr, { c: 'green', o: at(2), r: 6 });
        hole([2, 3], during(at(0), 0.6, 1)); if (Math.abs(j) > 0.02) hole([2, 3 + j]); g.dot([2, mix(3, 1.75, during(at(3), 0.1, 1))], { c: 'blue', r: 6, o: during(at(3), 0, 0.1) });
      });
      math(g, `\\text{from the left: } ${n2(L(2 - a))}`, 176, 206, { c: 'yellow', size: 14, align: 'right', o: at(1) }); math(g, `\\text{from the right: } ${n2(R(2 + b))}`, 386, 206, { c: 'green', size: 14, align: 'right', o: at(2) });
      const agree = Math.abs(j) < 0.02; word(g, agree ? 'one limit: 3' : 'no limit: the sides disagree', 386, 286, { align: 'right', size: 13, bold: true, c: agree ? 'ink' : 'red', o: Math.max(at(2) * (1 - during(at(4), 0, 0.2)), during(at(4), 0.6, 1)) });
    },
  },
  6: {
    title: 'The game behind the definition of a limit', view: [0, 4, 0, 3],
    beats: [
      { say: 'The claim: as $x$ tends to 2, $f(x)$ tends to 3. How could you convince a doubter?' },
      { say: 'The doubter draws a band round 3, from $3-\\varepsilon$ to $3+\\varepsilon$, and says: keep the curve inside that.' },
      { say: 'You answer with a distance $\\delta$. Every $x$ within $\\delta$ of 2 must have its height in the band.' },
      { say: 'Too wide, and the curve escapes through the top or bottom. Narrow it until nothing escapes.' },
      { say: 'The doubter tightens the band. You reply with a smaller $\\delta$.', move: 4 },
      { say: 'If you have a reply to every $\\varepsilon$, however small, the limit is proved. That is the whole definition.' },
      { say: 'Play both sides. For each $\\varepsilon$, find the largest $\\delta$ that works.' },
    ],
    controls: [slider('e', '$\\varepsilon$', 0.1, 1.2, 0.01, 0.6), slider('d', '$\\delta$', 0.02, 1.2, 0.01, 0.7)],
    draw(g, at, v) {
      const F = (x) => 3 + 0.8 * (x - 2) + 0.28 * (x - 2) ** 2, end = at(6), best = (e) => { let d = 0; while (d < 1.6 && Math.abs(F(2 + d) - 3) < e && Math.abs(F(2 - d) - 3) < e) d += 0.002; return d; }, e = mix(mix(mix(0.8, 0.3, during(at(4), 0, 0.45)), 0.12, at(5)), v.e, end), good = 0.94 * best(e), d = mix(mix(mix(1.15 * during(at(2), 0, 1), good, at(3)), at(4) > 0 ? mix(0.94 * best(0.8), 0.94 * best(mix(0.3, 0.12, at(5))), at(4) < 1 ? during(at(4), 0.55, 1) : 1) : good, at(4) > 0 ? 1 : 0), v.d, end), ok = d <= best(e) + 0.004;
      g.panel([10, 10, 380, 252], [-0.35, 4.3, -0.6, 5.3], () => {
        g.axes({ step: 1 }); g.rect(0, 3 - e, 4.3, 2 * e, { c: 'green', w: 1, fill: 0.16, o: at(1) }); g.rect(2 - d, 0, 2 * d, 5.3, { c: 'yellow', w: 1, fill: 0.12, o: at(2) });
        g.plot(F, 0, 4.2, { c: 'blue', w: 2.5, upto: at(0), o: mix(1, 0.6, at(2)) }); const steps = 60; for (let i = 0; i < steps; i++) { const x = 2 - d + (2 * d * i) / steps, y = x + (2 * d) / steps, inn = Math.abs(F((x + y) / 2) - 3) < e; g.line([[x, F(x)], [y, F(y)]], { c: inn ? 'ink' : 'red', w: 5, o: at(2) }); }
        g.dot([2, 3], { c: 'back', r: 5, o: at(0) }); g.dot([2, 3], { c: 'blue', r: 5, ring: true, o: at(0) });
        g.tex('3+\\varepsilon', [4.2, 3 + e], { align: 'right', dy: -10, size: 13, c: 'green', o: at(1) }); g.tex('3-\\varepsilon', [4.2, 3 - e], { align: 'right', dy: 11, size: 13, c: 'green', o: at(1) });
      });
      math(g, `\\varepsilon = ${n2(e)}`, 16, 282, { c: 'green', o: at(1) }); math(g, `\\delta = ${n2(d)}`, 100, 282, { c: 'yellow', o: at(2) });
      const on = during(at(2), 0.5, 1); word(g, ok ? 'every height is in the band' : 'some heights escape (red)', 386, 282, { align: 'right', bold: true, size: 13, c: ok ? 'ink' : 'red', o: on });
    },
  },
  7: {
    title: 'Why sin x over x tends to 1',
    beats: [
      { say: 'At $x = 0$, the fraction $\\frac{\\sin x}{x}$ is $\\frac00$, which says nothing. So trap it between things we do know.' },
      { say: 'Take an angle $x$ in a circle of radius 1. This triangle has area $\\tfrac12 \\sin x$.' },
      { say: 'The slice of the circle contains it. Its area is $\\tfrac12 x$, a share of the whole disc.' },
      { say: 'And this taller triangle contains the slice. Its area is $\\tfrac12 \\tan x$.' },
      { say: 'So $\\sin x < x < \\tan x$. Now shrink the angle, and watch the three areas close up.', move: 4.5 },
      { say: 'Divide by $x$: the fraction is squeezed between $\\cos x$ and 1, and $\\cos x$ tends to 1. It has nowhere else to go.' },
      { say: 'Shrink the angle yourself. How small must it be for the fraction to pass 0.99?' },
    ],
    controls: [slider('x', '$x$', 0.03, 0.9, 0.01, 0.6)],
    draw(g, at, v) {
      const end = at(6), x = mix(mix(0.85, 0.22, at(4)), v.x, end), O = [30, 254], R = 176, p = (t, r = 1) => [O[0] + R * r * Math.cos(t), O[1] - R * r * Math.sin(t)], A = p(0), B = p(x), T = [O[0] + R, O[1] - R * Math.tan(x)], tall = Math.min(1, 232 / (R * Math.tan(x)));
      hud(g); g.circle(O, R, { c: 'soft', w: 1.5, from: 0, to: -90, o: 0.7 }); g.line([[O[0], O[1]], [O[0] + R + 14, O[1]]], { c: 'soft', w: 1.5 }); g.line([O, p(x * at(0), 1)], { c: 'ink', w: 2 }); g.circle(O, 30, { c: 'ink', w: 2, from: 0, to: (-x * at(0)) / RAD }); g.tex('x', [O[0] + 44 * Math.cos(x / 2), O[1] - 44 * Math.sin(x / 2)], { size: 15, o: at(0) * (x > 0.3 ? 1 : 0) });
      const cut = tall < 1 ? [O[0] + R, O[1] - 232] : T; g.poly(tall < 1 ? [O, A, cut, [O[0] + 232 / Math.tan(x), O[1] - 232]] : [O, A, T], { c: 'red', fill: 0.35, w: 2.5, o: at(3) }); g.circle(O, R, { c: 'yellow', w: 3, from: 0, to: (-x) / RAD, fill: 0.45, o: at(2) }); g.poly([O, A, B], { c: 'blue', fill: 0.75, w: 2, o: at(1) }); g.line([[B[0], O[1]], B], { c: 'ink', w: 2, dash: true, o: at(1) * (1 - at(4)) }); g.tex('\\sin x', [B[0] - 6, (O[1] + B[1]) / 2], { size: 14, align: 'right', o: at(1) * (1 - at(4)) });
      const row = (y, name, val, c, o) => { g.tex(name, [262, y], { align: 'left', c, o, size: 16 }); g.rect(320, y - 8, 0.0001 + 62 * Math.min(1.35, val / (x || 1)) * 0.74, 16, { c, w: 0, fill: 0.8, o }); };
      row(40, '\\sin x', Math.sin(x), 'blue', at(1)); row(68, 'x', x, 'yellow', at(2)); row(96, '\\tan x', Math.tan(x), 'red', at(3));
      const o = Math.max(at(4) > 0 ? at(4) : 0, end); g.tex(`\\text{floor: } \\cos x = ${n3(Math.cos(x))}`, [242, 150], { align: 'left', c: 'soft', o: at(5) }); g.tex(`\\frac{\\sin x}{x} = ${n3(Math.sin(x) / x)}`, [242, 184], { align: 'left', o }); g.tex('\\text{ceiling: } 1', [242, 216], { align: 'left', c: 'soft', o: at(5) });
      g.text('bars: size compared with x', [386, 120], { align: 'right', size: 12, c: 'soft', o: at(3) });
    },
  },
  8: {
    title: 'Cornering a solution',
    beats: [
      { say: 'This curve starts below the axis and ends above it, in one unbroken line. So it has to cross somewhere. Where?' },
      { say: 'Look at the middle. The curve is below the axis there, so a crossing must be in the right half.' },
      { say: 'Halve again and keep the half whose ends disagree. Again, and again.', move: 5 },
      { say: 'The interval halves every time and always holds a crossing. It closes in on one exact point.' },
      { say: 'Continuity did the work. Break the curve, and it can go from below to above without ever touching zero.' },
      { say: 'So two signs and no break guarantee a solution. Choose a height to hunt for, and how many halvings to do.' },
    ],
    controls: [slider('n', 'halvings', 0, 9, 1, 3, n0), slider('c', 'height', -0.9, 1.4, 0.05, 0.4)],
    draw(g, at, v) {
      const end = at(5), F = (x) => -1.1 + 0.32 * x + 0.05 * x * x + 0.42 * Math.sin(1.7 * x), gap = at(4) * (1 - end), c = mix(0, v.c, end), last = Math.round(v.n), depth = mix(at(1) + 4 * at(2) + 2 * at(3), v.n, end), n = end > 0.5 ? last : Math.floor(depth + 1e-6); let a = 0, b = 6; const cuts = []; for (let i = 0; i < n; i++) { const m = (a + b) / 2; cuts.push(m); if (F(m) < c) a = m; else b = m; }
      g.panel([10, 12, 380, 226], [-0.3, 6.3, -1.7, 2.7], () => {
        g.axes({ y: [-1.6, 2.6] }); g.line([[0, c], [6.3, c]], { c: 'green', w: 2, o: Math.max(end, 0.001) }); g.rect(a, -1.6, b - a, 4.2, { c: 'yellow', w: 1.5, fill: 0.16, o: at(1) * (1 - gap) });
        const br = 3.0839, low = (x) => F(x) - 0.45 * gap * Math.exp(1.2 * (x - br)), high = (x) => F(x) + 0.55 * gap * Math.exp(-1.2 * (x - br)); g.plot(low, 0, br, { c: 'blue', w: 3.5, upto: during(at(0), 0, 0.6) }); g.plot(high, br, 6, { c: 'blue', w: 3.5, upto: during(at(0), 0.6, 1) });
        g.dot([0, F(0)], { c: 'red', o: at(0) }); g.dot([6, high(6)], { c: 'green', o: at(0) }); g.text('below', [0, F(0)], { dx: 28, dy: 12, size: 13, c: 'red', o: at(0) }); g.text('above', [6, F(6)], { dx: -30, dy: -6, size: 13, c: 'green', o: at(0) });
        cuts.forEach((m, i) => { if (i > n - 3) { g.line([[m, c], [m, F(m)]], { c: F(m) < c ? 'red' : 'green', w: 2, o: 1 - gap }); g.dot([m, F(m)], { c: F(m) < c ? 'red' : 'green', r: 4, o: 1 - gap }); } });
        const z = (() => { let l = 0, r = 6; for (let i = 0; i < 40; i++) { const m = (l + r) / 2; if (F(m) < c) l = m; else r = m; } return l; })(); g.dot([z, c], { c: 'ink', r: 6, ring: true, o: at(3) * (1 - gap) }); g.dot([br, low(br)], { c: 'back', r: 5, o: gap }); g.dot([br, low(br)], { c: 'blue', r: 5, ring: true, o: gap }); g.dot([br, high(br)], { c: 'blue', r: 5, o: gap });
      });
      math(g, `\\text{between } ${n3(a)} \\text{ and } ${n3(b)}`, 16, 262, { c: 'yellow', o: at(1) * (1 - gap) }); math(g, `\\text{width } ${n3(b - a)}`, 386, 262, { align: 'right', c: 'soft', o: at(1) * (1 - gap) }); word(g, 'from below to above with no crossing', 200, 262, { align: 'center', c: 'red', o: during(at(4), 0.5, 1) * (1 - end) });
    },
  },
  9: {
    title: 'What a curve becomes from far away',
    beats: [
      { say: 'Close to, this curve climbs, turns over and starts to fall: $y = \\frac{2x^2+5x}{x^2+3}$.' },
      { say: 'Zoom out along $x$. The climb shrinks into the corner, and the rest lies down along a level line.', move: 5 },
      { say: 'For large $x$ the $x^2$ terms drown the others, so the fraction is almost $\\frac{2x^2}{x^2} = 2$.' },
      { say: 'Almost, but how nearly? Put a thin strip round 2.' },
      { say: 'Beyond some point $M$ the curve goes into the strip and never comes out again.' },
      { say: 'A thinner strip only moves $M$ further out. That is what a limit at infinity promises. Try it.' },
    ],
    controls: [slider('e', 'strip', 0.05, 0.8, 0.01, 0.2)],
    draw(g, at, v) {
      const end = at(5), F = (x) => (2 * x * x + 5 * x) / (x * x + 3), e = mix(0.4, v.e, end), far = mix(6, 110, at(1)), M = (() => { let m = 400; while (m > 0.5 && Math.abs(F(m) - 2) < e) m -= 0.1; return m; })();
      g.panel([12, 14, 376, 236], [-0.04 * far, far, -0.35, 4], () => {
        g.axes({ step: far > 60 ? 20 : far > 25 ? 10 : far > 12 ? 5 : 1, ystep: 1 }); g.rect(0, 2 - e, far, 2 * e, { c: 'green', w: 1, fill: 0.2, o: at(3) }); g.line([[0, 2], [far, 2]], { c: 'green', w: 1.5, dash: true, o: at(2) });
        g.plot(F, 0, far, { c: 'blue', w: 3.5, upto: at(0), n: 400 }); const m = at(4); g.line([[M, 0], [M, 3.6]], { c: 'yellow', w: 2, o: m }); g.plot(F, M, far, { c: 'yellow', w: 5, o: m, upto: m }); g.dot([M, F(M)], { c: 'yellow', o: m });
      });
      math(g, `M = ${n1(M)}`, 386, 28, { align: 'right', c: 'yellow', o: at(4) }); math(g, `2 \\pm ${n2(e)}`, 386, 52, { align: 'right', c: 'green', o: at(3) }); math(g, 'y \\to 2', 268, 28, { align: 'left', c: 'green', o: at(2) * (1 - at(3)) });
      word(g, 'the curve stays in the strip from here on', 386, 280, { align: 'right', size: 13, c: 'yellow', o: at(4) });
    },
  },
  10: {
    title: 'What a slope at one point means',
    beats: [
      { say: 'This curve bends all the time. So what could it mean to ask how steep it is at one single point?' },
      { say: 'Steepness needs two points. Take a second one, a distance $h$ to the right, and join them.' },
      { say: 'The slope of that line is rise over run: how far it climbs, divided by $h$.' },
      { say: 'Now slide the second point in. The rise and the run both shrink towards nothing.', move: 4 },
      { say: 'But their ratio doesn’t shrink. It settles on one number, and the line settles on the tangent.' },
      { say: 'Look closer and you can see why. Zoom in far enough and the curve is straight.', move: 4 },
      { say: 'That settled ratio is the derivative. Move the point, and shrink $h$ yourself.' },
    ],
    controls: [{ id: 'x', label: '$x$', min: 0.2, max: 4.4, step: 0.01, value: 2.6, format: n2 }, { id: 'h', label: '$h$', min: 0.01, max: 1.6, step: 0.01, value: 0.01, format: n2 }],
    draw(g, at, v) {
      const end = at(6), x = mix(2.6, v.x, end), h = mix(mix(1.6, 0.05, at(3)), v.h, end), zoom = at(5) * (1 - end);
      const k = mix(1, 0.045, zoom), cx = mix(3, x, zoom), cy = mix(2.1, f(x), zoom);
      g.view([cx - 3.6 * k, cx + 3.6 * k, cy - 2.7 * k, cy + 2.7 * k]);
      g.axes({ step: 1, o: 1 - zoom, y: [-0.6, 3.3], x: [-0.6, 6.4] });
      g.plot(f, cx - 3.8 * k, cx + 3.8 * k, { c: 'blue', w: 3.5, upto: at(0) });
      const p = [x, f(x)], q = [x + h, f(x + h)], s = (q[1] - p[1]) / h, tri = at(2) * (1 - zoom);
      const L = 4 * k, on = at(1);
      g.line([[x - L * on, p[1] - s * L * on], [x + L * on, p[1] + s * L * on]], { c: 'yellow', w: 2.5, o: on });
      if (h > 0.25) { g.line([p, [q[0], p[1]]], { c: 'green', w: 3, o: tri }); g.line([[q[0], p[1]], q], { c: 'red', w: 3, o: tri }); g.tex('h', [x + h / 2, p[1]], { c: 'green', o: tri, dy: 13 }); g.text('rise', [q[0], (p[1] + q[1]) / 2], { c: 'red', o: tri * (q[1] < 4.2 ? 1 : 0), align: 'left', dx: 8 }); }
      g.dot(q, { c: 'yellow', o: at(1), r: 5 }); g.dot(p, { c: 'ink', r: 6 });
      g.panel([0, 0, 400, 60], [0, 400, 60, 0], () => {
        g.tex(`\\frac{\\text{rise}}{h} = \\frac{${(h * s).toFixed(4)}}{${h.toFixed(4)}} = ${n2(s)}`, [16, 32], { align: 'left', size: 17, c: 'yellow', o: at(2) });
        g.tex(`f'(x) = ${n2(df(x))}`, [386, 32], { align: 'right', size: 17, o: at(4) });
      });
    },
  },
  11: {
    title: 'The product rule is a growing rectangle',
    beats: [
      { say: 'Two lengths, $f$ and $g$, both changing with time. Their product is the area of a rectangle.' },
      { say: 'Let a moment pass. $f$ grows by a little, $df$, and $g$ grows by a little, $dg$.' },
      { say: 'What did the area gain? A strip along the side, $g$ tall and $df$ wide.' },
      { say: 'A strip along the top, $f$ wide and $dg$ tall. And a scrap in the corner, $df$ by $dg$.' },
      { say: 'Take a shorter moment. The strips get thinner, but the corner shrinks both ways, so it dies much faster.', move: 4 },
      { say: 'What’s left, per unit of time, is the product rule: $(fg)\' = f\'g + fg\'$. Two strips, one for each side.' },
      { say: 'Choose the size of the moment. Watch what share of the gain the corner takes.' },
    ],
    controls: [slider('t', 'moment $dt$', 0.02, 1, 0.01, 0.6)],
    draw(g, at, v) {
      const end = at(6), dt = mix(mix(0.9 * at(1), 0.12, at(4)), v.t, end), F = 150, G = 116, df = 62 * dt, dg = 74 * dt, O = [44, 262], k = at(2), q = at(3); hud(g);
      g.rect(O[0], O[1] - G, F, G, { c: 'blue', w: 2, fill: 0.35 * at(0), o: Math.max(0.01, at(0)) }); g.tex('f', [O[0] + F / 2, O[1] + 14], { c: 'blue', o: at(0) }); g.tex('g', [O[0] - 14, O[1] - G / 2], { c: 'blue', o: at(0) });
      g.poly([[O[0], O[1]], [O[0] + F + df, O[1]], [O[0] + F + df, O[1] - G - dg], [O[0], O[1] - G - dg]], { c: 'soft', w: 1.5, fill: 0.05, o: at(1) });
      g.rect(O[0] + F, O[1] - G, df, G * k, { c: 'yellow', w: 0, fill: 0.8, o: k }); g.rect(O[0], O[1] - G - dg, F * q, dg, { c: 'green', w: 0, fill: 0.8, o: q }); g.rect(O[0] + F, O[1] - G - dg, df, dg, { c: 'red', w: 0, fill: 0.9, o: during(q, 0.5, 1) });
      const lab = at(1) * (dt > 0.3 ? 1 : 0); g.tex('df', [O[0] + F + df / 2, O[1] + 14], { c: 'yellow', size: 14, o: lab }); g.tex('dg', [O[0] - 16, O[1] - G - dg / 2], { c: 'green', size: 14, o: lab });
      const x = 284, line = (y, s, c, o) => g.tex(s, [x, y], { align: 'left', c, o, size: 15 }); line(84, 'g\\,df', 'yellow', k); line(112, 'f\\,dg', 'green', q); line(140, 'df\\,dg', 'red', q);
      const parts = [G * df, F * dg, df * dg], all = parts[0] + parts[1] + parts[2]; [[84, 'yellow', k], [112, 'green', q], [140, 'red', q]].forEach(([y, c, o], i) => all > 1 && g.text(`${(100 * parts[i] / all).toFixed(i === 2 ? 1 : 0)}%`, [386, y], { align: 'right', c, size: 14, o: o }));
      g.text('share of the gain', [386, 58], { align: 'right', size: 12, c: 'soft', o: k }); g.tex("(fg)' = f'g + fg'", [388, 196], { align: 'right', o: at(5), size: 14 });
    },
  },
  '11.1': {
    title: 'Why the chain rule multiplies',
    beats: [
      { say: 'A number $x$ goes through one function to give $u$, and $u$ goes through another to give $y$. Three rulers, one scale.' },
      { say: 'Here $u = x^2$ and $y = \\tfrac12 u^2$. Move $x$ and the others follow, at their own speeds.', move: 4 },
      { say: 'Stop, and nudge $x$ by a little. On the second ruler the nudge comes out bigger, by a factor $\\frac{du}{dx}$.' },
      { say: 'The second function stretches that nudge again, by its own factor $\\frac{dy}{du}$.' },
      { say: 'One stretch after another: the factors multiply. $\\frac{dy}{dx} = \\frac{dy}{du} \\times \\frac{du}{dx}$.' },
      { say: 'The second factor is measured at $u$, because that is what the second function receives. Move $x$: which links stretch, and which shrink?' },
    ],
    controls: [slider('x', '$x$', 0.2, 1.9, 0.01, 0.7)],
    draw(g, at, v) {
      const end = at(5), x = mix(mix(mix(0.3, 1.8, at(1)), 1.3, during(at(2), 0, 0.4)), v.x, end), u = x * x, y = u * u / 2, d = 0.1, nx = x + d, nu = nx * nx, ny = nu * nu / 2, U = 40, x0 = 34, Y = [58, 148, 238], X = (t) => x0 + U * t, on = during(at(2), 0.3, 0.7); hud(g);
      const names = ['x', 'u', 'y'], col = ['yellow', 'green', 'pink']; Y.forEach((h, i) => { const o = during(at(0), i * 0.25, 0.5 + i * 0.25), top = [8.6, 8.6, 8.6][i]; g.line([[x0, h], [X(top), h]], { c: 'soft', w: 2, o }); for (let k = 0; k <= 8; k++) { g.line([[X(k), h - 4], [X(k), h + 4]], { c: 'soft', w: 1, o }); g.text(String(k), [X(k), h + 14], { size: 11, c: 'soft', o }); } g.tex(names[i], [16, h], { c: col[i], o }); });
      const go = at(1), a = during(at(2), 0.5, 1), b = at(3), P = [x, u, y], Q = [nx, nu, ny];
      g.line([[X(x), Y[0]], [X(u), Y[1]]], { c: 'faint', w: 2, o: go }); g.line([[X(u), Y[1]], [X(y), Y[2]]], { c: 'faint', w: 2, o: go });
      g.poly([[X(x), Y[0]], [X(nx), Y[0]], [X(nu), Y[1]], [X(u), Y[1]]], { c: 'green', w: 1, fill: 0.25, o: a }); g.poly([[X(u), Y[1]], [X(nu), Y[1]], [X(ny), Y[2]], [X(y), Y[2]]], { c: 'pink', w: 1, fill: 0.25, o: b });
      P.forEach((p, i) => { g.line([[X(p), Y[i]], [X(Q[i]), Y[i]]], { c: col[i], w: 7, o: [on, a, b][i] }); g.dot([X(p), Y[i]], { c: col[i], o: i ? go : Math.max(go, at(0)) }); });
      const right = 386; g.tex(`\\frac{du}{dx} \\approx ${n2((nu - u) / d)}`, [right, 104], { align: 'right', c: 'green', size: 15, o: a }); g.tex(`\\frac{dy}{du} \\approx ${n2((ny - y) / (nu - u))}`, [right, 194], { align: 'right', c: 'pink', size: 15, o: b }); g.tex(`\\frac{dy}{dx} \\approx ${n2((ny - y) / d)}`, [right, 278], { align: 'right', size: 15, o: at(4) }); g.tex(`${n2((nu - u) / d)} \\times ${n2((ny - y) / (nu - u))} = ${n2((ny - y) / d)}`, [34, 278], { align: 'left', size: 15, o: at(4) });
    },
  },
  12: {
    title: 'Why the slope of sine is cosine',
    beats: [
      { say: 'A point is walking round a circle of radius 1. After a distance $t$, its height is $\\sin t$.' },
      { say: 'Let it take one tiny step, $dt$, along the circle. How much height does it gain?' },
      { say: 'Look closely at the step. It is a tiny straight line, at right angles to the radius.' },
      { say: 'So this small triangle has the same angles as the big one. The big one has slant side 1 and base $\\cos t$.' },
      { say: 'The small one has slant side $dt$, so its height is $\\cos t \\times dt$. The slope of sine is $\\cos t$.' },
      { say: 'At the start the step goes straight up. At the top it goes sideways, and height stands still.', move: 4 },
      { say: 'Move the point. Where does the height fall fastest, and what is the cosine there?' },
    ],
    controls: [slider('t', '$t$', 0, 6.28, 0.01, 0.7)],
    draw(g, at, v) {
      const end = at(6), t = mix(mix(mix(0.72 * at(0), 0.02, during(at(5), 0, 0.3)), PI / 2, during(at(5), 0.4, 1)), v.t, end), C = [112, 158], R = 92, c = Math.cos(t), s = Math.sin(t), P = [C[0] + R * c, C[1] - R * s], L = 58; hud(g);
      g.circle(C, R, { c: 'soft', w: 2 }); g.line([[C[0] - R - 8, C[1]], [C[0] + R + 8, C[1]]], { c: 'soft', w: 1 }); g.circle(C, R, { c: 'blue', w: 5, from: 0, to: -t / RAD });
      g.poly([C, [P[0], C[1]], P], { c: 'blue', w: 2, fill: 0.2 * at(3), o: Math.max(0.35, at(3)) }); g.line([[P[0], C[1]], P], { c: 'yellow', w: 4 }); g.line([C, [P[0], C[1]]], { c: 'green', w: 4, o: at(3) });
      const q = [P[0] - L * s, P[1] - L * c]; const on = at(1); g.line([P, q], { c: 'ink', w: 3, o: on, upto: on }); g.dot(P, { c: 'yellow' });
      const tri = at(2); g.poly([P, [P[0], q[1]], q], { c: 'pink', w: 1.5, fill: 0.3, o: tri }); g.line([P, [P[0], q[1]]], { c: 'yellow', w: 4, o: at(4) });
      if (Math.abs(c) > 0.3) { g.tex('\\cos t', [(C[0] + P[0]) / 2, C[1] + (s >= 0 ? 15 : -15)], { c: 'green', size: 14, o: at(3) }); } if (Math.abs(s) > 0.35 && Math.abs(c) > 0.55) g.tex('\\sin t', [P[0] + (c >= 0 ? -6 : 6), C[1] - 0.28 * R * s], { c: 'yellow', size: 14, align: c >= 0 ? 'right' : 'left', o: at(0) * (1 - during(at(5), 0, 0.2)) });
      g.tex('dt', [(P[0] + q[0]) / 2 - 22 * c, (P[1] + q[1]) / 2 + 22 * s], { size: 14, o: on * (1 - at(5)) });
      g.text('step drawn large', [16, 282], { size: 12, c: 'soft', align: 'left', o: on });
      const x0 = 246, W = 140 / (2 * PI), Y = (h) => C[1] - 60 * h; g.line([[x0, C[1]], [386, C[1]]], { c: 'soft', w: 1, o: at(4) }); g.line(range(100, (i) => { const a = (i * 2 * PI) / 99; return [x0 + W * a, Y(Math.sin(a))]; }), { c: 'yellow', w: 3, o: at(4), upto: at(4) }); const T = 22; const m = c * 60 / W, h = T / Math.hypot(1, m); const o5 = Math.max(at(5), end); g.line([[x0 + W * t - h, Y(s) + m * h], [x0 + W * t + h, Y(s) - m * h]], { c: 'green', w: 3, o: Math.max(at(4), o5) }); g.dot([x0 + W * t, Y(s)], { c: 'yellow', o: at(4) });
      g.tex(`\\text{height} = ${n2(s)}`, [x0, 34], { align: 'left', c: 'yellow', size: 15, o: at(4) }); g.tex(`\\text{slope} = \\cos t = ${n2(c)}`, [x0, 60], { align: 'left', c: 'green', size: 15, o: at(4) });
    },
  },
  13: {
    title: 'A sliding ladder',
    beats: [
      { say: 'A ladder 5 m long leans on a wall. Its foot is pulled away at a steady 1 m/s. How fast does the top come down?' },
      { say: 'Watch. The foot keeps a steady pace, but the top doesn’t. It starts slowly and then rushes.', move: 5 },
      { say: 'The two are tied together: at every instant $x^2 + y^2 = 25$. Neither can move without the other.' },
      { say: 'In a short time $x$ changes by $dx$ and $y$ by $dy$. Keeping the length at 5 forces $x\\,dx + y\\,dy = 0$.' },
      { say: 'So the top moves at $\\frac{x}{y}$ times the foot’s speed. Low on the wall, $y$ is small, and that ratio is huge.' },
      { say: 'Move the foot. Where are the two speeds equal? Where is the top four times as fast?' },
    ],
    controls: [slider('x', 'foot $x$', 0.3, 4.9, 0.01, 4)],
    draw(g, at, v) {
      const end = at(5), x = mix(mix(mix(mix(mix(0.8, 1.2, at(0)), 4.86, at(1)), 3, at(2)), 4.7, at(4)), v.x, end), y = Math.sqrt(25 - x * x), vy = x / y;
      g.panel([8, 8, 250, 284], [-0.55, 5.6, -0.75, 5.6], () => {
        g.line([[0, 5.5], [0, 0], [5.5, 0]], { c: 'soft', w: 3 }); g.circle([0, 0], 5, { c: 'faint', w: 1.5, from: 0, to: 90, o: at(2) }); g.poly([[0, 0], [x, 0], [0, y]], { c: 'blue', w: 0, fill: 0.15, o: at(2) });
        const nudge = at(3) * (1 - during(at(4), 0, 0.3)), x2 = x + 0.6 * at(3), y2 = Math.sqrt(Math.max(0, 25 - x2 * x2)); g.line([[x2, 0], [0, y2]], { c: 'soft', w: 4, dash: true, o: nudge }); g.line([[x, 0], [x2, 0]], { c: 'yellow', w: 8, o: nudge }); g.line([[0, y], [0, y2]], { c: 'red', w: 8, o: nudge }); g.tex('dx', [(x + x2) / 2, 0], { dy: 15, c: 'yellow', size: 14, o: nudge }); g.tex('dy', [0, (y + y2) / 2], { dx: -13, c: 'red', size: 14, o: nudge });
        g.line([[x, 0], [0, y]], { c: 'ink', w: 6 }); g.dot([x, 0], { c: 'yellow', r: 6 }); g.dot([0, y], { c: 'red', r: 6 });
        const k = 0.55; g.arrow([x, 0], [x + k, 0], { c: 'yellow', w: 4, o: at(0) }); g.arrow([0, y], [0, Math.max(-0.7, y - k * Math.min(vy, 7))], { c: 'red', w: 4, o: at(0) });
        g.tex(`x = ${n1(x)}`, [x / 2, 0], { dy: 15, c: 'yellow', size: 14, o: at(2) }); if (y > 0.9) g.tex('y', [0, y / 2], { dx: -10, c: 'red', size: 14, o: at(2) }); g.tex('5', [x / 2, y / 2], { dx: 12, dy: -12, o: at(2) });
      }, false);
      hud(g); const X = 276, bar = (h, w, c, name, val) => { g.text(name, [X, h - 18], { align: 'left', size: 13, c }); g.rect(X, h - 8, 110 * Math.min(1, w / 5), 16, { c, w: 0, fill: 0.85 }); g.text(val, [386, h - 18], { align: 'right', size: 13, c }); };
      bar(56, 1, 'yellow', 'foot', '1.0 m/s'); bar(108, vy, 'red', 'top', `${n1(vy)} m/s`);
      g.tex('x^2 + y^2 = 25', [X, 152], { align: 'left', size: 15, o: at(2) }); g.tex('x\\,dx + y\\,dy = 0', [X, 184], { align: 'left', size: 15, o: at(3) }); g.tex(`\\frac{x}{y} = \\frac{${n2(x)}}{${n2(y)}} = ${n2(vy)}`, [X, 224], { align: 'left', size: 15, c: 'red', o: at(4) });
    },
  },
  14: {
    title: 'How wrong is a tangent line?',
    beats: [
      { say: 'Near one point, a curve looks like its tangent. So use the easy line in place of the hard curve.' },
      { say: 'Step away by $dx$. The line gives an estimate, the curve has the truth, and the red gap is the error.' },
      { say: 'Halve the step. The gap does better than halve: it drops to about a quarter.' },
      { say: 'Halve again, a quarter again. The error behaves like $dx^2$.' },
      { say: 'Why? The line already matches height and slope. All it misses is the bend, and a bend needs room to show.' },
      { say: 'So the error is about $\\tfrac12 f\'\'(a)\\,dx^2$. Change the step and the bend, and compare the last two numbers.' },
    ],
    controls: [slider('d', '$dx$', 0.05, 2, 0.05, 1), slider('b', 'bend', -0.9, 1.2, 0.1, 0.6, n1)],
    draw(g, at, v) {
      const end = at(5), b = mix(0.6, v.b, end), a = 1.6, d = mix(mix(mix(2 * at(1), 1, at(2)), 0.5, at(3)), v.d, end), F = (x) => 1 + 0.55 * (x - a) + (b / 2) * (x - a) ** 2 + 0.03 * (x - a) ** 3, T = (x) => 1 + 0.55 * (x - a), x = a + d, err = F(x) - T(x);
      g.panel([10, 10, 270, 280], [-0.4, 4.3, -0.5, 4.4], () => {
        g.axes({}); g.plot(F, 0, 4.3, { c: 'blue', w: 3.5 }); g.line([[-0.4, T(-0.4)], [4.3, T(4.3)]], { c: 'yellow', w: 2.5, upto: at(0) }); g.dot([a, 1], { c: 'ink' });
        g.line([[a, 1], [x, 1]], { c: 'soft', w: 2, dash: true, o: at(1) }); g.line([[x, T(x)], [x, F(x)]], { c: 'red', w: 5, o: at(1) }); g.tex('dx', [(a + x) / 2, 1], { dy: 13, size: 14, c: 'soft', o: at(1) * (d > 0.4 ? 1 : 0) });
        const arc = at(4) * (1 - end); g.plot((t) => F(t), a, a + 2, { c: 'pink', w: 6, o: arc, upto: at(4) });
      });
      hud(g); const X = 292, side = (k) => 80 * Math.abs((b / 2) * k * k) / 1.2; g.text('error', [X, 26], { align: 'left', c: 'red', size: 13, o: at(1) }); [[2, at(1), 0], [1, at(2), 1], [0.5, at(3), 2]].forEach(([k, o, i]) => { const e = Math.abs(F(a + k) - T(a + k)), hh = 62 * Math.min(1.5, e / 1.44), o2 = o * (1 - end); g.rect(X + i * 32, 132 - hh, 22, hh, { c: 'red', w: 0, fill: 0.85, o: o2 }); g.text(String(k), [X + 11 + i * 32, 144], { size: 12, c: 'soft', o: o2 }); g.text(n2(e), [X + 11 + i * 32, 124 - hh], { size: 12, c: 'red', o: o2 }); }); void side;
      g.tex(`${n3(err)}`, [X, 50], { align: 'left', c: 'red', o: end }); g.text('½ × bend × dx²', [X, 84], { align: 'left', c: 'pink', size: 12, o: end }); g.tex(n3((b / 2) * d * d), [X, 106], { align: 'left', c: 'pink', o: end });
      g.tex('\\tfrac12 f\'\'(a)\\,dx^2', [X, 190], { align: 'left', c: 'pink', size: 15, o: at(4) });
    },
  },
  15: {
    title: 'Somewhere, the speed equals the average',
    beats: [
      { say: 'A journey: distance against time. Over the whole trip the average speed is the slope of this straight line.' },
      { say: 'Was the car ever going at exactly that speed? Its speed at a moment is the slope of the curve there.' },
      { say: 'Lift the line without tilting it. It cuts the curve in two places, and they draw together.', move: 4.5 },
      { say: 'At the last possible touch the line is a tangent. There, the curve’s slope equals the average slope.' },
      { say: 'It works for any smooth curve between any two points. That’s the Mean Value Theorem.' },
      { say: 'Move the ends. There is always at least one such moment. Can you find ends that give two?' },
    ],
    controls: [slider('a', 'start', 0, 2.5, 0.05, 2), slider('b', 'end', 3, 6, 0.05, 5.2)],
    draw(g, at, v) {
      const end = at(5), F = (x) => 0.35 + 0.5 * x + 0.45 * Math.sin(1.05 * x), D = (x) => 0.5 + 0.4725 * Math.cos(1.05 * x), a = mix(0.3, v.a, end), b = mix(mix(3.3, 5.6, at(4)), v.b, end), m = (F(b) - F(a)) / (b - a), gap = (x) => F(x) - F(a) - m * (x - a), cs = []; for (let i = 0; i < 300; i++) { const x = a + ((b - a) * i) / 300, y = x + (b - a) / 300; if ((D(x) - m) * (D(y) - m) < 0) cs.push((x + y) / 2); } const c = cs[0] ?? (a + b) / 2, lift = gap(c) * at(2) * (1 - at(4)), L = (x) => F(a) + m * (x - a) + lift;
      g.panel([10, 10, 380, 246], [-0.4, 6.5, -0.45, 4.2], () => {
        g.axes({}); g.plot(F, 0, 6.3, { c: 'blue', w: 3.5 }); g.line([[a, F(a)], [b, F(b)]], { c: 'yellow', w: 2.5, upto: at(0), o: 1 }); g.dot([a, F(a)], { c: 'ink' }); g.dot([b, F(b)], { c: 'ink' });
        const slide = at(1) * (1 - during(at(2), 0, 0.2)), s = mix(a, b, 0.5 - 0.5 * Math.cos(at(1) * 5)), w = 0.6; g.line([[s - w, F(s) - w * D(s)], [s + w, F(s) + w * D(s)]], { c: 'green', w: 4, o: slide }); g.dot([s, F(s)], { c: 'green', o: slide });
        g.line([[a - 0.2, L(a - 0.2)], [b + 0.3, L(b + 0.3)]], { c: 'yellow', w: 2.5, dash: true, o: at(2) * (1 - at(4)) });
        const t = Math.max(at(3), end); for (const k of cs) { const z = 0.9; g.line([[k - z, F(k) - z * m], [k + z, F(k) + z * m]], { c: 'green', w: 4, o: t }); g.dot([k, F(k)], { c: 'green', o: t }); g.line([[k, 0], [k, F(k)]], { c: 'green', dash: true, w: 1.5, o: t }); }
      });
      math(g, `\\text{average slope} = ${n2(m)}`, 16, 278, { c: 'yellow', size: 15, o: at(0) }); math(g, cs.length === 1 ? `\\text{equal at } ${n2(cs[0])}` : `\\text{equal at } ${cs.map(n2).join(' \\text{ and } ')}`, 386, 278, { align: 'right', c: 'green', size: 15, o: at(3) }); const s = mix(a, b, 0.5 - 0.5 * Math.cos(at(1) * 5)); math(g, `\\text{slope here} = ${n2(D(s))}`, 386, 278, { align: 'right', c: 'green', size: 15, o: at(1) * (1 - during(at(2), 0, 0.2)) });
    },
  },
  16: {
    title: 'Reading a curve from its slope',
    beats: [
      { say: 'Walk along this curve from left to right, and note only one thing: the slope under your feet.' },
      { say: 'Plot that slope underneath as you go. This lower graph is $f\'$.', move: 5 },
      { say: 'Uphill, the lower graph is above its axis. Downhill, it’s below. The sign tells you which way you’re going.' },
      { say: 'At the top of a hill it crosses from above to below. At the bottom of a valley, from below to above.' },
      { say: 'And where the lower graph turns round, the curve changes from bending one way to bending the other: an inflection.' },
      { say: 'Move along. The curve’s height is never shown below, only its steepness. Find the steepest descent.' },
    ],
    controls: [slider('x', '$x$', 0, 6, 0.01, 1)],
    draw(g, at, v) {
      const F = (x) => 1.2 + 0.09 * (x ** 3 - 9 * x * x + 21 * x), D = (x) => 0.09 * (3 * x * x - 18 * x + 21), end = at(5), top = 3 - Math.sqrt(2), low = 3 + Math.sqrt(2), x = mix(mix(mix(mix(0.05 + 0.6 * at(0), 6, at(1)), top, at(3)), 3, at(4)), v.x, end), split = at(2), done = Math.max(at(1), 0);
      const seg = (fn, o, w = 3.5) => { for (const [a, b, c] of [[0, top, 'green'], [top, low, 'red'], [low, 6, 'green']]) g.plot(fn, a, b, { c, w, o, n: 60 }); };
      g.panel([10, 8, 380, 150], [-0.4, 6.4, 0.4, 3.1], () => { g.plot(F, 0, 6, { c: 'blue', w: 3.5, o: 1 - split }); seg(F, split); const s = D(x), w = 0.55; g.line([[x - w, F(x) - w * s], [x + w, F(x) + w * s]], { c: 'yellow', w: 3 }); g.dot([x, F(x)], { c: 'yellow', r: 6 }); for (const t of [top, low]) g.dot([t, F(t)], { c: 'ink', r: 7, ring: true, o: at(3) }); g.dot([3, F(3)], { c: 'pink', r: 9, ring: true, o: at(4) }); g.text('inflection', [3, F(3)], { dx: 40, dy: -4, size: 13, c: 'pink', o: at(4) }); g.text('top', [top, F(top)], { dy: -16, size: 13, o: at(3) }); g.text('bottom', [low, F(low)], { dy: 17, size: 13, o: at(3) }); });
      g.panel([10, 160, 380, 132], [-0.4, 6.4, -0.95, 2.1], () => {
        g.line([[-0.1, 0], [6.4, 0]], { c: 'soft', w: 1.5, o: Math.max(0.01, at(0)) }); g.plot(D, 0, mix(0.001, end ? 6 : x, done || 0.001), { c: 'yellow', w: 3, o: at(1) * (1 - split) }); const cut = [[0, top, 'green'], [top, low, 'red'], [low, 6, 'green']]; for (const [a, b, c] of cut) g.area(D, a, b, { c, fill: 0.35, o: split }); seg(D, split, 3);
        for (const t of [top, low]) g.line([[t, -0.9], [t, 1.15]], { c: 'ink', w: 1.5, dash: true, o: at(3) * 0.7 }); g.dot([3, D(3)], { c: 'pink', r: 9, ring: true, o: at(4) }); g.dot([x, D(x)], { c: 'yellow', o: at(1), r: 6 }); g.line([[x, 0], [x, D(x)]], { c: 'yellow', w: 2, o: at(1) });
        g.text('uphill: above', [0.95, 1.55], { size: 12, c: 'green', align: 'left', o: split }); g.text('downhill: below', [3, 0.32], { size: 12, c: 'red', o: split });
      });
      hud(g); g.tex(`f'(x) = ${n2(D(x))}`, [226, 180], { c: 'yellow', size: 15, o: at(1) });
    },
  },
  17: {
    title: 'Folding the largest box',
    beats: [
      { say: 'A square sheet, 12 cm a side. Cut a square from each corner, and fold up the flaps to make an open box.' },
      { say: 'Tiny cuts make a wide tray that holds very little. How big should they be?' },
      { say: 'Cut deeper and the walls rise, but the base shrinks. The volume climbs, then falls.', move: 5 },
      { say: 'So somewhere between there is a best cut. At the very top of the graph, the slope is zero.' },
      { say: 'Set $V\'(x) = 0$. Here $V = x(12-2x)^2$, and the slope vanishes at $x = 2$. That holds 128 cm³.' },
      { say: 'Near the top a small error hardly matters. Try a cut of 1.8 or 2.2, then a cut of 4.' },
    ],
    controls: [slider('x', 'cut', 0.2, 5.8, 0.1, 1.5, n1)],
    draw(g, at, v) {
      const end = at(5), x = mix(mix(mix(2, 0.2, at(1)), 5.6, at(2)), 2, at(3)), c = mix(x, v.x, end), fold = 90 * at(0) * RAD, V = (t) => t * (12 - 2 * t) ** 2, h = 6 - c, z = c * Math.sin(fold), out = c * Math.cos(fold), P = (p) => see(p, 28, 0.55);
      g.panel([6, 40, 214, 220], [-9, 9, -8.6, 9.9], () => {
        const sheet = [[-6, -6], [6, -6], [6, 6], [-6, 6]].map(([a, b]) => P([a, b, 0])); g.poly(sheet, { c: 'soft', w: 1, fill: 0.04, o: 0.6 });
        g.poly([[-h, -h, 0], [h, -h, 0], [h, h, 0], [-h, h, 0]].map(P), { c: 'blue', w: 2, fill: 0.3 }); const e = h + out;
        for (const q of [[[-h, h, 0], [h, h, 0], [h, e, z], [-h, e, z]], [[-h, -h, 0], [-h, h, 0], [-e, h, z], [-e, -h, z]], [[h, -h, 0], [h, h, 0], [e, h, z], [e, -h, z]], [[-h, -h, 0], [h, -h, 0], [h, -e, z], [-h, -e, z]]]) g.poly(q.map(P), { c: 'yellow', w: 2, fill: 0.22 });
      }, false);
      g.panel([226, 52, 164, 180], [-0.9, 6.4, -18, 150], () => { g.axes({ step: 1, ystep: 0, o: at(1), y: [0, 145] }); g.plot(V, 0, end > 0 || at(3) > 0 ? 6 : mix(0.001, Math.max(0.2, c), at(1)), { c: 'green', w: 3.5, o: at(1) }); g.line([[2 - 1.4, 128], [2 + 1.4, 128]], { c: 'ink', w: 2, dash: true, o: at(3) }); g.dot([c, V(c)], { c: 'green', r: 6, o: at(1) }); g.line([[c, 0], [c, V(c)]], { c: 'green', w: 1.5, dash: true, o: at(1) }); });
      math(g, `\\text{cut } x = ${n1(c)}`, 16, 26, { c: 'yellow', o: at(0) }); math(g, `V = ${n1(c)} \\times ${n1(12 - 2 * c)}^2 = ${n1(V(c))}`, 386, 26, { align: 'right', c: 'green', o: at(1) }); math(g, "V'(x) = 12(x-2)(x-6)", 386, 266, { align: 'right', o: at(4), size: 15 });
    },
  },
  18: {
    title: 'What 0/0 looks like up close',
    beats: [
      { say: 'Two curves, both passing through zero at the same point. What does $\\frac{f}{g}$ tend to there?' },
      { say: 'Putting $x = 0$ gives $\\frac00$. But to the side of it, both heights are ordinary numbers. Compare them.' },
      { say: 'Move closer. Both heights go to zero, yet their ratio settles down.', move: 4 },
      { say: 'Zoom in with the point and you see why. Up close, each curve is just a straight line through zero.', move: 4.5 },
      { say: 'For two lines through the same zero, the ratio of heights is the ratio of slopes: $\\frac32$.' },
      { say: 'That’s L’Hôpital’s rule: at $\\frac00$, compare the slopes instead. Slide $x$ towards 0 and watch the two ratios meet.' },
    ],
    controls: [slider('x', '$x$', 0.01, 0.9, 0.01, 0.6)],
    draw(g, at, v) {
      const A = (x) => 1.5 * Math.sin(2 * x), B = (x) => Math.exp(1.4 * x) - 1 + 0.6 * x, sa = 3, sb = 2, end = at(5), x = mix(mix(mix(0.8, 0.1, at(2)), 0.05, at(3)), v.x, end), k = mix(mix(1, 0.075, at(3)), clamp(1.15 * v.x, 0.05, 1), end);
      g.panel([10, 10, 270, 280], [-0.18 * k, 1.05 * k, -0.45 * k, 2.6 * k], () => {
        g.axes({}); g.line([[0, 0], [2, 2 * sa]], { c: 'soft', w: 1.5, dash: true, o: at(4) }); g.line([[0, 0], [2, 2 * sb]], { c: 'soft', w: 1.5, dash: true, o: at(4) });
        g.plot(A, -0.18 * k, 1.05 * k, { c: 'blue', w: 3.5, upto: during(at(0), 0, 0.7) }); g.plot(B, -0.18 * k, 1.05 * k, { c: 'pink', w: 3.5, upto: during(at(0), 0.3, 1) });
        const o = at(1), d = 0.012 * k; g.line([[x - d, 0], [x - d, A(x)]], { c: 'blue', w: 5, o }); g.line([[x + d, 0], [x + d, B(x)]], { c: 'pink', w: 5, o }); g.dot([0, 0], { c: 'ink' }); g.tex('x', [x, 0], { dy: 15, o, size: 14 });
      });
      const X = 292; math(g, `\\frac{f}{g} = \\frac{${n3(A(x))}}{${n3(B(x))}}`, X, 50, { size: 15, o: at(1) }); math(g, `= ${n3(A(x) / B(x))}`, X, 88, { o: at(1), c: 'yellow' }); math(g, "\\frac{f'(0)}{g'(0)} = \\frac{3}{2}", X, 150, { size: 15, o: at(4) }); math(g, '= 1.500', X, 188, { o: at(4), c: 'yellow' });
      word(g, 'f', X, 250, { c: 'blue', bold: true, o: at(0) }); g.line([[X + 14, 250], [X + 44, 250]], { c: 'blue', w: 4, o: at(0) }); word(g, 'g', X, 272, { c: 'pink', bold: true, o: at(0) }); g.line([[X + 14, 272], [X + 44, 272]], { c: 'pink', w: 4, o: at(0) });
    },
  },
  19: {
    title: 'Newton’s method: follow the tangent down',
    beats: [
      { say: 'Where does this curve cross the axis? Suppose you can’t solve the equation exactly.' },
      { say: 'Start with a guess. Go up to the curve, and pretend the curve is its tangent there.' },
      { say: 'A straight line is easy to solve. Slide down the tangent to the axis: that’s the next guess.' },
      { say: 'Repeat. The closer you are, the more the curve looks like its tangent, so each step is far better than the last.' },
      { say: 'Once a guess is close, the number of correct digits roughly doubles at every step.' },
      { say: 'But a bad start can throw you a long way: where the tangent is nearly flat, it lands far off. Move the start.' },
    ],
    controls: [slider('x', 'start', 0.3, 5, 0.01, 1.15)],
    draw(g, at, v) {
      const F = (x) => 0.16 * x ** 3 - 0.45 * x * x + 0.2 * x - 0.9, D = (x) => 0.48 * x * x - 0.9 * x + 0.2, end = at(5), x0 = mix(4.5, v.x, end), xs = [x0]; for (let i = 0; i < 6; i++) xs.push(clamp(xs[i] - F(xs[i]) / (Math.abs(D(xs[i])) < 1e-6 ? 1e-6 : D(xs[i])), -1e4, 1e4)); const steps = Math.max(at(2) + 3 * at(3), 4 * during(end, 0.4, 1)), up = Math.max(at(1), 0);
      g.panel([10, 10, 380, 200], [-1.1, 5.7, -2.1, 6.4], () => {
        g.axes({}); g.plot(F, -1.1, 5.6, { c: 'blue', w: 3.5, upto: at(0) });
        for (let i = 0; i < 4; i++) { const a = xs[i], b = xs[i + 1], go = clamp(steps - i), y = F(a), rise = i ? during(go, 0, 0.35) : up; if (Math.abs(a) > 60) break; g.line([[a, 0], [a, y]], { c: 'soft', w: 1.5, dash: true, upto: rise }); g.dot([a, y], { c: 'yellow', r: 4, o: rise }); if (i === 0) g.line([[a - 0.5, y - 0.5 * D(a)], [a + 0.5, y + 0.5 * D(a)]], { c: 'yellow', w: 2.5, o: at(1) }); g.line([[a, y], [b, 0]], { c: 'yellow', w: 2.5, upto: during(go, i ? 0.35 : 0, 1) }); g.dot([b, 0], { c: 'green', r: 5, o: during(go, 0.8, 1) }); } g.dot([xs[0], 0], { c: 'ink', r: 5, o: up });
      });
      hud(g); for (let i = 0; i <= 4; i++) { const o = i === 0 ? up : i < 4 ? during(steps - i + 1, 0.6, 1) : during(steps - 3, 0.6, 1), x = 46 + i * 77, a = xs[i]; g.tex(`x_${i}`, [x, 226], { size: 14, c: i ? 'green' : 'ink', o }); g.text(Math.abs(a) > 999 ? 'far off' : a.toFixed(4).replace('-', '−'), [x, 248], { size: 13, mono: true, c: i ? 'green' : 'ink', o }); }
      let r = 3; for (let i = 0; i < 30; i++) r -= F(r) / D(r); for (let i = 0; i <= 4; i++) { const e = Math.abs(xs[i] - r), good = e < 1e-12 ? 12 : Math.max(0, -Math.log10(e)), o = Math.max(at(4), end); g.rect(46 + i * 77 - 28, 264, 56 * Math.min(1, good / 6), 8, { c: 'yellow', w: 0, fill: 0.9, o: o || 0.0001 }); } g.text('correct decimal digits (full bar is 6)', [200, 284], { size: 12, c: 'yellow', o: at(4) });
    },
  },
  20: {
    title: 'Area from rectangles',
    beats: [
      { say: 'How much area is under this curve? No formula from school covers a shape like this.' },
      { say: 'Rectangles we can do. Stand a few under the curve, each as tall as the curve at its left edge.' },
      { say: 'They miss some parts and poke out of others. Add them up for a first estimate.' },
      { say: 'Use more, thinner rectangles. The mistakes are slivers near the top, and they shrink.', move: 5 },
      { say: 'The totals settle on one number. That number is what we mean by the area, and we write it $\\int_a^b f(x)\\,dx$.' },
      { say: 'Does it matter where each height is taken? Change the number of strips and the place, and see.' },
    ],
    controls: [slider('n', 'strips', 2, 60, 1, 8, n0), slider('p', 'place', 0, 1, 0.05, 0, (x) => (x < 0.03 ? 'left' : x > 0.97 ? 'right' : Math.abs(x - 0.5) < 0.03 ? 'middle' : n2(x)))],
    draw(g, at, v) {
      const F = (x) => 1.1 + 0.55 * x - 0.075 * x * x + 0.55 * Math.sin(1.5 * x), end = at(5), n = Math.round(mix(mix(5, 60, at(3) ** 1.6), v.n, end)), p = mix(0, v.p, end), a = 0.5, b = 6, w = (b - a) / n, I = (x) => 1.1 * x + 0.275 * x * x - 0.025 * x ** 3 - (0.55 / 1.5) * Math.cos(1.5 * x), exact = I(b) - I(a); let sum = 0;
      g.panel([10, 34, 380, 226], [-0.35, 6.5, -0.55, 3.5], () => {
        g.axes({ y: [-0.2, 3.4] }); g.area(F, a, b, { c: 'blue', fill: 0.25, o: at(0) * (1 - at(1)) + at(4) });
        for (let i = 0; i < n; i++) { const x = a + i * w, h = F(x + p * w); sum += h * w; const o = during(at(1), (0.6 * i) / n, 0.4 + (0.6 * i) / n); g.rect(x, 0, w, h * o, { c: 'yellow', w: n > 34 ? 0.5 : 1.3, fill: mix(0.35, 0.5, at(3)), o: o * (n > 34 ? 0.85 : 1) }); if (n < 34) g.dot([x + p * w, h], { c: 'yellow', r: 3, o }); }
        g.plot(F, 0, 6.4, { c: 'blue', w: 3.5 }); g.tex('a', [a, 0], { dy: 13, size: 14, o: at(0) }); g.tex('b', [b, 0], { dy: 13, size: 14, o: at(0) });
      });
      math(g, `\\text{${n} strips add to } ${n3(sum)}`, 16, 22, { c: 'yellow', o: at(2) }); math(g, `\\int_a^b f(x)\\,dx = ${n3(exact)}`, 386, 24, { align: 'right', c: 'blue', o: at(4), size: 15 });
    },
  },
  21: {
    title: 'Why area undoes slope',
    beats: [
      { say: 'Here is a curve. Shade the area under it from 0 up to a moving wall at $x$.' },
      { say: 'As the wall moves, that area changes. So the area is a function of $x$. Plot it underneath.', move: 4.5 },
      { say: 'How fast does the area grow? Push the wall on by a sliver, $dx$.' },
      { say: 'The new piece is almost a rectangle: as wide as $dx$, as tall as the curve at the wall.' },
      { say: 'So extra area divided by $dx$ is simply the height, $f(x)$. Where the curve is tall, area piles up quickly.' },
      { say: 'In other words, the slope of the lower graph is the height of the upper one, everywhere.' },
      { say: 'Differentiating the area gives back the curve. Move the wall, and find where the area grows fastest.' },
    ],
    controls: [{ id: 'x', label: '$x$', min: 0.05, max: 5.6, step: 0.01, value: 3, format: n2 }],
    draw(g, at, v) {
      const F = (x) => 1.3 + Math.sin(1.1 * x), A = (x) => 1.3 * x + (1 - Math.cos(1.1 * x)) / 1.1, end = at(6);
      const x = mix(mix(mix(1.2, 5.6, at(1)), 3, at(2)), v.x, end), dx = 0.34 * at(2) * (1 - end);
      g.panel([12, 8, 376, 146], [-0.35, 6.2, -0.35, 2.7], () => {
        g.axes({}); g.area(F, 0, x * at(0), { c: 'blue', fill: 0.35 }); g.plot(F, 0, 6, { c: 'blue' });
        g.rect(x, 0, dx, F(x), { c: 'yellow', w: 0, fill: 0.85, o: at(2) });
        g.line([[x, 0], [x, F(x)]], { c: 'yellow', w: 3, o: at(0) });
        g.tex('f(x)', [x, Math.max(0.35, F(x) / 2)], { c: 'yellow', o: Math.max(at(3) * (1 - at(6)), end), dx: x < 0.8 ? 30 : -8, align: x < 0.8 ? 'left' : 'right' }); g.tex('dx', [x + dx / 2, 0], { c: 'yellow', o: at(2) * (1 - end), dy: 9, size: 13 });
      });
      g.panel([12, 164, 376, 130], [-0.35, 6.2, -0.8, 9.6], () => {
        g.axes({ o: at(1) }); g.plot(A, 0, mix(0.01, 6, at(1)), { c: 'green', o: at(1) }); const s = F(x), w = 0.9 * at(5);
        g.line([[x - w, A(x) - s * w], [x + w, A(x) + s * w]], { c: 'yellow', w: 3, o: at(5) }); g.dot([x, A(x)], { c: 'green', o: at(1) }); g.text('area so far', [0.2, 8.4], { c: 'green', align: 'left', o: at(1) });
        g.tex(`\\text{slope} = ${n2(s)} = f(x)`, [6, 1.2], { align: 'right', c: 'yellow', o: at(5) });
      });
      g.view([0, 400, 300, 0], true); g.tex("\\frac{dA}{dx} = f(x)", [386, 262], { align: "right", o: during(at(4), 0.3, 1) * (1 - at(5)) });
    },
  },
  22: {
    title: 'Substitution keeps every strip’s area',
    beats: [
      { say: 'The area under $y = 2x\\cos(x^2)$ looks awkward. Cut it into thin strips of equal width.' },
      { say: 'Now measure along a new scale, $u = x^2$, and slide each strip to its new place. The widths come out uneven.', move: 4.5 },
      { say: 'Follow one strip. Its width was $dx$, and now it is $du = 2x\\,dx$. It has been stretched by $2x$.' },
      { say: 'To keep its area, divide its height by the same $2x$. That removes exactly the awkward factor.' },
      { say: 'The strips now stand under a plain curve, $\\cos u$. Same total area, easier question: the answer is $\\sin\\tfrac{\\pi}{2} = 1$.' },
      { say: 'Pick a strip and compare the two rectangles. Which strips get narrower on the new scale, and which get wider?' },
    ],
    controls: [slider('n', 'strips', 4, 40, 1, 16, n0), slider('k', 'which strip', 0, 1, 0.01, 0.3)],
    draw(g, at, v) {
      const end = at(5), n = Math.round(mix(10, v.n, end)), b = Math.sqrt(PI / 2), dx = b / n, pick = Math.min(n - 1, Math.floor(mix(0.75, v.k, end) * n)), X = (x) => 20 + 178 * x, H = 90, top = 146, low = 266, F = (x) => 2 * x * Math.cos(x * x), go = at(1), sq = at(3); hud(g);
      g.line([[14, top], [256, top]], { c: 'soft', w: 1.5 }); g.tex('x', [266, top], { size: 14, c: 'soft' }); g.line(range(90, (i) => { const x = (b * i) / 89; return [X(x), top - H * F(x)]; }), { c: 'blue', w: 3, upto: during(at(0), 0, 0.6) }); g.tex('2x\\cos(x^2)', [386, 40], { align: 'right', c: 'blue', size: 15, o: at(0) });
      g.line([[14, low], [310, low]], { c: 'soft', w: 1.5, o: go }); g.tex('u', [320, low], { size: 14, c: 'soft', o: go }); g.line(range(90, (i) => { const u = (PI / 2) * (i / 89); return [X(u), low - H * Math.cos(u)]; }), { c: 'green', w: 3, o: at(4), upto: at(4) }); g.tex('\\cos u', [386, 196], { align: 'right', c: 'green', size: 15, o: at(4) });
      for (let i = 0; i < n; i++) {
        const x = i * dx, y = x + dx, m = (x + y) / 2, h = F(m), hot = i === pick && at(2) > 0, o = during(at(0), 0.4 + (0.4 * i) / n, 0.6 + (0.4 * i) / n), c = hot ? 'yellow' : 'blue'; g.rect(X(x), top - H * h, X(y) - X(x), H * h, { c, w: n > 24 ? 0.5 : 1.2, fill: hot ? 0.75 : 0.25, o });
        const l = X(mix(x, x * x, go)), q = X(mix(y, y * y, go)), base = mix(top, low, go), hh = H * mix(h, Math.cos(m * m), sq); g.rect(l, base - hh, q - l, hh, { c: hot ? 'yellow' : 'green', w: n > 24 ? 0.5 : 1.2, fill: hot ? 0.75 : 0.25, o: go > 0 ? 1 : 0.0001 });
      }
      const m = (pick + 0.5) * dx, z = at(2), T = (s, y, c, o) => g.tex(s, [386, y], { align: 'right', size: 14, c, o }); T(`\\text{width } ${n3(dx)}`, 72, 'yellow', z); T(`\\text{area } ${n3(dx * F(m))}`, 94, 'yellow', z); T(`\\text{width } ${n3(2 * m * dx)}`, 218, 'yellow', z); T(`\\text{area } ${n3(2 * m * dx * mix(F(m), Math.cos(m * m), sq))}`, 240, 'yellow', z);
      T(`2x = ${n2(2 * m)}`, 168, 'ink', z);
    },
  },
  23: {
    title: 'Integration by parts is a cut rectangle',
    beats: [
      { say: 'We want $\\int_0^{\\pi/2} x\\cos x\\,dx$. Set $u = x$ and $v = \\sin x$, and draw $v$ against $u$.' },
      { say: 'Take a small step along the curve. While $x$ moves by $dx$, the height $v$ gains $dv = \\cos x\\,dx$.' },
      { say: 'The level strip there is $u$ long and $dv$ thick. Its area is $x\\cos x\\,dx$: one piece of the integral we want.', move: 3.5 },
      { say: 'So the integral is the whole region to the left of the curve. What’s below the curve is $\\int v\\,du$, the area under sine.' },
      { say: 'Together they fill a rectangle, $u$ wide and $v$ tall. So $\\int u\\,dv = uv - \\int v\\,du$.' },
      { say: 'Here that gives $\\tfrac{\\pi}{2} - 1 \\approx 0.571$. Stop earlier, at any $b$: the rectangle is still cut into the same two parts.' },
    ],
    controls: [slider('b', '$b$', 0.2, 1.57, 0.01, 1.1)],
    draw(g, at, v) {
      const end = at(5), b = mix(PI / 2, v.b > 1.565 ? PI / 2 : v.b, end), S = 172, O = [46, 262], X = (u) => O[0] + S * u, Y = (w) => O[1] - S * w, curve = (a, z) => range(61, (i) => { const u = a + ((z - a) * i) / 60; return [X(u), Y(Math.sin(u))]; }); hud(g);
      g.line([[O[0], 78], [O[0], O[1]], [336, O[1]]], { c: 'soft', w: 1.5 }); g.tex('u', [346, O[1]], { size: 15, c: 'soft' }); g.tex('v', [O[0], 68], { size: 15, c: 'soft' });
      const n = 16, fill = at(2); for (let i = 0; i < n; i++) { const a = (b * i) / n, z = a + b / n, m = (a + z) / 2, o = during(fill, (0.7 * i) / n, 0.3 + (0.7 * i) / n) * (1 - at(3)); g.rect(X(0), Y(Math.sin(z)), S * m, S * (Math.sin(z) - Math.sin(a)), { c: 'yellow', w: 1, fill: 0.45, o }); }
      g.poly([[X(0), Y(0)], ...curve(0, b), [X(0), Y(Math.sin(b))]], { c: 'yellow', w: 0, fill: 0.5, o: at(3) }); g.poly([[X(0), Y(0)], ...curve(0, b), [X(b), Y(0)]], { c: 'blue', w: 0, fill: 0.5, o: at(3) }); g.line(curve(0, PI / 2), { c: 'ink', w: 3.5, upto: at(0) }); g.poly([[X(0), Y(0)], [X(b), Y(0)], [X(b), Y(Math.sin(b))], [X(0), Y(Math.sin(b))]], { c: 'ink', w: 2.5, fill: 0, o: at(4) });
      const t = mix(0.3, 0.8, at(1)), d = 0.12, o = at(1) * (1 - during(at(2), 0.3, 0.8)), s = Math.sin(t), e = Math.sin(t + d); g.dot([X(t), Y(s)], { c: 'yellow', o }); g.dot([X(t + d), Y(e)], { c: 'yellow', o }); g.rect(X(0), Y(e), S * (t + d / 2), S * (e - s), { c: 'yellow', w: 1, fill: 0.7, o }); g.tex('dv', [X(0) - 16, (Y(s) + Y(e)) / 2], { c: 'yellow', size: 14, o }); g.tex('u', [X(t / 2), Y(s) + 14], { c: 'yellow', size: 14, o }); g.line([[X(t), Y(s)], [X(t), Y(0)]], { c: 'soft', w: 1.5, dash: true, o });
      const L = at(3) * (b > 0.8 ? 1 : 0); g.tex('\\int u\\,dv', [X(b * 0.28), Y(Math.sin(b) * 0.72)], { o: L, size: 15 }); g.tex('\\int v\\,du', [X(b * 0.7), Y(Math.sin(b) * 0.28)], { o: L, size: 15 });
      const box = b * Math.sin(b), under = 1 - Math.cos(b); g.tex(`${n3(box)}`, [76, 26], { o: at(4), size: 17 }); g.tex('-', [134, 26], { o: at(4) }); g.tex(`${n3(under)}`, [192, 26], { c: 'blue', o: at(4), size: 17 }); g.tex('=', [250, 26], { o: at(4) }); g.tex(`${n3(box - under)}`, [308, 26], { c: 'yellow', o: at(4), size: 17 }); g.text('rectangle', [76, 48], { size: 12, c: 'soft', o: at(4) }); g.text('under the curve', [192, 48], { size: 12, c: 'soft', o: at(4) }); g.text('to the left of it', [308, 48], { size: 12, c: 'soft', o: at(4) });
    },
  },
  25: {
    title: 'Endless regions, with and without an end',
    beats: [
      { say: 'Two curves, both sinking towards the axis for ever. Can a region that never ends have a finite area?' },
      { say: 'Put up a wall at $x = b$ and measure only from 1 to the wall. The bars below keep the two totals.' },
      { say: 'Push the wall away. At first both totals grow. Then one of them stalls.', move: 5 },
      { say: 'Under $\\frac{1}{x^2}$ the area is $1 - \\frac1b$. However far the wall goes, it never gets past 1.' },
      { say: 'Under $\\frac1x$ it is $\\ln b$. That climbs very slowly, but it passes every number you can name.', move: 4 },
      { say: 'Same shape to the eye, opposite fates. How far must the wall go before the yellow total passes 3? Before 4?' },
    ],
    controls: [slider('k', 'wall', 0.1, 2, 0.01, 0.9, (x) => n1(10 ** x))],
    draw(g, at, v) {
      const end = at(5), b = mix(mix(mix(1 + 1.5 * at(1), 20, at(2) ** 2), 100, at(4)), 10 ** v.k, end), far = Math.max(6, 1.12 * b);
      g.panel([12, 12, 376, 180], [-0.05 * far, far, -0.16, 1.2], () => {
        g.axes({ step: far > 60 ? 20 : far > 25 ? 10 : far > 12 ? 5 : 1, ystep: 1, y: [0, 1.15] }); const A = (x) => 1 / x, B = (x) => 1 / (x * x), from = Math.max(0.86, 0.004 * far); g.area(A, 1, b, { c: 'yellow', fill: 0.4, o: at(1) }); g.area(B, 1, b, { c: 'blue', fill: 0.7, o: at(1) });
        g.plot(A, from, far, { c: 'yellow', w: 3, upto: at(0), n: 500 }); g.plot(B, 0.93, far, { c: 'blue', w: 3, upto: at(0), n: 500 }); g.line([[b, 0], [b, 0.93]], { c: 'ink', w: 3, o: at(1) });
      });
      hud(g); g.tex('\\frac1x', [250, 118], { c: 'yellow', o: at(0) * (1 - during(at(1), 0, 0.3)) }); g.tex('\\frac{1}{x^2}', [128, 158], { c: 'blue', o: at(0) * (1 - during(at(1), 0, 0.3)) }); g.text(`wall at ${n1(b)}`, [200, 24], { size: 13, o: at(1) });
      const U = 56, x0 = 56, row = (y, val, c, name) => { g.tex(name, [30, y], { c, o: at(1), size: 16 }); g.rect(x0, y - 9, U * val, 18, { c, w: 0, fill: 0.8, o: at(1) }); g.text(n3(val), [Math.min(386, x0 + U * Math.max(val, 1) + 44), y], { align: 'right', size: 13, c, o: at(1) }); }; row(220, 1 - 1 / b, 'blue', '\\frac{1}{x^2}'); row(258, Math.log(b), 'yellow', '\\frac1x');
      g.line([[x0 + U, 204], [x0 + U, 274]], { c: 'ink', w: 1.5, dash: true, o: at(3) }); for (let k = 0; k <= 5; k++) g.text(String(k), [x0 + U * k, 285], { size: 12, c: 'soft', o: at(1) });
    },
  },
  26: {
    title: 'A solid is a stack of slices',
    beats: [
      { say: 'Spin the curve $y = \\sqrt{x}$ round the axis. It sweeps out a solid, like the nose of a rocket. What is its volume?', move: 3.5 },
      { say: 'Slice it across. Each slice is almost a flat disc.' },
      { say: 'The disc at $x$ has radius $\\sqrt{x}$, so its area is $\\pi x$. With thickness $dx$, its volume is $\\pi x\\,dx$.', move: 3.5 },
      { say: 'Plot that area against $x$. The discs grow at a steady rate, so the graph is a straight line.' },
      { say: 'Adding the slices means taking the area under it: $\\int_0^4 \\pi x\\,dx = 8\\pi$. That’s exactly half the cylinder it fits in.' },
      { say: 'Use fewer slices and the stack is too big, since each disc takes its widest radius. When is it within 5%?' },
    ],
    controls: [slider('n', 'slices', 2, 40, 1, 6, n0)],
    draw(g, at, v) {
      const end = at(5), n = end > 0.5 ? Math.round(v.n) : 10, U = 78, X = (x) => 40 + U * x, cy = 86, W = 33, sk = 0.26, ring = (x, rr, a = 0, z = 2 * PI) => range(49, (i) => { const t = a + ((z - a) * i) / 48; return [X(x) + W * rr * sk * Math.sin(t), cy - W * rr * Math.cos(t)]; }), R = Math.sqrt, cut = at(1), spin = 2 * PI * during(at(0), 0.3, 1); hud(g);
      g.line([[22, cy], [386, cy]], { c: 'soft', w: 1 }); const prof = (t) => range(50, (i) => { const x = (4 * i) / 49; return [X(x) + W * R(x) * sk * Math.sin(t), cy - W * R(x) * Math.cos(t)]; });
      g.poly([...prof(0), ...prof(PI).reverse()], { c: 'blue', w: 0, fill: 0.25, o: during(at(0), 0.8, 1) * (1 - cut) }); for (let k = 0; k < 16; k++) { const t = (k * 2 * PI) / 16; if (t <= spin) g.line(prof(t), { c: 'blue', w: 1, o: 0.5 * (1 - cut) }); } g.line(prof(spin), { c: 'blue', w: 3.5, upto: during(at(0), 0, 0.3), o: 1 - cut }); g.poly(ring(4, 2), { c: 'blue', w: 2, fill: 0.3, o: during(at(0), 0.8, 1) * (1 - cut) });
      const cyl = at(4); g.line([[X(0), cy - 2 * W], [X(4), cy - 2 * W]], { c: 'ink', w: 1.5, dash: true, o: cyl }); g.line([[X(0), cy + 2 * W], [X(4), cy + 2 * W]], { c: 'ink', w: 1.5, dash: true, o: cyl }); g.line(ring(0, 2, PI, 2 * PI), { c: 'ink', w: 1.5, dash: true, o: cyl });
      const trav = Math.floor(clamp(at(2) * 0.999) * n), hot = at(2) > 0 && end < 0.5 ? trav : -1; for (let i = 0; i < n; i++) { const a = (4 * i) / n, z = (4 * (i + 1)) / n, r = R(z), h = i === hot, c = h ? 'yellow' : 'blue', o = during(cut, (0.6 * i) / n, 0.4 + (0.6 * i) / n); g.poly([...ring(a, r, PI, 2 * PI), ...ring(z, r, 0, PI)], { c, w: 1, fill: h ? 0.6 : 0.35, o }); g.poly(ring(z, r), { c, w: 1.5, fill: h ? 0.8 : 0.45, o }); }
      const G = at(3), low = 278, V = (a) => low - 6.6 * a; g.line([[X(0), 184], [X(0), low], [366, low]], { c: 'soft', w: 1.5, o: G }); g.text('area of slice', [X(0) + 6, 188], { size: 12, c: 'soft', align: 'left', o: G }); for (let i = 0; i < n; i++) { const a = (4 * i) / n, z = (4 * (i + 1)) / n; g.rect(X(a), V(PI * z), X(z) - X(a), 6.6 * PI * z, { c: 'yellow', w: 1, fill: 0.3, o: during(G, (0.6 * i) / n, 0.4 + (0.6 * i) / n) }); } g.line([[X(0), low], [X(4), V(4 * PI)]], { c: 'yellow', w: 3, o: G, upto: G }); g.tex('\\pi x', [X(4) + 18, V(4 * PI)], { c: 'yellow', o: G, size: 15 }); g.poly([[X(0), low], [X(4), low], [X(4), V(4 * PI)]], { c: 'green', w: 0, fill: 0.45, o: cyl * (1 - end) });
      const xh = (4 * (trav + 1)) / n; g.tex(`x = ${n1(xh)}, \\quad \\text{area } \\pi x = ${n2(PI * xh)}`, [386, 172], { align: 'right', size: 15, c: 'yellow', o: during(at(2), 0, 0.15) * (1 - at(3)) });
      const st = 8 * PI * (1 + 1 / n); g.text(`stack ${n2(st)}   true ${n2(8 * PI)}   ${n1(100 / n)}% over`, [386, 172], { align: 'right', size: 13, o: end }); g.tex('\\tfrac12 \\times 4 \\times 4\\pi = 8\\pi', [386, 172], { align: 'right', size: 15, c: 'green', o: cyl * (1 - end) });
    },
  },
  27: {
    title: 'Straight tops against curved tops',
    beats: [
      { say: 'Often you only know a curve at a few points. How well can you find the area under it from those?' },
      { say: 'Join the points with straight lines and add up the trapezia. The red slivers are what you miss.' },
      { say: 'Double the number of strips. The error falls to about a quarter.' },
      { say: 'Straight tops can’t bend. So take the points three at a time, and pass a parabola through each three. That’s Simpson’s rule.' },
      { say: 'Same points, far less error. Double the strips now, and the error falls to about a sixteenth.' },
      { say: 'Change the number of strips. How many would the trapezium rule need to match Simpson’s rule with 4?' },
    ],
    controls: [slider('n', 'strips', 2, 40, 2, 4, n0)],
    draw(g, at, v) {
      const end = at(5), F = (x) => 1 + 1.6 * Math.sin(0.8 * x), I = 4 + 2 * (1 - Math.cos(3.2)), n = end > 0.5 ? Math.round(v.n / 2) * 2 : at(4) > 0.5 ? 8 : at(3) > 0 ? 4 : at(2) > 0.5 ? 8 : 4, h = 4 / n, X = range(n + 1, (i) => i * h), par = during(at(3), 0.15, 1);
      const rule = (m) => { const k = 4 / m, y = range(m + 1, (i) => F(i * k)); let T = 0, S = 0; for (let i = 0; i < m; i++) T += (k / 2) * (y[i] + y[i + 1]); for (let i = 0; i < m; i += 2) S += (k / 3) * (y[i] + 4 * y[i + 1] + y[i + 2]); return [T - I, S - I]; };
      const flat = (x) => { const i = Math.min(n - 1, Math.floor(x / h)), a = i * h; return F(a) + ((x - a) / h) * (F(a + h) - F(a)); }, bent = (x) => { const i = Math.min(n / 2 - 1, Math.floor(x / (2 * h))), a = 2 * h * i, t = (x - a) / h, [p, q, r] = [F(a), F(a + h), F(a + 2 * h)]; return p * (1 - t) * (1 - t / 2) + q * t * (2 - t) + (r * t * (t - 1)) / 2; }, top = (x) => mix(flat(x), bent(x), par);
      g.panel([10, 10, 380, 186], [-0.25, 4.25, -0.2, 2.85], () => {
        g.axes({}); g.area(F, 0, 4, { c: 'red', fill: 0.75, o: at(1) }); g.poly([[0, 0], ...range(161, (i) => { const x = i / 40; return [x, top(Math.min(x, 3.9999))]; }), [4, 0]], { c: 'back', w: 0, fill: 1, o: at(1) }); g.area(top, 0, 3.9999, { c: 'green', fill: 0.35, o: at(1) }); X.forEach((x) => g.line([[x, 0], [x, F(x)]], { c: 'green', w: 1.2, o: at(1) })); g.plot(F, 0, 4, { c: 'blue', w: 2, o: mix(0.45, 0.9, at(1)) }); g.plot(top, 0, 3.9999, { c: 'green', w: 3, o: at(1), n: 240, upto: at(1) }); X.forEach((x, i) => g.dot([x, F(x)], { c: 'ink', r: n > 16 ? 2.5 : 4, o: during(at(0), (0.7 * i) / n, 0.3 + (0.7 * i) / n) }));
      });
      hud(g); const row = (y, cells, c, o) => cells.forEach((s, i) => g.text(s, [i ? 168 + i * 104 - 40 : 18, y], { align: i ? 'right' : 'left', size: 13, c, o })), fmt = (e) => Math.abs(e).toFixed(5);
      const o1 = at(1); if (end < 0.5) { row(216, ['strips', '4'], 'soft', o1 * (1 - end)); g.text('8', [336, 216], { align: 'right', size: 13, c: 'soft', o: at(2) }); g.text('trapezium error', [18, 242], { align: 'left', size: 13, c: 'red', o: o1 }); g.text(fmt(rule(4)[0]), [232, 242], { align: 'right', size: 13, c: 'red', o: o1 }); g.text(fmt(rule(8)[0]), [336, 242], { align: 'right', size: 13, c: 'red', o: at(2) }); g.text('Simpson error', [18, 268], { align: 'left', size: 13, c: 'green', o: at(3) }); g.text(fmt(rule(4)[1]), [232, 268], { align: 'right', size: 13, c: 'green', o: at(3) }); g.text(fmt(rule(8)[1]), [336, 268], { align: 'right', size: 13, c: 'green', o: at(4) }); }
      else { const [T, S] = rule(n); g.text(`with ${n} strips`, [18, 216], { align: 'left', size: 13, c: 'soft' }); g.text('trapezium error', [18, 242], { align: 'left', size: 13, c: 'red' }); g.text(fmt(T), [232, 242], { align: 'right', size: 13, c: 'red' }); g.text('Simpson error', [18, 268], { align: 'left', size: 13, c: 'green' }); g.text(fmt(S), [232, 268], { align: 'right', size: 13, c: 'green' }); g.text('Simpson with 4', [386, 216], { align: 'right', size: 13, c: 'soft' }); g.text(fmt(rule(4)[1]), [386, 242], { align: 'right', size: 13, c: 'soft' }); }
    },
  },
  28: {
    title: 'A staircase that has to stop',
    beats: [
      { say: 'Start with 0. Add 2 and take the square root. Do it again to the answer, and again. Where do the numbers go?' },
      { say: 'Draw the rule as a curve, $y = \\sqrt{x+2}$, and beside it the line $y = x$.' },
      { say: 'Go up from $a_1$ to the curve: that height is $a_2$. Go across to the line, and $a_2$ is ready to be the next input.' },
      { say: 'Repeat. The terms climb a staircase between the curve and the line.', move: 4.5 },
      { say: 'Every step goes up, and none can get past the crossing. A sequence that rises but is bounded has to converge.' },
      { say: 'At the crossing, $x = \\sqrt{x+2}$, so the limit is 2. Start somewhere else, even above 2, and see where it ends.' },
    ],
    controls: [slider('a', 'start', -1.9, 6, 0.1, 5, n1)],
    draw(g, at, v) {
      const end = at(5), a0 = mix(0, v.a, end), F = (x) => Math.sqrt(Math.max(0, x + 2)), as = [a0]; for (let i = 0; i < 7; i++) as.push(F(as[i])); const steps = end > 0 ? 7 * during(end, 0.3, 1) : at(2) + 5 * at(3) + at(4), R = mix(3, 6.4, end), lo = mix(-0.5, -2.2, end);
      g.panel([10, 10, 262, 280], [lo, R, lo * 0.7, R * 0.62 + 1.3], () => {
        g.axes({ step: 1 }); g.line([[lo, lo], [R, R]], { c: 'green', w: 2.5, upto: during(at(1), 0.4, 1), o: at(1) > 0.4 ? 1 : 0 }); g.plot(F, Math.max(-2, lo), R, { c: 'blue', w: 3.5, upto: during(at(1), 0, 0.6), o: at(1) > 0 ? 1 : 0 });
        for (let i = 0; i < 7; i++) { const go = clamp(steps - i), a = as[i], b = as[i + 1]; if (go > 0) { g.line([[a, i ? a : 0], [a, b]], { c: 'yellow', w: 2.5, upto: during(go, 0, 0.5) }); g.line([[a, b], [b, b]], { c: 'yellow', w: 2.5, upto: during(go, 0.5, 1), o: go > 0.5 ? 1 : 0 }); } }
        g.dot([a0, 0], { c: 'yellow', o: at(0) }); g.dot([2, 2], { c: 'ink', r: 7, ring: true, o: Math.max(at(4), end) });
      });
      hud(g); for (let i = 0; i < 8; i++) { const o = i === 0 ? at(0) : i < 3 ? Math.max(during(at(0), 0.3 * i, 0.3 * i + 0.3) * (1 - end), during(steps - i + 1, 0.4, 0.8)) : during(steps - i + 1, 0.4, 0.8); g.tex(`a_${i + 1}`, [300, 30 + i * 29], { size: 15, c: 'soft', o }); g.text(as[i].toFixed(4).replace('-', '−'), [386, 30 + i * 29], { align: 'right', size: 14, mono: true, c: 'yellow', o }); }
      g.text('limit 2', [386, 270], { align: 'right', size: 14, bold: true, o: Math.max(at(4), end) });
    },
  },
  29: {
    title: 'Endless pieces, one finite whole',
    beats: [
      { say: 'Take a square of area 1. Shade half of it. Then half of what’s left. Then half of what’s left again.' },
      { say: 'Keep going. You never finish the square, and you never go outside it.', move: 4.5 },
      { say: 'After $n$ pieces the gap is the size of the last piece. It shrinks below any size you name, so the total is 1.' },
      { say: 'Does it work for ratios other than a half? Lay pieces $1, r, r^2, \\dots$ end to end along a line.' },
      { say: 'Shrink the whole row by $r$ and you get the same row without its first piece. So $S - rS = 1$, and $S = \\frac{1}{1-r}$.', move: 3.5 },
      { say: 'Change $r$. Each piece is a fixed share of the one before. What happens to the end point as $r$ gets close to 1?' },
    ],
    controls: [slider('r', '$r$', 0.05, 0.8, 0.01, 0.7)],
    draw(g, at, v) {
      const end = at(5), n = 3 * at(0) + 9 * at(1), sq = 1 - during(at(3), 0, 0.4), S = 230, O = [24, 30]; hud(g);
      if (sq > 0) { let x = O[0], y = O[1], w = S, h = S, done = 0; g.rect(x, y, w, h, { c: 'ink', w: 2, o: sq }); for (let i = 0; i < 12; i++) { const go = clamp(n - i), c = ['blue', 'green', 'yellow', 'pink'][i % 4], tall = i % 2 === 0; if (go <= 0) break; const pw = tall ? w / 2 : w, ph = tall ? h : h / 2; g.rect(x, y, pw, ph, { c, w: i > 7 ? 0.5 : 1.5, fill: 0.55 * go, o: sq * go }); if (i < 4) g.tex(`\\tfrac{1}{${2 ** (i + 1)}}`, [x + pw / 2, y + ph / 2], { size: 18 - 2 * i, o: sq * go }); if (tall) { x += w / 2; w /= 2; } else { y += h / 2; h /= 2; } done += go * 0.5 ** (i + 1); }
        g.text(`${Math.round(n)} pieces`, [386, 60], { align: 'right', size: 14, c: 'soft', o: sq }); g.text(done.toFixed(5), [386, 88], { align: 'right', size: 18, mono: true, o: sq }); g.text('gap', [386, 136], { align: 'right', size: 14, c: 'soft', o: sq * at(2) }); g.text((0.5 ** Math.round(n)).toFixed(5), [386, 164], { align: 'right', size: 18, mono: true, c: 'red', o: sq * at(2) }); g.rect(O[0], O[1], S, S, { c: 'red', fill: 0, w: 1 + 3 * at(2), o: sq * at(2) * (1 - at(3)) }); }
      const on = during(at(3), 0.4, 1), r = mix(0.6, v.r, end), U = 70, x0 = 24, y1 = 96, y2 = 180, L = 1 / (1 - r), row = (y, k0, o, c0) => { let x = 0; for (let k = 0; k < 40; k++) { const w = r ** k; if (k >= k0) g.rect(x0 + U * x, y, U * w, 34, { c: ['blue', 'green', 'yellow', 'pink'][(k + c0) % 4], w: w * U > 4 ? 1.5 : 0.4, fill: 0.55, o: o * during(on, Math.min(0.7, k * 0.12), Math.min(1, 0.3 + k * 0.12)) }); if (w * U > 24 && k < 4 && k >= k0) g.tex(k === 0 ? '1' : k === 1 ? 'r' : `r^${k}`, [x0 + U * (x + w / 2), y + 17], { size: 15, o: o * on }); x += w; } };
      if (on > 0) { row(y1, 0, 1, 0); g.line([[x0, y1 + 44], [x0 + U * 5, y1 + 44]], { c: 'soft', w: 1.5, o: on }); for (let k = 0; k <= 5; k++) g.text(String(k), [x0 + U * k, y1 + 58], { size: 12, c: 'soft', o: on }); const E = Math.max(at(4), end); g.line([[x0 + U * L, y1 - 22], [x0 + U * L, y1 + 44]], { c: 'ink', w: 2.5, o: on }); g.tex(`S = ${n2(L)}`, [clamp(x0 + U * L, 50, 350), y1 - 34], { size: 16, o: on });
        const go = during(at(4), 0.1, 0.8), xs = mix(0, 1, go), k = mix(1, r, go); let x = 0; for (let i = 0; i < 40; i++) { const w = r ** i * k; g.rect(x0 + U * (xs + x), y2, U * w, 34, { c: ['blue', 'green', 'yellow', 'pink'][(i + 1) % 4], w: w * U > 4 ? 1.5 : 0.4, fill: 0.55, o: E }); if (i < 3 && w * U > 24) g.tex(go > 0.9 ? (i === 0 ? 'r' : `r^${i + 1}`) : i === 0 ? '1' : i === 1 ? 'r' : `r^${i}`, [x0 + U * (xs + x + w / 2), y2 + 17], { size: 15, o: E }); x += w; }
        g.text('the row, shrunk by r', [x0, y2 + 50], { align: 'left', size: 13, c: 'soft', o: E }); g.tex(`S = \\frac{1}{1-r} = \\frac{1}{${n2(1 - r)}} = ${n2(L)}`, [200, 268], { size: 17, o: E }); }
    },
  },
  29.1: {
    title: 'Why the harmonic series never settles',
    beats: [
      { say: 'Add up $1 + \\frac12 + \\frac13 + \\frac14$ and so on. The terms shrink to nothing. Does the total settle down?', move: 3.5 },
      { say: 'Group them: one term, then two, then four, then eight. Each group is twice as long as the last.' },
      { say: 'In each group, cut every term down to the smallest one there. That can only make the total less.' },
      { say: 'Now add a group up. Two quarters, four eighths, eight sixteenths: each group is worth exactly a half.' },
      { say: 'There is always another group. A half, and a half, and a half, for ever. The total passes every number.' },
      { say: 'So terms that shrink to nothing aren’t enough. How many groups, and how many terms, does it take to pass 10?' },
    ],
    controls: [slider('k', 'groups', 1, 30, 1, 4, n0)],
    draw(g, at, v) {
      const end = at(5), N = 16, W = 22, x0 = 26, base = 184, H = 150, col = ['ink', 'blue', 'green', 'yellow', 'pink'], shown = N * at(0), grp = (n) => Math.ceil(Math.log2(n) - 1e-9), cut = at(2), sumTo = (n) => { if (n > 2000) return Math.log(n) + 0.5772156649 + 1 / (2 * n); let s = 0; for (let i = 1; i <= n; i++) s += 1 / i; return s; }; hud(g);
      g.line([[x0 - 6, base], [x0 + W * N + 6, base]], { c: 'soft', w: 1.5 }); for (let n = 1; n <= N; n++) { const j = grp(n), low = 1 / 2 ** j, o = during(shown, n - 1, n), c = at(1) > 0.02 ? col[j] : 'blue', h = 1 / n; g.rect(x0 + W * (n - 1), base - H * h, W - 2, H * h, { c, w: 1.2, fill: 0.5 * (1 - cut), o: o * mix(1, 0.45, cut) }); g.rect(x0 + W * (n - 1), base - H * low, W - 2, H * low, { c, w: 0, fill: 0.65, o: cut }); g.text(String(n), [x0 + W * (n - 0.5) - 1, base + 11], { size: 11, c: 'soft', o }); }
      for (let j = 1; j <= 4; j++) { const a = x0 + W * 2 ** (j - 1), b = x0 + W * 2 ** j - 2, o = during(at(1), 0.2 * j - 0.2, 0.2 * j + 0.2); g.line([[a, base + 22], [b, base + 22]], { c: col[j], w: 3, o }); g.tex('\\tfrac12', [(a + b) / 2, base + 38], { c: col[j], size: 15, o: during(at(3), 0.2 * j - 0.2, 0.2 * j + 0.2) }); }
      const s = Math.floor(shown + 1e-6), T = Math.max(end, 0); g.text(`total of ${s} terms: ${n3(sumTo(s))}`, [386, 26], { align: 'right', size: 14, o: at(0) * (1 - T) });
      const y = 252, U = mix(56, 22, Math.max(at(4), 0)), k = end > 0.5 ? Math.round(v.k) : 4 + Math.floor(20 * at(4)), row = at(3); g.rect(x0, y, U, 16, { c: 'ink', w: 1, fill: 0.5, o: row }); for (let j = 1; j <= Math.min(k, 30); j++) g.rect(x0 + U * (1 + (j - 1) / 2), y, U / 2, 16, { c: col[((j - 1) % 4) + 1], w: 1, fill: 0.6, o: row * (j > 4 ? 1 : during(at(3), 0.2 * j - 0.2, 0.2 * j + 0.2)) }); const tick = [0, 5, 10, 15]; tick.forEach((t) => x0 + U * t < 386 && g.text(String(t), [x0 + U * t, y + 28], { size: 12, c: 'soft', o: row })); if (at(4) > 0.5) g.line([[x0 + 220, y - 6], [x0 + 220, y + 20]], { c: 'ink', w: 1.5, dash: true });
      g.text(`${k} groups make ${(2 ** k).toLocaleString('en-GB')} terms`, [386, 26], { align: 'right', size: 14, o: T }); g.text(`total ${n2(sumTo(2 ** k))}, more than ${n1(1 + k / 2)}`, [386, 48], { align: 'right', size: 14, bold: true, o: T });
    },
  },
  30: {
    title: 'A polynomial that imitates sine',
    beats: [
      { say: 'A polynomial needs only adding and multiplying. Sine isn’t like that. Can a polynomial be made to copy it near 0?' },
      { say: 'Match the height and the slope at 0. That gives the line $y = x$, good for a short way.' },
      { say: 'Sine then bends down and the line doesn’t. Add an $x^3$ term, sized to match the third derivative: $-\\frac{x^3}{6}$.' },
      { say: 'Differentiating $x^5$ five times leaves $5!$, so its term has to be divided by $5!$. Each new term follows that rule.' },
      { say: 'Every extra term matches more derivatives at the one point 0, and the good fit spreads outwards.', move: 5 },
      { say: 'Everything here came from a single point. Which degree keeps the error below 0.1 at $x = 6$?' },
    ],
    controls: [slider('d', 'degree', 1, 19, 2, 5, n0), slider('x', '$x$', 0, 7, 0.05, 6)],
    draw(g, at, v) {
      const end = at(5), term = (k, x) => { let t = x; for (let i = 1; i <= k; i++) t *= (-x * x) / ((2 * i) * (2 * i + 1)); return t; }, live = end > 0.5 ? (Math.round(v.d) + 1) / 2 : at(1) + at(2) + at(3) + 4 * at(4), P = (x) => { let s = 0; for (let k = 0; k < 10; k++) { const o = clamp(live - k); if (o <= 0) break; s += o * term(k, x); } return s; }, deg = 2 * Math.max(1, Math.round(live)) - 1;
      let good = 0; while (good < 9 && Math.abs(P(good) - Math.sin(good)) < 0.1) good += 0.02;
      g.panel([8, 40, 384, 200], [-8, 8, -2.3, 2.3], () => {
        g.axes({}); g.rect(-good, -2.3, 2 * good, 4.6, { c: 'green', w: 0, fill: 0.14, o: during(at(1), 0.5, 1) }); g.plot(Math.sin, -8, 8, { c: 'blue', w: 3, upto: at(0) }); g.plot((x) => clamp(P(x), -30, 30), -8, 8, { c: 'yellow', w: 3, o: at(1), n: 500 }); g.dot([0, 0], { c: 'ink' }); g.line([[v.x, Math.sin(v.x)], [v.x, clamp(P(v.x), -4, 4)]], { c: 'red', w: 4, o: end }); g.dot([v.x, Math.sin(v.x)], { c: 'blue', o: end });
      });
      math(g, 'x' + ['-\\frac{x^3}{3!}', '+\\frac{x^5}{5!}', '-\\frac{x^7}{7!}', '+\\dots'].slice(0, Math.max(0, Math.min(4, Math.round(live) - 1))).join(''), 16, 24, { c: 'yellow', o: at(1) }); word(g, `degree ${deg}`, 386, 24, { align: 'right', c: 'yellow', size: 14, o: at(1) }); word(g, `within 0.1 as far as ${n1(good)}`, 16, 262, { c: 'green', size: 13, o: during(at(1), 0.5, 1) }); const e = Math.abs(P(v.x) - Math.sin(v.x)); word(g, `error at x: ${e > 99 ? n0(e) : n3(e)}`, 386, 262, { align: 'right', c: 'red', size: 13, o: end });
    },
  },
  31: {
    title: 'What stops a power series',
    beats: [
      { say: 'The curve $y = \\frac{1}{1+x^2}$ is smooth everywhere. There isn’t a bad point on it.' },
      { say: 'Its power series starts $1 - x^2 + x^4 - x^6$. Add more terms and the copy improves, but only between −1 and 1.', move: 4 },
      { say: 'Beyond 1 it runs wild, however many terms you take. Yet the curve does nothing special at 1. Why there?' },
      { say: 'Let $x$ be a complex number. Then $1 + x^2$ does reach zero, at $i$ and $-i$, and the function blows up there.' },
      { say: 'A power series works inside a disc. The disc grows from the centre until it meets a bad point: here, at distance 1.' },
      { say: 'Move the centre. The radius is always the distance to $\\pm i$. Compare it with where the copy breaks away above.' },
    ],
    controls: [slider('c', 'centre', -2, 2, 0.05, 1), slider('n', 'degree', 0, 40, 1, 20, n0)],
    draw(g, at, v) {
      const end = at(5), c = mix(0, v.c, end), away = c > 0 ? 'left' : 'right', ax = c > 0 ? 14 : 386, live = end > 0.5 ? Math.round(v.n) + 1 : mix(1, 13, at(1)) * (at(1) > 0 ? 1 : 0) + 12 * at(2), F = (x) => 1 / (1 + x * x), R = Math.hypot(1, c), a = []; let re = -c / (R * R), im = -1 / (R * R); const qr = re, qi = im; for (let k = 0; k < 41; k++) { a.push(-im); [re, im] = [re * qr - im * qi, re * qi + im * qr]; }
      const P = (x) => { let s = 0, t = 1; for (let k = 0; k < 41; k++) { const o = clamp(live - k); if (o <= 0) break; s += o * a[k] * t; t *= x - c; } return clamp(s, -9, 9); }, band = Math.max(at(2), 0);
      g.panel([8, 8, 384, 138], [-4, 4, -0.65, 1.75], () => { g.axes({ step: 1, ystep: 0 }); g.rect(c - R, -0.65, 2 * R, 2.4, { c: 'green', w: 0, fill: 0.15, o: band }); g.plot(F, -4, 4, { c: 'blue', w: 3, upto: at(0) }); g.plot(P, -4, 4, { c: 'yellow', w: 2.5, o: at(1), n: 600 }); g.dot([c, F(c)], { c: 'ink', r: 4, o: at(1) }); });
      g.panel([8, 152, 384, 140], [-4, 4, -1.458, 1.458], () => { const o = at(3); g.line([[-4, 0], [4, 0]], { c: 'soft', w: 1.5, o }); g.line([[0, -1.45], [0, 1.45]], { c: 'faint', w: 1.5, o }); const grow = Math.max(at(4), end); g.circle([c, 0], R * grow, { c: 'green', w: 2.5, fill: 0.15, o: Math.max(0.001, grow) }); g.line([[c, 0], [0, 1]], { c: 'ink', w: 2, dash: true, o: grow }); for (const s of [1, -1]) { g.dot([0, s], { c: 'red', r: 6, o }); g.tex(s > 0 ? 'i' : '-i', [0, s], { dx: c > 0 ? -16 : 16, dy: -10 * s, c: 'red', size: 15, o }); } g.dot([c, 0], { c: 'ink', r: 4, o: grow }); }, false);
      math(g, `\\text{radius} = ${n2(R)}`, ax, 172, { align: away, c: 'green', size: 15, o: at(4) }); word(g, 'complex plane', ax, 280, { align: away, size: 12, c: 'soft', o: at(3) }); word(g, `degree ${Math.max(0, Math.round(live) - 1)}`, ax, 22, { align: away, size: 13, c: 'yellow', o: at(1) });
    },
  },
  32: {
    title: 'Two slopes at one point of a surface',
    beats: [
      { say: 'A surface has a height $f(x, y)$ over each point of the floor. How steep is it here? That depends which way you walk.' },
      { say: 'So choose one way. Hold $y$ still and move only $x$. That cuts the surface along a curve.' },
      { say: 'An ordinary curve has an ordinary slope. This one is $\\frac{\\partial f}{\\partial x}$: treat $y$ as a constant and differentiate.' },
      { say: 'Now hold $x$ still and move only $y$. Same point, another curve, another slope: $\\frac{\\partial f}{\\partial y}$.' },
      { say: 'The two tangent lines span a flat sheet, the tangent plane. Close to the point, the surface is nearly that sheet.' },
      { say: 'Move the point. There’s one place on this surface where both slopes are zero. Can you find it?' },
    ],
    controls: [slider('x', '$x$', -1.4, 1.4, 0.02, 0.4), slider('y', '$y$', -1.4, 1.4, 0.02, -0.7)],
    draw(g, at, v) {
      const end = at(5), F = (x, y) => 1.15 + 0.5 * Math.sin(1.4 * x) - 0.22 * y * y + 0.2 * x * y, a = mix(-0.3, v.x, end), b = mix(-0.5, v.y, end), fx = 0.7 * Math.cos(1.4 * a) + 0.2 * b, fy = -0.44 * b + 0.2 * a, z = F(a, b), P = (x, y, h) => see([x, y, h], 32, 0.42), S = (x, y) => P(x, y, F(x, y)), Z = 1.5, cutx = at(1), cuty = at(3);
      g.panel([6, 6, 388, 236], [-2.45, 2.45, -0.98, 2.7], () => {
        g.poly([P(-Z, -Z, 0), P(Z, -Z, 0), P(Z, Z, 0), P(-Z, Z, 0)], { c: 'soft', w: 1, fill: 0.05 }); const m = 12, o = mix(0.8, 0.45, cutx); for (let i = 0; i <= m; i++) { const t = -Z + (2 * Z * i) / m, go = during(at(0), (0.6 * i) / m, 0.4 + (0.6 * i) / m); g.line(range(31, (k) => S(-Z + (2 * Z * k) / 30, t)), { c: 'blue', w: 1.2, o, upto: go }); g.line(range(31, (k) => S(t, -Z + (2 * Z * k) / 30)), { c: 'blue', w: 1.2, o, upto: go }); }
        g.line([P(a, b, 0), P(a, b, z)], { c: 'soft', w: 1.5, dash: true }); g.dot(P(a, b, 0), { c: 'soft', r: 3 });
        const wall = (f, c, o1) => { const top = range(41, (k) => f(-Z + (2 * Z * k) / 40)); g.poly([...top.map(([x, y]) => S(x, y)), ...top.reverse().map(([x, y]) => P(x, y, 0))], { c, w: 0, fill: 0.22, o: o1 }); g.line(top.map(([x, y]) => S(x, y)), { c, w: 4, o: o1 }); };
        wall((t) => [t, b], 'yellow', cutx * (1 - 0.35 * end)); wall((t) => [a, t], 'pink', cuty * (1 - 0.35 * end));
        const q = 0.62; g.poly([[-q, -q], [q, -q], [q, q], [-q, q]].map(([h, k]) => P(a + h, b + k, z + fx * h + fy * k)), { c: 'green', w: 2, fill: 0.4, o: at(4) }); g.line([P(a - 0.8, b, z - 0.8 * fx), P(a + 0.8, b, z + 0.8 * fx)], { c: 'ink', w: 3, o: at(2) }); g.line([P(a, b - 0.8, z - 0.8 * fy), P(a, b + 0.8, z + 0.8 * fy)], { c: 'ink', w: 3, o: during(at(3), 0.4, 1) }); g.dot(P(a, b, z), { c: 'ink', r: 6 });
        g.tex('x', P(Z + 0.18, -Z, 0), { size: 15, c: 'yellow', o: cutx }); g.tex('y', P(-Z, Z + 0.2, 0), { size: 15, c: 'pink', o: cuty });
      }, false);
      math(g, `\\frac{\\partial f}{\\partial x} = ${n2(fx)}`, 24, 268, { c: 'yellow', o: at(2) }); math(g, `\\frac{\\partial f}{\\partial y} = ${n2(fy)}`, 376, 268, { align: 'right', c: 'pink', o: at(3) });
    },
  },
  33: {
    title: 'The gradient: the steepest way up',
    beats: [
      { say: 'A map of a hill, seen from above. Each ring joins points at the same height, and the summit is in the middle.' },
      { say: 'Stand at one point and turn right round. In each direction the ground rises or falls at its own rate.', move: 5 },
      { say: 'Along the ring you neither rise nor fall. The quickest way up must cross the ring squarely.' },
      { say: 'The gradient $\\nabla f = (f_x, f_y)$ points exactly that way, and its length is the steepness there.' },
      { say: 'In a direction at angle $\\theta$ to it, the slope is $|\\nabla f|\\cos\\theta$. Plotted all round, the climbs make a circle.' },
      { say: 'Move about and turn. Does the gradient point straight at the summit? On which lines through the middle does it?' },
    ],
    controls: [slider('p', 'position', 0, 360, 1, 60, (x) => `${n0(x)}°`), slider('q', 'direction', 0, 360, 1, 250, (x) => `${n0(x)}°`)],
    draw(g, at, v) {
      const end = at(5), t = mix(36, v.p, end) * RAD, P = [2.05 * Math.cos(t), 1.34 * Math.sin(t)], G = [-0.6 * P[0], -1.4 * P[1]], len = Math.hypot(...G), ga = Math.atan2(G[1], G[0]), dir = mix(mix(ga + 2.4 + 2 * PI * at(1), ga + PI / 2 + 2 * PI - at(4), at(2)), v.q * RAD, end), D = [Math.cos(dir), Math.sin(dir)], rate = G[0] * D[0] + G[1] * D[1], h = 3 - 0.3 * P[0] ** 2 - 0.7 * P[1] ** 2, K = 0.62;
      g.panel([6, 6, 388, 240], [-3.6, 3.6, -2.23, 2.23], () => {
        const ring = (c, o) => { const a = Math.sqrt((3 - c) / 0.3), b = Math.sqrt((3 - c) / 0.7); g.line(range(121, (i) => [a * Math.cos((i * PI) / 60), b * Math.sin((i * PI) / 60)]), o); }; for (let i = 0; i < 9; i++) ring(2.8 - 0.4 * i, { c: 'blue', w: 1.4, o: 0.65 * during(at(0), i * 0.08, 0.3 + i * 0.08) }); ring(h, { c: 'blue', w: 4, o: at(2) }); g.dot([0, 0], { c: 'blue', r: 4, o: at(0) }); g.text('summit', [0, 0], { dy: 15, size: 12, c: 'blue', o: at(0) });
        const rose = Math.max(at(4), 0); g.line(range(91, (i) => { const u = ga - PI / 2 + (PI * i) / 90, s = K * len * Math.cos(u - ga); return [P[0] + s * Math.cos(u), P[1] + s * Math.sin(u)]; }), { c: 'yellow', w: 2.5, o: rose, upto: rose });
        const gr = Math.max(at(3), 0); g.arrow(P, [P[0] + K * G[0], P[1] + K * G[1]], { c: 'green', w: 5, o: gr, upto: gr });
        const o = at(1) * (1 - at(3) * (1 - at(4))); g.line([P, [P[0] + 0.95 * D[0], P[1] + 0.95 * D[1]]], { c: 'soft', w: 1.5, dash: true, o }); g.line([P, [P[0] + K * Math.abs(rate) * D[0], P[1] + K * Math.abs(rate) * D[1]]], { c: rate >= 0 ? 'yellow' : 'red', w: 4, o }); g.dot(P, { c: 'ink', r: 6 });
      }, false);
      const o = at(1) * (1 - at(3) * (1 - at(4))); word(g, Math.abs(rate) < 0.02 ? 'level' : rate > 0 ? 'rising at' : 'falling at', 16, 270, { size: 14, c: rate >= 0 ? 'yellow' : 'red', o }); word(g, Math.abs(rate) < 0.02 ? '0.00' : n2(Math.abs(rate)), 92, 270, { size: 15, bold: true, c: rate >= 0 ? 'yellow' : 'red', o }); math(g, `|\\nabla f| = ${n2(len)}`, 386, 270, { align: 'right', c: 'green', o: at(3) });
    },
  },
  34: {
    title: 'Where the extra r comes from',
    beats: [
      { say: 'To add something up over a disc, cut the disc into small pieces. Square pieces fit badly round the edge.' },
      { say: 'Cut by distance and angle instead. Every piece fits, and the disc has simple limits: $r$ up to 1, $\\theta$ once round.' },
      { say: 'But the pieces aren’t equal. This one has the same $dr$ and $d\\theta$ all the way out, and it grows.', move: 4 },
      { say: 'One side is $dr$. The other is an arc of radius $r$, so its length is $r\\,d\\theta$. The area is close to $r\\,dr\\,d\\theta$.' },
      { say: 'Unroll the disc so that $r$ and $\\theta$ are straight axes. All pieces look equal there: the factor $r$ keeps the true sizes.', move: 4 },
      { say: 'Set the piece. When is $r\\,dr\\,d\\theta$ a good estimate of its true area, and when is it poor?' },
    ],
    controls: [slider('r', '$r$', 0.05, 0.8, 0.01, 0.5), slider('d', '$dr$', 0.02, 0.2, 0.01, 0.2)],
    draw(g, at, v) {
      const end = at(5), flat = at(4) * (1 - end), nr = 6, nt = 24, dt = (2 * PI) / nt, r0 = mix(mix(mix(1 / 6, 5 / 6, at(2)), 4 / 6, at(3)), v.r, end), dr = mix(1 / 6, v.d, end), k0 = 2, C = [138, 150], S = 122, M = (r, t) => { const a = [C[0] + S * r * Math.cos(t), C[1] - S * r * Math.sin(t)], b = [24 + 228 * (t / (2 * PI)), 262 - 200 * r]; return mix(a, b, flat); }; hud(g);
      const seg = (r1, t1, r2, t2, o) => g.line(range(97, (i) => M(r1 + ((r2 - r1) * i) / 96, t1 + ((t2 - t1) * i) / 96)), o);
      const sq = 1 - during(at(1), 0, 0.5); if (sq > 0) for (let i = -6; i < 6; i++) for (let j = -6; j < 6; j++) { const q = S / 6, far = Math.max(...[[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].map(([a, b]) => Math.hypot(a, b))), near = Math.min(...[[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].map(([a, b]) => Math.hypot(a, b))); if (near < 6) g.rect(C[0] + i * q, C[1] + j * q, q, q, { c: far > 6.001 ? 'red' : 'blue', w: 1, fill: far > 6.001 ? 0.35 : 0.2, o: sq * during(at(0), 0.2, 1) }); }
      const po = at(1); for (let i = 1; i <= nr; i++) seg(i / nr, 0, i / nr, 2 * PI, { c: 'blue', w: i === nr ? 3 : 1.2, o: i === nr ? 1 : po, upto: i === nr ? 1 : po }); for (let k = 0; k <= nt; k++) seg(0, k * dt, 1, k * dt, { c: 'blue', w: 1.2, o: po, upto: po }); seg(0, 0, 0, 2 * PI, { c: 'blue', w: 3, o: flat });
      const t0 = k0 * dt, t1 = t0 + dt, e = 12, cell = [...range(e + 1, (i) => M(r0, t0 + (dt * i) / e)), ...range(e + 1, (i) => M(r0 + dr, t1 - (dt * i) / e))]; g.poly(cell, { c: 'yellow', w: 2, fill: 0.7, o: Math.max(during(at(2), 0, 0.1), 0) }); seg(r0, t0, r0, t1, { c: 'green', w: 5, o: at(3) }); seg(r0, t0, r0 + dr, t0, { c: 'red', w: 5, o: at(3) });
      g.tex('\\theta', [246, 280], { size: 15, c: 'soft', o: flat }); g.tex('r', [24, 48], { size: 15, c: 'soft', o: flat });
      const tru = (dt * ((r0 + dr) ** 2 - r0 * r0)) / 2, est = r0 * dr * dt, T = (s, y, c, o) => g.tex(s, [386, y], { align: 'right', size: 15, c, o }); T(`\\text{area } ${n3(tru)}`, 60, 'yellow', at(2)); T(`dr = ${n2(dr)}`, 100, 'red', at(3)); T(`r\\,d\\theta = ${n2(r0 * dt)}`, 126, 'green', at(3)); T(`r\\,dr\\,d\\theta`, 166, 'ink', at(3)); T(`= ${n3(est)}`, 188, 'ink', at(3)); T(`\\text{short by } ${n0(100 * (1 - est / tru))}\\%`, 226, 'soft', end);
    },
  },
  35: {
    title: 'Green’s theorem: inner edges cancel',
    beats: [
      { say: 'Arrows show a flow. Walk once round this loop and add up how much the flow pushes you along. That’s the circulation.', move: 4 },
      { say: 'Cut the region in two and walk round each half. The shared edge is walked twice, in opposite directions, so it cancels.' },
      { say: 'Cut again and again. Every inner edge cancels with its neighbour, and only the outside loop is left.' },
      { say: 'Round one tiny cell, the total is its area times $Q_x - P_y$, the local spin of the flow. Brighter cells spin more.' },
      { say: 'So adding up the spin inside gives the push round the edge: $\\oint P\\,dx + Q\\,dy = \\iint (Q_x - P_y)\\,dA$.' },
      { say: 'Stretch the loop and change the cells. The two totals stay equal, because the cancelling never fails.' },
    ],
    controls: [slider('b', 'right edge', 1, 3.6, 0.05, 3.2), slider('n', 'cells across', 1, 8, 1, 4, n0)],
    draw(g, at, v) {
      const end = at(5), a = 0.4, c = 0.35, b = mix(2.9, v.b, end), d = 2.35, P = (x, y) => -0.5 * y, Q = (x) => 0.25 * x * x, loop = (x0, x1, y0, y1) => 0.5 * (y1 - y0) * (x1 - x0) + 0.25 * (x1 * x1 - x0 * x0) * (y1 - y0), step = at(2), nx = end > 0.5 ? Math.round(v.n) : at(2) > 0 ? [2, 3, 4, 6][Math.min(3, Math.floor(step * 3.999))] : 2, ny = end > 0.5 ? Math.max(1, Math.round(v.n * 0.75)) : at(2) > 0 ? [1, 2, 3, 4][Math.min(3, Math.floor(step * 3.999))] : 1, cut = at(1); let sum = 0;
      g.panel([8, 8, 384, 238], [-0.1, 4.1, -0.1, 2.5], () => {
        for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const x = 0.15 + i * 0.47, y = 0.1 + j * 0.45, p = P(x, y), q = Q(x), m = 0.13; g.arrow([x, y], [x + m * p * 1.4, y + m * q * 1.1], { c: 'soft', w: 1.5, o: 0.75 * at(0) * (1 - 0.6 * at(3)) }); }
        const w = (b - a) / nx, h = (d - c) / ny; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
          const x = a + i * w, y = c + j * h, val = loop(x, x + w, y, y + h), k = Math.min(0.13, 0.12 * Math.min(w, h) + 0.02), q = [[x + k, y + k], [x + w - k, y + k], [x + w - k, y + h - k], [x + k, y + h - k]]; sum += val; g.rect(x, y, w, h, { c: 'yellow', w: 0, fill: 0.55 * ((0.5 + 0.5 * (x + w / 2)) / 2.3), o: at(3) });
          for (let e = 0; e < 4; e++) { const s = q[e], t = q[(e + 1) % 4], outer = (e === 0 && j === 0) || (e === 1 && i === nx - 1) || (e === 2 && j === ny - 1) || (e === 3 && i === 0); g.arrow(s, t, { c: outer ? 'green' : 'red', w: nx > 4 ? 1.6 : 2.4, o: cut * (outer ? 1 : 1 - 0.65 * at(3) - 0.35 * at(4) * (1 - end)) }); }
          if (nx <= 4) g.text(n2(val), [x + w / 2, y + h / 2], { size: 13, bold: true, o: cut });
        }
        g.poly([[a, c], [b, c], [b, d], [a, d]], { c: 'green', w: 4, fill: 0, o: mix(1, 0.8, cut) }); const s = at(0) * 4, k = Math.floor(s) % 4, f = s - Math.floor(s), V = [[a, c], [b, c], [b, d], [a, d]]; g.dot(mix(V[k], V[(k + 1) % 4], f), { c: 'green', r: 7, o: 1 - cut });
      }, true);
      math(g, `\\text{round the loop } ${n3(loop(a, b, c, d))}`, 16, 270, { c: 'green', size: 15, o: during(at(0), 0.7, 1) }); math(g, `\\text{sum of cells } ${n3(sum)}`, 386, 270, { align: 'right', c: 'yellow', size: 15, o: cut });
    },
  },
  36: {
    title: 'A field of slopes',
    beats: [
      { say: 'The equation $\\frac{dy}{dx} = x - y$ doesn’t tell you $y$. It tells you the slope, wherever you happen to be.' },
      { say: 'Work it out at many points and draw a short line at each. The whole plane becomes a set of directions.' },
      { say: 'Drop a point in and let it follow the lines. The path it traces is a solution.', move: 4.5 },
      { say: 'Another start gives another solution. No two of them cross, since each point has only one slope.' },
      { say: 'A computer does this with straight steps: move across by $h$ along the slope, look again, turn, repeat.' },
      { say: 'Choose a start and a step. When do the straight steps stay close to the true curve?' },
    ],
    controls: [slider('y', 'start', -2, 3.5, 0.05, 2.5), slider('h', 'step $h$', 0.05, 1.6, 0.05, 0.8)],
    draw(g, at, v) {
      const end = at(5), y0 = mix(2.8, v.y, end), h = mix(1, v.h, end), sol = (s) => (x) => x - 1 + (s + 1) * Math.exp(-x);
      g.panel([10, 10, 380, 280], [-0.3, 5.2, -2.3, 4.1], () => {
        g.axes({ step: 1 }); const nx = 14, ny = 13; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = 0.05 + i * 0.385, y = -2.1 + j * 0.5, m = x - y, px = 380 / 5.5, py = 280 / 6.4, L = 11 / Math.hypot(px, m * py), first = i === 8 && j === 6, o = first ? Math.max(during(at(0), 0.3, 1), at(1)) : during(at(1), (0.7 * (i + j)) / (nx + ny), 0.3 + (0.7 * (i + j)) / (nx + ny)); g.line([[x - L, y - L * m], [x + L, y + L * m]], { c: first && at(1) < 0.5 ? 'yellow' : 'blue', w: first && at(1) < 0.5 ? 4 : 1.8, o: o * (at(2) > 0 ? mix(1, 0.6, at(2)) : 1) }); if (first) { g.dot([x, y], { c: 'yellow', r: 5, o: 1 - at(1) }); g.text(`slope ${n2(x)} − ${n2(y)} = ${n2(m)}`.replace('-', '−'), [x, y], { dy: 22, dx: 30, size: 13, c: 'yellow', o: during(at(0), 0.4, 1) * (1 - during(at(1), 0, 0.4)) }); } }
        const X = 5.1 * Math.max(at(2), end); g.plot(sol(y0), 0, 5.1, { c: 'yellow', w: 4, upto: Math.max(at(2), end), o: at(2) }); g.dot([X, sol(y0)(X)], { c: 'yellow', r: 6, o: at(2) * (1 - at(4)) }); [-2, -1, 0.5, 3.8].forEach((s, i) => g.plot(sol(s), 0, 5.1, { c: 'green', w: 2.5, upto: during(at(3), 0.15 * i, 0.4 + 0.15 * i), o: at(3) * (1 - at(4)) }));
        const pts = [[0, y0]]; while (pts[pts.length - 1][0] < 5.1 && pts.length < 200) { const [x, y] = pts[pts.length - 1]; pts.push([x + h, y + h * (x - y)]); } g.line(pts, { c: 'pink', w: 3, upto: at(4), o: at(4) }); pts.forEach((p, i) => (h > 0.15 || i === 0) && g.dot(p, { c: 'pink', r: 4, o: during(at(4), (0.8 * i) / pts.length, 0.2 + (0.8 * i) / pts.length) })); g.dot([0, y0], { c: 'yellow', r: 6, o: at(2) });
      });
    },
  },
  37: {
    title: 'When the rate is the gap',
    beats: [
      { say: 'A cup of tea at 90° stands in a room at 20°. It cools fast at first, then more and more slowly.', move: 3.5 },
      { say: 'What sets the speed is the gap between tea and room. Half the gap, half the speed.', move: 4.5 },
      { say: 'So forget the temperature and follow the gap, $G$. Its rule is simple: $G\' = -kG$.' },
      { say: 'Something whose rate is a fixed share of itself is an exponential: $G = G_0 e^{-kt}$.' },
      { say: 'In every equal stretch of time the gap falls by the same fraction. Here it halves every 7 minutes or so.' },
      { say: 'Start the drink at any temperature. What happens below 20°? And what changes with $k$?' },
    ],
    controls: [slider('s', 'start', 0, 100, 1, 4, (x) => `${n0(x)}°`), slider('k', '$k$', 0.03, 0.3, 0.01, 0.1)],
    draw(g, at, v) {
      const end = at(5), s = mix(90, v.s, end), k = mix(0.1, v.k, end), G0 = s - 20, room = mix(20, 0, at(2) * (1 - end)), F = (t) => room + G0 * Math.exp(-k * t), t = mix(40 * at(0), mix(1, 14, at(1)), at(1) > 0 ? 1 : 0), half = Math.log(2) / k;
      g.panel([10, 10, 380, 236], [-3.5, 42, -14, 104], () => {
        g.axes({ step: 10, ystep: 20 }); g.line([[0, room], [42, room]], { c: 'blue', w: 2, dash: true }); g.plot(F, 0, 41, { c: 'red', w: 3.5, upto: at(0) });
        const o = at(1) * (1 - during(at(3), 0, 0.5)); g.line([[t, room], [t, F(t)]], { c: 'yellow', w: 4, o }); const m = -k * (F(t) - room); g.line([[t - 5, F(t) - 5 * m], [t + 5, F(t) + 5 * m]], { c: 'green', w: 3, o }); g.dot([t, F(t)], { c: 'red', r: 6, o: Math.max(o, 1 - at(1)) });
        for (let i = 0; i < 6 && i * half < 41; i++) { const x = i * half, q = Math.max(during(at(4), 0.13 * i, 0.13 * i + 0.25), end); g.line([[x, room], [x, F(x)]], { c: 'yellow', w: 4, o: q }); if (i < 5 && (i + 1) * half < 41) { g.line([[x, F(x + half)], [x + half, F(x + half)]], { c: 'soft', w: 1.5, dash: true, o: q }); } if (Math.abs(F(x) - room) > 9 || i === 0) g.text(n1(Math.abs(F(x) - room)), [x, F(x)], { dx: 18, dy: G0 >= 0 ? -10 : 11, size: 12, c: 'yellow', o: q }); }
        g.text('room', [40, room], { dy: G0 >= 0 ? 12 : -11, size: 12, c: 'blue', o: 1 - at(2) * (1 - end) });
      });
      const gap = F(t) - room; math(g, `\\text{gap } ${n1(gap)}`, 16, 270, { c: 'yellow', o: at(1) * (1 - at(3)) }); math(g, `\\text{rate } {${n2(-k * gap)}} \\text{ per minute}`, 386, 270, { align: 'right', c: 'green', o: at(1) * (1 - at(3)) }); math(g, 'G = G_0 e^{-kt}', 16, 270, { c: 'yellow', o: at(3) }); math(g, `\\text{halves every } ${n1(half)} \\text{ min}`, 386, 270, { align: 'right', c: 'yellow', o: at(4) });
    },
  },
  38: {
    title: 'A spring, and two roots on the move',
    beats: [
      { say: 'A weight on a spring, with nothing to slow it. It swings for ever: $y\'\' + 4y = 0$.', move: 4 },
      { say: 'Add drag in proportion to the speed: $y\'\' + by\' + 4y = 0$. The swings die away.' },
      { say: 'Try $y = e^{\\lambda t}$. Every derivative brings down a $\\lambda$, and what’s left is $\\lambda^2 + b\\lambda + 4 = 0$. Two roots.' },
      { say: 'They’re complex. How high they sit is how fast the weight swings. How far left is how fast the swings die.' },
      { say: 'Turn up the drag. The roots slide round a circle and meet on the axis at $b = 4$. No height, so no swing.', move: 5 },
      { say: 'Past 4 one root turns back towards 0, and the weight creeps. Which drag brings it to rest soonest?' },
    ],
    controls: [slider('b', 'drag $b$', 0, 7, 0.05, 6)],
    draw(g, at, v) {
      const end = at(5), b = mix(mix(0.7 * at(1), 4, at(4)), v.b, end), q = b * b / 4 - 4, Y = (t) => { const s = Math.sqrt(Math.abs(q)), e = Math.exp((-b * t) / 2); return s < 1e-4 ? e * (1 + (b * t) / 2) : q < 0 ? e * (Math.cos(s * t) + (b / 2 / s) * Math.sin(s * t)) : e * (Math.cosh(s * t) + (b / 2 / s) * Math.sinh(s * t)); }, T = 10, t = T * at(0) * (1 - during(at(1), 0, 0.05)) + T * during(at(1), 0.05, 1), y = Y(at(4) > 0 ? T * at(4) * (1 - end) + T * end : t);
      g.panel([8, 8, 384, 142], [-1.9, 10.2, -1.25, 1.25], () => { g.line([[0, 0], [10.2, 0]], { c: 'soft', w: 1.5 }); g.line([[0, -1.2], [0, 1.2]], { c: 'soft', w: 1.5 }); const x = -1.1, top = 1.22; g.line(range(45, (i) => { const f = i / 44; return [x + (i > 3 && i < 41 ? 0.22 * (i % 2 ? 1 : -1) : 0), top + (y + 0.16 - top) * f]; }), { c: 'soft', w: 2 }); g.rect(x - 0.42, y - 0.16, 0.84, 0.32, { c: 'yellow', w: 2, fill: 0.7 }); const now = at(4) > 0 ? 1 : t / T; g.plot(Y, 0, T, { c: 'yellow', w: 3, upto: Math.max(0.001, now), n: 400 }); g.dot([at(4) > 0 ? T * at(4) * (1 - end) + T * end : t, y], { c: 'yellow', r: 5 }); });
      const s = Math.sqrt(Math.abs(q)), roots = q < 0 ? [[-b / 2, s], [-b / 2, -s]] : [[-b / 2 + s, 0], [-b / 2 - s, 0]], o = at(2);
      g.panel([8, 156, 236, 138], [-6.9, 0.9, -2.28, 2.28], () => { g.line([[-6.8, 0], [0.8, 0]], { c: 'soft', w: 1.5, o }); g.line([[0, -2.25], [0, 2.25]], { c: 'soft', w: 1.5, o }); g.circle([0, 0], 2, { c: 'faint', w: 1.5, from: 90, to: 270, o: at(4) }); for (const r of roots) { g.line([[0, r[1]], r], { c: 'red', w: 2.5, o: at(3) }); g.line([[r[0], 0], r], { c: 'blue', w: 2.5, o: at(3) }); g.dot(r, { c: 'green', r: 6, o }); } for (const k of [-6, -4, -2]) { g.text(String(k).replace('-', '−'), [k, 0], { dy: 12, size: 12, c: 'soft', o }); g.line([[k, -0.08], [k, 0.08]], { c: 'soft', w: 1.5, o }); } }, false);
      const R = (str, yy, c, oo) => math(g, str, 254, yy, { size: 15, c, o: oo }); R(`b = ${n2(b)}`, 172, 'yellow', at(1)); R('\\lambda^2 + b\\lambda + 4 = 0', 198, 'green', o); if (q < -1e-6) { R(`\\text{swing } ${n2(s)}`, 230, 'blue', at(3)); R(`\\text{decay } ${n2(b / 2)}`, 256, 'red', at(3)); } else { R('\\text{no swing}', 230, 'blue', at(3)); R(`\\text{slowest decay } ${n2(b / 2 - s)}`, 256, 'red', at(3)); }
    },
  },
  39: {
    title: 'Every state is a point, and it moves',
    beats: [
      { say: 'Two quantities, and each one’s rate depends on both. Plot them as one point. The equations say which way it moves.' },
      { say: 'Follow it from many starts at once. The whole pattern of motion shows in a single picture.', move: 4 },
      { say: 'Along two special lines the point moves straight. Those are the eigenvectors, and the eigenvalues give the speeds.' },
      { say: 'Make one eigenvalue positive. Now one line draws in while the other throws out: a saddle.', move: 4 },
      { say: 'If the eigenvalues are complex, no straight line is left. The point spirals.', move: 4 },
      { say: 'The small map shows trace against determinant. Move across the curve and the axes, and see each kind of picture.' },
    ],
    controls: [slider('t', 'trace', -2.5, 2.5, 0.05, -0.4), slider('d', 'determinant', -2, 3, 0.05, 2)],
    draw(g, at, v) {
      const end = at(5), tr = mix(mix(mix(-2.4, -0.3, at(3)), -0.5, at(4)), v.t, end), de = mix(mix(mix(1, -1, at(3)), 2, at(4)), v.d, end), F = (_, [x, y]) => [y, -de * x + tr * y], q = tr * tr / 4 - de, L = 2.6;
      g.panel([8, 8, 256, 256], [-L, L, -L, L], () => {
        g.line([[-L, 0], [L, 0]], { c: 'soft', w: 1 }); g.line([[0, -L], [0, L]], { c: 'soft', w: 1 }); const fo = at(0) * mix(1, 0.45, at(1)); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = -2.4 + i * 0.6, y = -2.4 + j * 0.6, [a, b] = F(0, [x, y]), n = Math.hypot(a, b); if (n > 0.05) g.arrow([x - (0.2 * a) / n, y - (0.2 * b) / n], [x + (0.2 * a) / n, y + (0.2 * b) / n], { c: 'soft', w: 1.4, o: fo }); }
        const seeds = range(12, (i) => [2.45 * Math.cos((i * PI) / 6 + 0.2), 2.45 * Math.sin((i * PI) / 6 + 0.2)]), run = Math.max(at(1), 0.001); const all = tr > 0.02 && de > 0 ? seeds.map(([a, b]) => [a * 0.14, b * 0.14]) : seeds; all.forEach((p) => { const pts = path(F, p, 0.06, 130).map(([, x, y]) => [x, y]), stop = pts.findIndex(([x, y]) => Math.hypot(x, y) > 6), use = stop > 0 ? pts.slice(0, stop + 1) : pts; g.line(use, { c: 'blue', w: 2, upto: run, o: at(1) }); g.dot(p, { c: 'blue', r: 3, o: at(1) }); });
        const p0 = path(F, [-1.7, 2.2], 0.05, 40).map(([, x, y]) => [x, y]); g.line(p0, { c: 'yellow', w: 3, upto: during(at(0), 0.3, 1), o: 1 - at(1) }); g.dot(p0[Math.floor(40 * during(at(0), 0.3, 1))], { c: 'yellow', r: 6, o: at(0) * (1 - at(1)) });
        if (q > 0.0004) for (const l of [tr / 2 + Math.sqrt(q), tr / 2 - Math.sqrt(q)]) { const n = Math.hypot(1, l), e = [(3.6 * 1) / n, (3.6 * l) / n]; g.line([[-e[0], -e[1]], e], { c: l < 0 ? 'green' : 'red', w: 3, o: at(2), upto: 1 }); }
        g.dot([0, 0], { c: 'ink', r: 5 });
      });
      g.panel([276, 24, 116, 130], [-2.9, 2.9, -2.4, 3.4], () => { const o = at(3); g.line([[-2.9, 0], [2.9, 0]], { c: 'soft', w: 1.2, o }); g.line([[0, -2.4], [0, 3.4]], { c: 'soft', w: 1.2, o }); g.plot((t) => (t * t) / 4, -2.9, 2.9, { c: 'soft', w: 2, o }); g.dot([tr, de], { c: 'yellow', r: 6, o }); });
      const l = Math.sqrt(Math.abs(q)), kind = de < -0.001 ? 'saddle' : Math.abs(de) <= 0.001 ? 'a line of rest' : Math.abs(tr) < 0.02 ? 'closed loops' : `${tr < 0 ? 'drawn in' : 'thrown out'}${q < -0.0004 ? ', spiral' : ''}`; hud(g); g.text('trace →', [390, 162], { align: 'right', size: 12, c: 'soft', o: at(3) }); g.text('↑ determinant', [276, 14], { align: 'left', size: 12, c: 'soft', o: at(3) }); g.text('eigenvalues', [276, 192], { align: 'left', size: 13, c: 'soft', o: at(2) }); g.tex(q >= 0 ? `${n2(tr / 2 + l)}` : `${n2(tr / 2)} + ${n2(l)}i`, [276, 214], { align: 'left', size: 15, o: at(2) }); g.tex(q >= 0 ? `${n2(tr / 2 - l)}` : `${n2(tr / 2)} - ${n2(l)}i`, [276, 236], { align: 'left', size: 15, o: at(2) }); g.text(kind, [386, 280], { align: 'right', size: 14, bold: true, c: 'yellow', o: at(3) });
      g.tex(`x' = y, \\quad y' = ${n2(-de)}x ${tr < 0 ? '-' : '+'} ${n2(Math.abs(tr))}y`, [16, 280], { align: 'left', size: 14, o: at(0) });
    },
  },
  40: {
    title: 'What the step in an induction does',
    beats: [
      { say: 'Add the odd numbers: $1$, $1+3$, $1+3+5$. The totals are 1, 4, 9. Is it always a square?' },
      { say: 'Checking more cases makes it likelier, never certain. There’s always a next one you haven’t checked.' },
      { say: 'So look at the step instead. Suppose the first $n$ odd numbers do fill an $n$ by $n$ square.' },
      { say: 'The next odd number is $2n + 1$. It wraps round two sides: $n$ along the top, $n$ up the side, and 1 in the corner.' },
      { say: 'Nothing there depended on which $n$ it was. So 1 leads to 2, 2 leads to 3, and no square is ever missed.', move: 4.5 },
      { say: 'Choose any $n$. The step always looks the same: $n^2 + (2n+1) = (n+1)^2$.' },
    ],
    controls: [slider('n', '$n$', 1, 12, 1, 6, n0)],
    draw(g, at, v) {
      const end = at(5), S = 232, O = [22, 266], n = end > 0.5 ? Math.round(v.n) : 5, layers = end > 0 ? n + 1 : at(4) > 0 ? 1 + 9 * at(4) : at(2) > 0 ? 5 + at(3) : 3 * at(0) + 4 * at(1) - 2 * during(at(2), 0, 1), size = end > 0 ? Math.max(6, n + 1) : mix(mix(4, 7, at(1)), mix(6, 10, at(4)), at(2)), u = S / size, col = ['blue', 'green', 'yellow', 'pink']; hud(g);
      for (let k = 0; k < Math.ceil(layers - 1e-6); k++) { const go = clamp(layers - k), step = (at(3) > 0 && at(4) === 0 && k === 5) || (end > 0.5 && k === n), base = (at(2) > 0 && at(4) === 0 && k < 5) || (end > 0.5 && k < n); for (let i = 0; i <= 2 * k; i++) { const [x, y] = i < k ? [i, k] : i === k ? [k, k] : [k, 2 * k - i], o = during(go, (0.6 * i) / (2 * k + 1), 0.4 + (0.6 * i) / (2 * k + 1)); g.rect(O[0] + u * x + 1, O[1] - u * (y + 1) + 1, u - 2, u - 2, { c: step ? (i === k ? 'red' : 'yellow') : base ? 'blue' : col[k % 4], w: 1, fill: step ? 0.8 : base ? mix(0.55, 0.35, at(2)) : 0.55, o }); } }
      const T = (s, y, c, o, z = 17) => g.tex(s, [386, y], { align: 'right', c, o, size: z }), L = Math.round(layers), early = 1 - during(at(2), 0, 0.3); T(L <= 4 ? range(Math.max(1, L), (i) => 2 * i + 1).join('+') : `1+3+\\dots+${2 * L - 1}`, 60, 'ink', at(0) * Math.max(early, at(4) * (1 - end)), 15); T(`= ${L * L} = ${L}^2`, 88, 'ink', at(0) * Math.max(early, at(4) * (1 - end)));
      const o3 = Math.max(at(2) * (1 - at(4)), end), N = end > 0.5 ? n : 'n', stepo = Math.max(at(3) * (1 - at(4)), end); T(end > 0.5 ? `${n}^2 = ${n * n}` : 'n^2', 60, 'blue', o3); T(end > 0.5 ? `2 \\times ${n} = ${2 * n}` : 'n + n', 92, 'yellow', stepo); T('1', 124, 'red', stepo); T(end > 0.5 ? `${n + 1}^2 = ${(n + 1) ** 2}` : '(n+1)^2', 164, 'ink', stepo); g.line([[300, 143], [386, 143]], { c: 'soft', w: 1.5, o: stepo }); void N;
    },
  },
  41: {
    title: 'The gap that fractions leave',
    beats: [
      { say: 'Is there a number whose square is exactly 2? No fraction will do it. So is there a point here at all?' },
      { say: 'Trap it. $1.4^2$ is less than 2 and $1.5^2$ is more, so it must lie between them, if it exists.' },
      { say: 'Zoom in and trap it again, between 1.41 and 1.42. Each interval sits inside the last and is ten times shorter.', move: 4 },
      { say: 'Keep going for ever. Fractions crowd in from both sides, as near as you like, and none of them is the place.', move: 5 },
      { say: 'The real numbers are built so that this can’t come up empty: closed intervals, each inside the last, always share a point.' },
      { say: 'If they shrink to nothing, they share just one. Zoom as far as you like: the ends never meet, and $\\sqrt2$ stays inside.' },
    ],
    controls: [slider('z', 'zoom', 0, 7, 0.05, 3, n1)],
    draw(g, at, v) {
      const end = at(5), z = mix(mix(at(2) + 0.0, 4, at(3)), v.z, end), R2 = Math.SQRT2, W = 0.62 * 10 ** -z, mid = mix(1.5, R2, clamp(z * 2)), X = (x) => 200 + (176 * (x - mid)) / W, y = 92, cl = (x) => clamp(x, 12, 388); hud(g);
      g.line([[12, y], [388, y]], { c: 'ink', w: 2.5, upto: at(0) }); const shown = Math.max(at(1), 0);
      for (let d = 0; d <= 9; d++) { const s = 10 ** -d, px = (176 * s) / W; if (px < 7 || px > 6000) continue; const a = Math.ceil((mid - W * 1.08) / s), b = Math.floor((mid + W * 1.08) / s), o = clamp((px - 7) / 12); for (let k = a; k <= b; k++) { const x = X(k * s); if (x < 14 || x > 386) continue; const h = clamp(px / 12, 3, 13); g.line([[x, y - h], [x, y + h]], { c: 'soft', w: 1.4, o: o * at(0) }); } }
      const deep = Math.max(1, Math.min(8, Math.floor(z + 1.301))), lo = (d) => Math.floor(R2 * 10 ** d + 1e-9) / 10 ** d; for (let d = 1; d <= deep; d++) { const a = lo(d), b = a + 10 ** -d, o = d === 1 ? shown : during(z + 1.301 - d, 0, 0.3) * (at(2) > 0 ? 1 : 0), A = cl(X(a)), B = cl(X(b)); g.rect(A, y - 22, B - A, 44, { c: 'yellow', w: 1.5, fill: 0.09, o }); if (d === deep || d === deep - 1) { if (X(a) > 30 && X(b) < 372) { const wide = X(b) - X(a) > 90; if (wide || d === deep) { g.text(a.toFixed(d), [wide ? X(a) : X(a) - 4, y - 34], { size: 13, align: wide ? 'center' : 'right', c: 'yellow', o }); g.text(b.toFixed(d), [wide ? X(b) : X(b) + 4, y - 34], { size: 13, align: wide ? 'center' : 'left', c: 'yellow', o }); } } } }
      if (z < 0.4) for (const k of [1, 2]) g.text(String(k), [X(k), y + 28], { size: 14, c: 'soft', o: at(0) * (1 - clamp(z * 3)) }); g.text('?', [X(R2), y + 34], { size: 18, bold: true, c: 'red', o: during(at(0), 0.4, 1) * (1 - at(4)) }); g.line([[X(R2), y - 16], [X(R2), y + 16]], { c: 'red', w: 2, dash: true, o: during(at(0), 0.4, 1) * (1 - at(4)) }); g.dot([X(R2), y], { c: 'green', r: 6, o: at(4) }); g.tex('\\sqrt2', [X(R2), y + 36], { c: 'green', size: 17, o: at(4) });
      for (let d = 1; d <= Math.min(5, deep); d++) { const e = Math.max(1, deep - 4) + d - 1, a = lo(e), b = a + 10 ** -e, yy = 160 + d * 24, o = e === 1 ? shown : during(z + 1.301 - e, 0, 0.3) * (at(2) > 0 ? 1 : 0), show = (q) => (q * q).toFixed(Math.min(9, e + 2)); g.text(`${a.toFixed(e)}² = ${show(a)}`, [190, yy], { align: 'right', size: 13, c: 'yellow', o }); g.text(`${b.toFixed(e)}² = ${show(b)}`, [212, yy], { align: 'left', size: 13, c: 'yellow', o }); } g.text('below 2', [190, 158], { align: 'right', size: 12, c: 'soft', o: shown }); g.text('above 2', [212, 158], { align: 'left', size: 12, c: 'soft', o: shown });
    },
  },
};
