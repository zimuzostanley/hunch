// Chapter 29, third pass: bars under and over a curve, and totals that swing in a shrinking bracket.
import { clamp, mix, slider, range, n0, n1, n2, hud } from './lib.js';

export default {
  '29.3': {
    title: 'A curve that decides about a sum',
    beats: [
      { say: 'The terms $\\frac{1}{n^2}$ as bars, each of width 1. So the sum of the series is the total area of the bars.' },
      { say: 'Draw the curve $\\frac{1}{x^2}$. It touches each bar at its top right corner, because there $x = n$.' },
      { say: 'The curve falls. So from the second bar on, every bar lies under it, and all of them together have less area than the curve.' },
      { say: 'The area under the curve from 1 on is never more than 1, however far you go. So the totals never pass $1 + 1 = 2$.' },
      { say: 'The totals rise and have a ceiling. So they settle: the series converges. No sum had to be found.' },
      { say: 'Now push every bar one place to the right. The curve runs below their tops: here the bars have more area than the curve.' },
      { say: 'So bars and curve share one fate. Change the power. From where on does the area grow without end?' },
    ],
    controls: [slider('p', 'power', 0.6, 3, 0.1, 1, n1), slider('n', 'bars', 3, 200, 1, 100, n0)],
    draw(g, at, v) {
      const end = at(6), p = mix(2, v.p, end), f = (x) => x ** -p, go = at(5) * (1 - end), N = end > 0.5 ? Math.round(v.n) : Math.round(mix(10, 200, at(4))), many = 10, sum = range(N, (i) => f(i + 1)).reduce((a, b) => a + b, 0), area = Math.abs(p - 1) < 1e-9 ? Math.log(N) : (1 - N ** (1 - p)) / (p - 1);
      g.panel([14, 14, 372, 214], [-0.05, 10.6, -0.02, 1.12], () => {
        range(many, (i) => i + 1).forEach((n, i) => { const o = clamp(at(0) * many * 1.3 - i * 1.2), c = n === 1 && at(2) > 0 && !go ? 'pink' : 'blue'; g.rect(n - 1 + go, 0, 1, f(n) * o, { c, w: 1.5, fill: 0.35 }); });
        const w = Math.max(at(3), 0) * (1 - go) + go; if (at(2) > 0) g.area(f, 1, mix(1.001, 10.6, at(2)), { c: 'yellow', fill: 0.2 + 0.08 * w }); g.plot(f, 0.8, mix(0.81, 10.6, at(1)), { c: 'yellow', w: 3, o: at(1) }); g.line([[0, 0], [10.6, 0]], { c: 'soft', w: 1.5 });
        if (at(1) > 0) range(many, (i) => i + 1).forEach((n) => g.dot([n, f(n)], { r: 4, c: 'yellow', o: at(1) }));
      }, true);
      hud(g); range(5, (i) => 2 * i + 2).forEach((n) => g.text(String(n), [14 + (372 * (n + 0.05)) / 10.65, 241], { size: 12, c: 'soft' }));
      const s = Math.max(at(3), end); g.text(`${N} bars: ${n2(sum)}`, [20, 270], { align: 'left', size: 14, bold: true, c: 'blue', o: s }); g.text(`curve from 1 to ${N}: ${n2(area)}`, [382, 270], { align: 'right', size: 14, bold: true, c: 'yellow', o: s }); g.text(p > 1.0001 ? `area for ever: ${n2(1 / (p - 1))}` : 'area for ever: no bound', [382, 290], { align: 'right', size: 12.5, c: p > 1.0001 ? 'green' : 'red', o: end });
    },
  },
  '29.4': {
    title: 'Totals caught in a closing bracket',
    beats: [
      { say: 'Add $1$, take away $\\frac12$, add $\\frac13$, take away $\\frac14$. Each move goes back over the last one, but not all the way.', move: 5 },
      { say: 'So the totals after an even number of terms, in green, only rise. Those after an odd number, in red, only fall.' },
      { say: 'Every green total is below every red one. So green has a ceiling and red has a floor, and by completeness both settle.' },
      { say: 'Between neighbours lies one single term. The terms tend to 0, so there is no room left: both settle at the same number.' },
      { say: 'And the sum always lies between the last two totals. Stop anywhere, and the error is less than the first term left out.' },
      { say: 'Let the sizes fall to a floor above 0. The green and the red totals still settle. Why is there no sum any more?' },
    ],
    controls: [slider('c', 'sizes fall to', 0, 0.4, 0.02, 0.2, n2), slider('n', 'terms', 3, 30, 1, 14, n0)],
    draw(g, at, v) {
      const end = at(5), c = v.c * end, b = (n) => (1 - c) / n + c, n = end > 0.5 ? Math.round(v.n) : at(4) > 0 ? 7 : 20, S = []; let s = 0; for (let i = 1; i <= 30; i++) S.push((s += (i % 2 ? 1 : -1) * b(i))); const shown = end > 0 ? n : at(4) > 0 ? mix(20, 7, at(4)) : mix(0, 20, at(0)), X = (i) => i;
      const lo = Math.min(S[n - 1], S[n - 2]), hi = Math.max(S[n - 1], S[n - 2]), tail = Math.LN2, W = end > 0 ? 31 : 21;
      g.panel([44, 14, 340, 230], [0, W, -0.05, 1.1], () => {
        g.line([[0, 0], [W, 0]], { c: 'soft', w: 1.5 }); const h = Math.max(at(4), end); if (h > 0) g.rect(n - 1, lo, W - n + 1, hi - lo, { c: 'yellow', w: 1.5, fill: 0.22 * h });
        const sep = Math.max(at(1), end); for (const k of [0, 1]) g.line(range(30, (i) => i + 1).filter((i) => i % 2 === k && i <= shown).map((i) => [X(i), S[i - 1]]), { c: k ? 'red' : 'green', w: 3, o: sep, upto: end > 0 ? 1 : at(1) });
        range(30, (i) => i + 1).forEach((i) => { const o = clamp(shown - i + 1); if (o <= 0) return; const p = i > 1 ? S[i - 2] : 0; g.line([[X(i - 1), p], [X(i), mix(p, S[i - 1], o)]], { c: 'ink', w: 1.8, o: 1 - 0.65 * sep }); if (o > 0.95) g.dot([X(i), S[i - 1]], { r: 4.5, c: i % 2 ? 'red' : 'green' }); });
        g.line([[0, tail], [W, tail]], { c: 'yellow', w: 2, dash: true, o: at(3) * (1 - end) }); if (at(2) > 0 && !end) { const m = Math.floor(shown); g.arrow([19.6, S[18] + 0.17], [19.6, S[18] + 0.03], { c: 'red', w: 2.5, o: at(2) * (1 - at(4)) }); g.arrow([19.6, S[19] - 0.17], [19.6, S[19] - 0.03], { c: 'green', w: 2.5, o: at(2) * (1 - at(4)) }); void m; }
      }, true);
      hud(g); g.text('1', [34, 14 + (230 * 0.1) / 1.15], { size: 13, c: 'soft' }); g.text('0', [34, 14 + (230 * 1.1) / 1.15], { size: 13, c: 'soft' }); const k = Math.max(1, Math.round(shown));
      g.text(`total after ${k}: ${n2(S[k - 1])}`, [44, 274], { align: 'left', size: 14, bold: true, o: Math.max(at(0), 0.01) }); g.text(end > 0 ? `next term: ${n2(b(k + 1))}` : at(4) > 0 ? `next term: ${n2(b(8))}` : 'they settle at 0.69', [384, 274], { align: 'right', size: 14, bold: true, c: 'yellow', o: Math.max(at(3), end) });
    },
  },
};
