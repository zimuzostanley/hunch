// Chapter 19: a whole family of true bounds and its lowest point, then two bounds racing on a scale of powers of ten.
import { PIX, C, clamp, fix, range, tour } from './tools.js';

const logTail = (n, h) => { let m = -Infinity; const lc = (k) => { let s = 0; for (let i = 1; i <= k; i++) s += Math.log((n - i + 1) / i); return s; }; let l = lc(h), t = 0; m = l; for (let k = h; k <= n; k++) { t += Math.exp(l - m); l += Math.log((n - k) / (k + 1) || 1e-300); } return (m + Math.log(t) - n * Math.LN2) / Math.LN10; };
const TAILS = range(1, 40).map((k) => logTail(10 * k, 6 * k));

export default {
  '19.1': {
    title: 'The best of endlessly many bounds',
    beats: [
      { say: 'Toss a fair coin 20 times. How likely are 15 heads or more? Bars show the chances, and the red ones are what we want.' },
      { say: 'Markov needs a curve that is never negative and at least 1 over the red bars. Take $e^{t(x - 15)}$.' },
      { say: 'Multiply each bar by the curve and add: that total must be at least the red bars. It is one true bound.' },
      { say: 'Every $t > 0$ gives a true bound. If $t$ is small, the curve stays high over the likely bars and the bound is poor.', move: 2.6 },
      { say: 'If $t$ is large, the far bars are blown up. In between lies the lowest point, and you may take it: that is Chernoff’s bound.', move: 2.6 },
      { say: 'Slide $t$ to the bottom of the valley. How far is the best bound from the truth, 0.0207?' },
    ],
    controls: [{ id: 't', label: '$t$', min: 0.05, max: 2, step: 0.05, value: 0.4 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), t = end > 0 ? tour(end, v.t, 1.1) : at(3) > 0 ? (at(4) > 0 ? 0.1 + 1.7 * at(4) - 0.7 * clamp((at(4) - 0.7) / 0.3) : 0.6 - 0.5 * at(3)) : 0.6, X = (x) => 22 + x * 10.5, base = 200, H = 560, p = (k) => C(20, k) / 2 ** 20, W = (k) => Math.exp(t * (k - 15)), B = (s) => Math.exp(-15 * s) * ((1 + Math.exp(s)) / 2) ** 20;
      range(0, 20).forEach((k) => { const o = clamp(at(0) * 26 - k); g.rect(X(k) - 4.2, base - p(k) * H, 8.4, p(k) * H, { c: k >= 15 ? 'red' : 'blue', w: 0, fill: k >= 15 ? 0.95 : 0.45, o }); const h = Math.min(170, p(k) * W(k) * H); g.rect(X(k) - 4.2, base - h, 8.4, h, { c: 'yellow', w: 1.3, fill: 0.35, o: at(2) }); if (k % 5 === 0) g.text(String(k), [X(k), base + 14], { size: 11.5, c: 'soft', o }); });
      g.line([[14, base], [240, base]], { c: 'soft', w: 1.2 }); g.text('heads', [127, base + 30], { size: 12, c: 'soft' });
      const pts = range(0, 100).map((i) => i / 5).filter((x) => W(x) < 1.62).map((x) => [X(x), base - W(x) * 100]); g.line(pts, { c: 'yellow', w: 2.2, o: at(1), upto: at(1) }); g.line([[14, base - 100], [240, base - 100]], { c: 'soft', w: 1, dash: true, o: at(1) }); g.text('1', [250, base - 100], { size: 11.5, c: 'soft', o: at(1) });
      g.text(`weighted total ${fix(B(t), 3)}`, [127, 262], { size: 14, bold: true, c: 'yellow', o: at(2) }); g.text('red bars 0.0207', [127, 284], { size: 12.5, c: 'red', o: at(2) });
      const o = Math.max(at(3), at(4), end), Tx = (s) => 276 + s * 54, By = (b) => 200 - Math.min(1.1, b) * 130; g.line([[276, 200], [388, 200]], { c: 'soft', w: 1.2, o }); g.line([[276, 200], [276, 56]], { c: 'soft', w: 1.2, o }); g.line(range(1, 80).map((i) => i / 40).filter((s) => B(s) <= 1.1).map((s) => [Tx(s), By(B(s))]), { c: 'yellow', w: 2, o }); g.line([[276, By(0.0207)], [388, By(0.0207)]], { c: 'red', w: 1.4, dash: true, o }); if (B(t) <= 1.1) g.dot([Tx(t), By(B(t))], { c: 'yellow', r: 5.5, o }); g.text('bound', [300, 44], { size: 12, c: 'yellow', o }); g.text(`t = ${fix(t, 2)}`, [334, 220], { size: 13, c: 'ink', o });
    },
  },
  '19.2': {
    title: 'Crawling bounds and collapsing bounds',
    beats: [
      { say: 'How likely is a fair coin to give 60% heads or more? Each line down this scale is ten times rarer.' },
      { say: 'The true chance falls along nearly a straight line. On this scale, straight means exponential.' },
      { say: 'Chebyshev’s bound falls like $\\frac{1}{n}$. On this scale it soon lies almost flat.' },
      { say: 'The exponential bound $e^{-2n(0.1)^2}$ is a straight line too. It is not exact, but it falls the right way.' },
      { say: 'Add up the bounds for all $n$. The $\\frac1n$ total grows for ever, the exponential total stops. That finite total is what the strong law needs.' },
      { say: 'Slide $n$. When does each one fall below 1 in 100? One of them would need 2500 tosses.' },
    ],
    controls: [{ id: 'n', label: 'tosses', min: 10, max: 400, step: 10, value: 100 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), X = (n) => 44 + n * 0.82, Y = (l) => 44 + -l * 38, cheb = (n) => Math.log10(Math.min(1, 25 / n)), ho = (n) => (-0.02 * n) / Math.LN10, ns = range(1, 40).map((k) => 10 * k);
      [0, -1, -2, -3, -4].forEach((k) => { g.line([[44, Y(k * 1)], [380, Y(k)]], { c: 'soft', w: 0.6, o: 0.5 * at(0) }); g.text(['1', '1/10', '1/100', '1/1000', '1/10000'][-k], [22, Y(k)], { size: 11, c: 'soft', o: at(0) }); }); [100, 200, 300, 400].forEach((n) => g.text(String(n), [X(n), 212], { size: 11.5, c: 'soft', o: at(0) })); g.text('tosses', [212, 228], { size: 12, c: 'soft', o: at(0) });
      const on = (f, c, o, name, p) => { const L = ns.map((n) => [n, f(n)]).filter(([, l]) => l >= -4.05).map(([n, l]) => [X(n), Y(l)]); g.line(L, { c, w: 2.4, o: Math.min(1, o * 3), upto: o }); g.text(name, p, { size: 12.5, c, o }); };
      on((n) => TAILS[n / 10 - 1], 'red', at(1), 'truth', [98, 178]); on(cheb, 'blue', at(2), 'Chebyshev', [340, 74]); on(ho, 'yellow', at(3), 'exponential', [322, 122]);
      const n = Math.round(end > 0 ? tour(end, v.n, 350) : 10 + 390 * at(4)), k = Math.max(1, Math.round(n / 10)), o = Math.max(at(4), end); g.line([[X(n), 40], [X(n), 200]], { c: 'ink', w: 1.2, dash: true, o });
      const sc = (l) => (l > -2 ? fix(10 ** l, 3) : `1 in ${Math.round(10 ** -l).toLocaleString('en-GB')}`); if (end > 0) { [['truth', TAILS[k - 1], 'red', 70], ['Chebyshev', cheb(10 * k), 'blue', 200], ['exponential', ho(10 * k), 'yellow', 330]].forEach(([a, l, c, x]) => { g.text(a, [x, 252], { size: 12, c, o: end }); g.text(sc(l), [x, 272], { size: 13, bold: true, c, o: end }); }); } else { const s = (f) => range(1, n).reduce((t, i) => t + 10 ** f(i), 0); g.text(`totals up to n = ${n}`, [200, 252], { size: 12, c: 'soft', o: at(4) }); g.text(`Chebyshev ${fix(s(cheb), 1)}`, [110, 274], { size: 13, bold: true, c: 'blue', o: at(4) }); g.text(`exponential ${fix(s(ho), 1)}`, [290, 274], { size: 13, bold: true, c: 'yellow', o: at(4) }); }
    },
  },
};
