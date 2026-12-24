// Chapter 20: runs that are outside the band now against runs that will ever leave it again; then an edge outgrowing luck.
import { PIX, clamp, fix, memo, range, seeded, tour } from './tools.js';

const RUNS = 40, STEPS = 90, N = 4000, times = range(0, STEPS).map((i) => Math.round(10 * (N / 10) ** (i / STEPS)));
const paths = memo((seed) => range(0, RUNS - 1).map((j) => { const r = seeded(seed + 97 * j); let s = 0, n = 0; return times.map((t) => { while (n < t) { s += r() < 0.5 ? 1 : 0; n++; } return s / n - 0.5; }); }));
const walks = memo((seed) => range(0, 23).map((j) => { const r = seeded(seed + 31 * j); let s = 0; return range(0, 100).map((i) => { if (i) { const a = r(), b = r(); s += Math.sqrt(-2 * Math.log(a + 1e-12)) * Math.cos(2 * Math.PI * b); } return s; }); }));

export default {
  '20.1': {
    title: 'Close each time, or trapped for good',
    beats: [
      { say: 'Forty people each toss a fair coin 4000 times and plot their share of heads. Across, each step multiplies the tosses.' },
      { say: 'Draw a band of 0.04 either side of a half. Stop the clock: how many runs are outside at this moment?' },
      { say: 'Let it run. The red count dwindles. That is the weak law: at any one late moment, almost nobody is outside.', move: 3.4 },
      { say: 'Wind back and ask more. Of the runs inside now, some will leave again before 4000 tosses. They turn yellow. Being inside today is no promise.' },
      { say: 'The strong law says that the yellow and red together die out too. In the end every run is trapped in the band for good.', move: 3.4 },
      { say: 'Make the band narrower. Do the runs still get trapped, and how much later?' },
    ],
    controls: [{ id: 'e', label: 'band', min: 0.01, max: 0.08, step: 0.005, value: 0.02, format: (x) => fix(x, 3) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), e = end > 0 ? tour(end, v.e, 0.055) : 0.04, P = paths(5), X = (i) => 42 + (i / STEPS) * 344, Y = (y) => 128 - Math.max(-0.19, Math.min(0.19, y)) * 540, now = Math.round(STEPS * (end > 0 ? 0.55 : at(4) > 0 ? 0.35 + 0.65 * at(4) : at(3) > 0 ? 1 - 0.65 * at(3) : 0.15 + 0.85 * at(2))), upTo = Math.round(STEPS * clamp(at(0) * 1.1));
      const out = (p) => Math.abs(p[now]) > e, later = (p) => p.slice(now).some((y) => Math.abs(y) > e), split = Math.max(at(3), end) > 0;
      g.rect(X(0), Y(e), X(STEPS) - X(0), Y(-e) - Y(e), { c: 'blue', w: 0, fill: 0.16, o: at(1) }); g.line([[X(0), Y(0)], [X(STEPS), Y(0)]], { c: 'soft', w: 1 });
      const o1 = at(1); P.forEach((p) => { const c = o1 <= 0 ? 'green' : out(p) ? 'red' : split && later(p) ? 'yellow' : 'green'; g.line(p.slice(0, upTo + 1).map((y, i) => [X(i), Y(y)]), { c, w: c === 'green' ? 0.8 : 1.5, o: c === 'green' ? 0.45 : 0.95 }); });
      [0.4, 0.5, 0.6].forEach((y) => g.text(String(y), [22, Y(y - 0.5)], { size: 11.5, c: 'soft' })); [10, 100, 1000].forEach((n) => g.text(String(n), [X((STEPS * Math.log(n / 10)) / Math.log(N / 10)) + 4, 244], { size: 11.5, c: 'soft' })); g.text('tosses', [352, 244], { size: 12, c: 'soft' });
      g.line([[X(now), 22], [X(now), 234]], { c: 'ink', w: 1.4, dash: true, o: o1 }); const a = P.filter(out).length, b = P.filter((p) => !out(p) && later(p)).length; g.text(`outside now: ${a}`, [98, 274], { size: 13.5, bold: true, c: 'red', o: o1 }); g.text(`will leave again: ${b}`, [280, 274], { size: 13.5, bold: true, c: 'yellow', o: split ? 1 : 0 });
    },
  },
  '20.2': {
    title: 'When the edge outgrows luck',
    beats: [
      { say: 'A game costs you 5p on average each time you play, with a standard deviation of £1. Luck is twenty times bigger than the edge.' },
      { say: 'After $n$ plays, luck has a spread of $\\sqrt n$ pounds. That is a sideways parabola: it grows ever more slowly.' },
      { say: 'The expected loss is $0.05n$: a straight line down. At first it is lost inside the luck.' },
      { say: 'But a line always beats a root. At 400 plays the two are equal, at £20. By 1600 plays the edge is twice the luck.' },
      { say: 'Here are 24 players. Many are ahead early on. Hardly any are at the end, and nobody cheated.', move: 3.4 },
      { say: 'Change the edge. How many more plays does an edge half as big need before it shows?' },
    ],
    controls: [{ id: 'm', label: 'edge', min: 0, max: 0.08, step: 0.01, value: 0.05, format: (x) => `${Math.round(100 * x)}p` }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), m = end > 0 ? tour(end, v.m, 0.02) : 0.05, M = 2000, X = (n) => 40 + (n / M) * 340, Y = (y) => 84 - y * 0.57, ns = range(0, 80).map((i) => (i * M) / 80), k = Math.max(at(1), 0), d = Math.max(at(2), 0);
      [-200, -100, 0, 100].forEach((y) => { g.line([[40, Y(y)], [380, Y(y)]], { c: 'soft', w: y ? 0.5 : 1.4, o: y ? 0.35 : 1 }); g.text(`${y < 0 ? '−' : ''}£${Math.abs(y)}`, [20, Y(y)], { size: 11, c: 'soft' }); }); [500, 1000, 1500].forEach((n) => g.text(String(n), [X(n), 14], { size: 11.5, c: 'soft' })); g.text('plays', [360, 14], { size: 12, c: 'soft' });
      const mid = (n) => -m * n * clamp(d), up = ns.map((n) => [X(n), Y(mid(n) + Math.sqrt(n))]), lo = ns.map((n) => [X(n), Y(mid(n) - Math.sqrt(n))]); g.poly([...up, ...lo.slice().reverse()], { c: 'blue', w: 0, fill: 0.25, o: k }); g.line(up, { c: 'blue', w: 1.6, o: k, upto: k }); g.line(lo, { c: 'blue', w: 1.6, o: k, upto: k }); g.line(ns.map((n) => [X(n), Y(mid(n))]), { c: 'red', w: 2.4, o: d });
      const W = walks(11), w = Math.max(at(4), end), last = Math.round(100 * (end > 0 ? 1 : at(4))); if (w > 0) W.forEach((p) => g.line(p.slice(0, last + 1).map((s, i) => [X((i * M) / 100), Y(-m * ((i * M) / 100) + s * Math.sqrt(M / 100))]), { c: 'green', w: 0.9, o: 0.6 }));
      if (at(0) > 0 && at(1) < 1) { g.text('edge 5p', [110, 150], { size: 15, bold: true, c: 'red', o: at(0) * (1 - at(1)) }); g.text('luck £1', [270, 150], { size: 24, bold: true, c: 'blue', o: at(0) * (1 - at(1)) }); }
      const n0 = m > 0 ? 1 / m / m : Infinity, o = Math.max(at(3), end); if (n0 <= M) { g.line([[X(n0), 26], [X(n0), 246]], { c: 'ink', w: 1.3, dash: true, o }); } g.text(n0 <= M ? `edge = luck at ${Math.round(n0)} plays` : m > 0 ? `edge = luck only at ${Math.round(n0)} plays` : 'no edge: luck is all there is', [130, 274], { size: 13, bold: true, c: 'ink', o });
      if (w > 0) g.text(`${W.filter((p) => -m * ((last * M) / 100) + p[last] * Math.sqrt(M / 100) > 0).length} of 24 ahead`, [310, 274], { size: 13, bold: true, c: 'green', o: w });
    },
  },
};
