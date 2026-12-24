// Chapters 24, 25 and 27, third pass: powers of sine, a horn that never ends, and strips where they are needed.
import { clamp, mix, slider, range, n1, n2, n3, n0, hud, PI } from './lib.js';

const sq = (x) => Math.sin(x) ** 2;
const peak = (c) => (x) => 0.35 + 0.12 * x * 0.5 + 1.25 / (1 + 40 * (x - c) ** 2);
const simp = (f, a, b) => ((b - a) / 6) * (f(a) + 4 * f((a + b) / 2) + f(b));
/** Adaptive Simpson, round by round: rounds[k] is the list of pieces after k rounds, each [a, b, done]. */
const split = (f, tol, max = 9) => { let now = range(4, (i) => [1.5 * i, 1.5 * i + 1.5, false]); const out = [now]; for (let k = 0; k < max; k++) { const next = []; let more = false; for (const [a, b, done] of now) { const m = (a + b) / 2; if (done || Math.abs(simp(f, a, m) + simp(f, m, b) - simp(f, a, b)) / 15 <= tol) next.push([a, b, true]); else { next.push([a, m, false], [m, b, false]); more = true; } } out.push(next); now = next; if (!more) break; } return out; };

export default {
  '24.3': {
    title: 'Powers of sine, even and odd',
    beats: [
      { say: 'The area under $\\sin^2 x$ from 0 to $\\pi$. The slope of $\\sin^3 x$ is not $3\\sin^2 x$, so guessing backwards fails.' },
      { say: 'Put $\\cos^2 x$ on top of it. Together they are 1 everywhere, so the two fill a box of height 1 exactly.', move: 4 },
      { say: 'And they are the same wave, shifted. So each takes half of the box: $\\frac{\\pi}{2}$.' },
      { say: 'In a formula: $\\sin^2 x = \\frac12 - \\frac12\\cos 2x$. A flat line at $\\frac12$, and a wave twice as fast that cancels itself.' },
      { say: 'An odd power goes another way. Split off one sine: $\\sin^3 x\\,dx = (1 - \\cos^2 x)\\sin x\\,dx$, and that last sine is the slope that $u = \\cos x$ needs.', move: 4 },
      { say: 'In terms of $u$ only $1 - u^2$ is left, from $-1$ to 1. No $\\pi$ any more: the area is $\\frac43$.', move: 4 },
      { say: 'Choose the power. Which of these areas contain $\\pi$, and which are plain fractions?' },
    ],
    controls: [slider('n', 'power of sine', 1, 8, 1, 2, n0)],
    draw(g, at, v) {
      const end = at(6), odd = Math.max(at(4) - 0, 0) * (1 - end), n = end ? Math.round(v.n) : at(4) > 0 ? 3 : 2, f = (x) => Math.max(0, Math.sin(x)) ** n, m = end ? 0 : at(5), W = (n % 2 ? 2 : PI) * range(Math.floor(n / 2), (i) => (n % 2 ? (2 * i + 2) / (2 * i + 3) : (2 * i + 1) / (2 * i + 2))).reduce((a, b) => a * b, 1);
      g.panel([20, 26, 360, 180], [-0.15, PI + 0.15, -0.06, 1.12], () => {
        g.line([[-0.15, 0], [PI + 0.15, 0]], { c: 'soft', w: 1.5 }); const N = 24, px = (x) => mix(x, ((1 - Math.cos(x)) / 2) * PI, m), py = (x) => mix(f(x), Math.sin(x) ** 2, m);
        if (n === 2 && !end) { g.area(sq, 0, PI * Math.max(0.01, at(0)), { c: 'blue', fill: 0.45 }); }
        if (n === 2 && !end && at(1) > 0) { const p = range(61, (i) => (PI * i) / 60); g.poly([...p.map((x) => [x, sq(x) + at(1) * Math.cos(x) ** 2]), ...p.reverse().map((x) => [x, sq(x)])], { c: 'yellow', w: 0, fill: 0.45, o: 1 - at(3) }); g.line([[0, 1], [PI, 1], [PI, 0]], { c: 'ink', w: 2, o: at(1) }); g.plot((x) => Math.cos(x) ** 2, 0, PI, { c: 'yellow', w: 2.5, o: at(2) * (1 - at(3)) }); g.line([[0, 0.5], [PI, 0.5]], { c: 'green', w: 2.5, o: at(3) }); g.area(sq, PI / 4, (3 * PI) / 4, { base: 0.5, c: 'pink', fill: 0.7, o: at(3) }); for (const s of [0, 3]) g.area(() => 0.5, (s * PI) / 4, ((s + 1) * PI) / 4, { base: sq, c: 'red', fill: 0.6, o: at(3) }); }
        if (n !== 2 || end) { const o = end || at(4); range(N, (i) => i).forEach((i) => { const a = (PI * i) / N, b = (PI * (i + 1)) / N, c = (a + b) / 2; g.poly([[px(a), 0], [px(b), 0], [px(b), py(c)], [px(a), py(c)]], { c: i % 2 ? 'blue' : 'green', w: 1, fill: 0.4, o }); }); if (m > 0) g.line(range(61, (i) => { const x = (PI * i) / 60; return [px(x), py(x)]; }), { c: 'blue', w: 3 }); }
        if (!m) g.plot(f, 0, PI, { c: 'blue', w: 3, upto: Math.max(at(0), 0.01) });
      }, true);
      hud(g); const L = 20 + (360 * 0.15) / (PI + 0.3), R = 380 - (360 * 0.15) / (PI + 0.3); g.tex(m > 0.5 ? '-1' : '0', [L, 220], { size: 14, c: 'soft' }); g.tex(m > 0.5 ? '1' : '\\pi', [R, 220], { size: 14, c: 'soft' }); g.tex(m > 0.5 ? 'u' : 'x', [200, 220], { size: 15, c: 'soft' });
      const cap = end ? `area ${n3(W)}` : m > 0 ? 'under 1 - u²: 4/3' : odd > 0 ? 'each strip has the area sin³x dx' : at(3) > 0 ? 'pink above the line = red gaps below it' : at(2) > 0 ? 'half of the box each' : at(1) > 0 ? 'box: 1 × π' : 'sin²x'; g.text(cap, [200, 252], { size: 15, bold: true, c: end ? 'green' : 'ink' }); g.text(n % 2 ? 'odd: a fraction' : `even: ${n3(W / PI)} of π`, [200, 277], { size: 14, c: n % 2 ? 'green' : 'yellow', o: end });
    },
  },
  '25.2': {
    title: 'A horn you can fill but not paint',
    beats: [
      { say: 'The curve $\\frac1x$ from 1 on. The area under it grows like $\\ln t$: slowly, but past every bound.', move: 4 },
      { say: 'Spin it about the axis. You get a horn that never ends. A slice at $x$ is a disc with the radius $\\frac1x$.', move: 4 },
      { say: 'The disc has the area $\\frac{\\pi}{x^2}$. That falls fast enough: the volume up to $t$ is $\\pi\\left(1 - \\frac1t\\right)$, and never passes $\\pi$.', move: 4 },
      { say: 'The skin is another matter. A band at $x$ is $2\\pi \\cdot \\frac1x$ round, so all bands together have at least $2\\pi\\ln t$: no bound.', move: 4 },
      { say: 'Fill the horn with paint: $\\pi$ is enough. Yet no paint covers its skin evenly, for far out the horn is thinner than any coat.' },
      { say: 'Change the power. For which powers does the horn have a finite volume although the area under the curve has no end?' },
    ],
    controls: [slider('p', 'power', 0.3, 1.6, 0.05, 0.8, n2), slider('t', 'wall', 1.5, 10, 0.5, 10, n1)],
    draw(g, at, v) {
      const end = at(5), p = end ? mix(1, v.p, end) : 1, f = (x) => x ** -p, t = end ? mix(10, v.t, end) : at(1) > 0 ? 10 : mix(1, 10, at(0)), spin = Math.max(at(1), end), band = at(3) * (1 - at(4)) * (1 - end), disc = at(2) * (1 - at(3)) * (1 - end), fill = end ? 0.35 : at(4) > 0 ? 0.55 * at(4) : 0;
      g.panel([14, 12, 372, 158], [0.4, 10.6, -1.15, 1.15], () => {
        const E = (x, o, c, w = 1.5) => { const r = f(x); g.line(range(41, (i) => { const a = (2 * PI * i) / 40; return [x + 0.22 * r * Math.cos(a), r * Math.sin(a)]; }), { c, w, o }); };
        g.line([[0.4, 0], [10.6, 0]], { c: 'soft', w: 1.5 }); g.area(f, 1, t, { c: 'blue', fill: 0.4, o: 1 - spin }); if (spin > 0) { const q = range(81, (i) => 1 + ((t - 1) * i) / 80); g.poly([...q.map((x) => [x, f(x)]), ...q.reverse().map((x) => [x, -f(x) * spin])], { c: 'blue', w: 0, fill: 0.22 + fill }); g.plot((x) => -f(x) * spin, 1, 10.6, { c: 'ink', w: 2.5 }); range(9, (i) => 1 + i).forEach((x) => { if (x <= t) E(x, 0.5 * spin, 'soft', 1.2); }); E(1, spin, 'ink', 2.5); }
        g.plot(f, 1, 10.6, { c: 'ink', w: 3 }); g.line([[t, -f(t) * spin], [t, f(t)]], { c: 'yellow', w: 2.5 }); const x = 1 + 3.2 * (disc > 0 ? at(2) : at(3)); if (disc > 0) { const r = f(x); g.poly(range(40, (i) => { const a = (2 * PI * i) / 40; return [x + 0.22 * r * Math.cos(a), r * Math.sin(a)]; }), { c: 'yellow', w: 2, fill: 0.7, o: disc }); } if (band > 0) g.poly([[x, f(x)], [x + 0.5, f(x + 0.5)], [x + 0.5, -f(x + 0.5)], [x, -f(x)]], { c: 'pink', w: 2.5, fill: 0.55, o: band });
      }, true);
      hud(g); const T = [t, 1000, 1e6], A = (x) => (Math.abs(p - 1) < 1e-9 ? Math.log(x) : (x ** (1 - p) - 1) / (1 - p)), V = (x) => (Math.abs(2 * p - 1) < 1e-9 ? PI * Math.log(x) : (PI * (x ** (1 - 2 * p) - 1)) / (1 - 2 * p)), show = (x) => (x > 9999 ? 'over 9999' : n2(x)), col = [176, 270, 384], rows = [['area', A, 'blue', at(0)], ['volume', V, 'green', Math.max(at(2), end)], ['skin, at least', (x) => 2 * PI * A(x), 'pink', Math.max(at(3), end)]];
      g.text('wall at', [20, 192], { align: 'left', size: 13, c: 'soft', o: at(0) }); [n1(t), '1000', '1 000 000'].forEach((s, i) => g.text(s, [col[i], 192], { align: 'right', size: 13, c: 'soft', o: at(0) }));
      rows.forEach(([name, F, c, o], k) => { g.text(name, [20, 218 + 26 * k], { align: 'left', size: 14, bold: true, c, o }); T.forEach((x, i) => g.text(show(F(x)), [col[i], 218 + 26 * k], { align: 'right', size: 14, c, o })); });
    },
  },
  '27.2': {
    title: 'Strips where they are needed',
    beats: [
      { say: 'A curve that is calm nearly everywhere, with one sharp peak. We want its area without wasting work.' },
      { say: 'Many equal strips would be wasted on the calm parts. Few of them would miss the peak.', move: 4 },
      { say: 'So begin with four pieces, and test each: work it out as one piece, then as two halves. If the two values agree, it is done.' },
      { say: 'Where they differ, cut the piece in two and test the halves. The difference tells the error, though no one knows the true area.', move: 4 },
      { say: 'Again and again, but only where the test fails. The cuts crowd together round the peak.', move: 7 },
      { say: 'Tighten the tolerance, or move the peak. How do the pieces follow it, and how many equal ones would do the same?' },
    ],
    controls: [slider('c', 'peak', 0.6, 5.4, 0.1, 4, n1), slider('e', 'tolerance', 1, 6, 1, 4, (e) => `10⁻${'⁰¹²³⁴⁵⁶'[Math.round(e)]}`)],
    draw(g, at, v) {
      const end = at(5), f = peak(end ? v.c : 2.6), tol = 10 ** -(end ? v.e : 4), R = split(f, tol), last = R.length - 1, k = end ? last : at(3) > 0 ? Math.min(last, Math.round(1 + at(4) * (last - 1))) : 0, P = R[k], equal = at(1) * (1 - Math.max(at(2), end)), even = 16;
      g.panel([14, 12, 372, 176], [0, 6, 0, 1.95], () => {
        if (equal > 0) range(even, (i) => i).forEach((i) => g.rect((6 * i) / even, 0, 6 / even, f((6 * (i + 0.5)) / even), { c: 'soft', w: 1.5, fill: 0.2, o: clamp(equal * (even + 1) - i) }));
        const o = Math.max(at(2), end); P.forEach(([a, b, done]) => { const ok = done || k === last, c = ok ? 'green' : at(3) > 0 ? 'red' : 'blue', y = (x) => { const m = (a + b) / 2, s = (x - m) / (b - a); return f(m) + (f(b) - f(a)) * s + 2 * (f(a) + f(b) - 2 * f(m)) * s * s; }; g.area(y, a, b, { c, fill: 0.35, o }); g.line([[a, 0], [a, f(a)]], { c, w: 1.5, o }); });
        g.plot(f, 0, 6, { c: 'ink', w: 3, n: 400, upto: Math.max(0.02, at(0)) }); g.line([[0, 0], [6, 0]], { c: 'soft', w: 1.5 });
      }, true);
      hud(g); P.forEach(([a, , done]) => g.line([[14 + 62 * a, 196], [14 + 62 * a, 206]], { c: done || k === last ? 'green' : 'red', w: 1.5, o: Math.max(at(2), end) }));
      const o = Math.max(at(2), end); g.text(`${P.length} pieces`, [20, 228], { align: 'left', size: 15, bold: true, o }); g.text(`${P.filter((q) => q[2]).length} done`, [130, 228], { align: 'left', size: 14, c: 'green', o: o * (1 - end) }); g.text('16 equal strips', [20, 228], { align: 'left', size: 14, c: 'soft', o: equal });
      if (end || at(4) > 0.9) { const s = P.reduce((a, [x, y]) => a + simp(f, x, y), 0), thin = Math.min(...P.map(([x, y]) => y - x)); g.text(`area ${s.toFixed(5)}`, [384, 228], { align: 'right', size: 14, o: 1 }); g.text(`equal pieces as thin as the thinnest: ${Math.round(6 / thin)}`, [20, 256], { align: 'left', size: 13.5, c: 'soft' }); }
      g.text(at(3) > 0 && !end && k < last ? 'red: the two values still differ' : 'green: one piece and two halves agree', [20, 282], { align: 'left', size: 12.5, c: at(3) > 0 && !end && k < last ? 'red' : 'green', o: Math.max(at(3), end) });
    },
  },
};
