// Chapter 27: visits counted equally but time shared out by length of stay; then one area read two ways.
import { PIX, clamp, fix, memo, range, seeded, tour } from './tools.js';

/** Stays of a machine: works, then breaks. Lengths have mean 1; they are stretched by the mean stays when drawn. */
const stays = (() => { const r = seeded(33); return range(0, 199).map(() => -Math.log(1 - r())); })();
const share = (a, b, n) => { let w = 0, t = 0; for (let i = 0; i < n; i++) { const d = stays[i] * (i % 2 ? b : a); t += d; if (i % 2 === 0) w += d; } return w / t; };
const come = [0.6, 1.7, 2.4, 3.1, 5.2, 7.6, 8.1, 8.9, 11.6, 12.3, 14.4, 15.8], needs = [1.6, 1.3, 2, 1.1, 1.7, 1.4, 2.4, 1.2, 1.9, 1.5, 1.6, 1.3];
/** Arrival and leaving times when each service takes load times what it needs. */
const visits = memo((load) => { let free = 0; return come.map((t, i) => { free = Math.max(t, free) + needs[i] * load * 1.2; return [t, free]; }); });

export default {
  '27.1': {
    title: 'Equal visits, unequal time',
    beats: [
      { say: 'A machine works, breaks, is repaired, works again. Each stay has a random length: 6 hours on average working, 2 broken.' },
      { say: 'Count the visits. The two states take turns, so each gets half of them, give or take one.' },
      { say: 'Now lay the same stays end to end by colour. Working takes most of the time, because its stays are longer.' },
      { say: 'The share settles at $\\frac{6}{6 + 2} = 75\\%$. Weight each visit by its mean stay.', move: 2.2 },
      { say: 'In rates: it leaves “working” at $\\frac{1}{6}$ an hour and “broken” at $\\frac{1}{2}$. In the long run $0.75 \\times \\frac{1}{6} = 0.25 \\times \\frac{1}{2}$: as many breakdowns as repairs.' },
      { say: 'Change the mean repair time. How short must it be for 95% working time?' },
    ],
    controls: [{ id: 'b', label: 'mean repair, hours', min: 0.2, max: 6, step: 0.1, value: 1, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), b = end > 0 ? tour(end, v.b, 5) : 2, a = 6, px = 7.1, X0 = 24; let t = 0; const seg = []; for (let i = 0; i < 30 && t < 49.6; i++) { const d = Math.min(stays[i] * (i % 2 ? b : a), 49.6 - t); seg.push([t, d, i % 2]); t += d; }
      const show = at(0) * 49.6; seg.forEach(([s, d, k]) => { if (s < show) g.rect(X0 + s * px, 46, Math.min(d, show - s) * px, 26, { c: k ? 'red' : 'blue', w: 0, fill: 0.85 }); });
      g.text('working', [54, 28], { size: 13, bold: true, c: 'blue' }); g.text('broken', [122, 28], { size: 13, bold: true, c: 'red' }); g.text('about 50 hours', [330, 28], { size: 12, c: 'soft' });
      const c = at(1); [0, 1].forEach((k) => { const L = seg.filter((x) => x[2] === k); L.forEach((x, i) => { if (i < c * L.length) g.dot([110 + i * 16, 100 + k * 20], { c: k ? 'red' : 'blue', r: 5, o: c }); }); }); g.text('visits', [48, 110], { size: 13, c: 'ink', o: c });
      const s = at(2); if (s > 0) { const done = [0, 0]; const w = seg.reduce((x, y) => x + (y[2] ? 0 : y[1]), 0); seg.forEach(([p, d, k]) => { const to = (k ? w : 0) + done[k], from = p; done[k] += d; g.rect(X0 + (from + (to - from) * s) * px, 146, d * px, 22, { c: k ? 'red' : 'blue', w: 0, fill: 0.85, o: s }); }); g.text(`the same hours, sorted by colour: ${fix((100 * w) / 49.6, 0)}% working`, [200, 184], { size: 12.5, c: 'ink', o: s }); }
      const l = Math.max(at(3), end), Y = (y) => 278 - y * 62, X = (n) => 60 + n * 1.5; if (l > 0) { g.line([[60, 278], [360, 278]], { c: 'soft', w: 1.2, o: l }); const goal = a / (a + b); g.line([[60, Y(goal)], [360, Y(goal)]], { c: 'yellow', w: 1.6, dash: true, o: l }); g.line(range(1, 200).map((n) => [X(n), Y(share(a, b, n))]), { c: 'blue', w: 2.4, upto: end > 0 ? 1 : l }); g.text('0%', [40, 278], { size: 11.5, c: 'soft', o: l }); g.text('100%', [36, 216], { size: 11.5, c: 'soft', o: l }); g.text(`${fix(100 * goal, 0)}%`, [380, Y(goal)], { size: 13, bold: true, c: 'yellow', o: l }); g.text('share of time working, over 200 stays', [212, 292], { size: 12, c: 'ink', o: l }); }
      const e = at(4) * (end > 0 ? 0 : 1); if (e > 0) { const u = (at(4) * 2.8) % 1; g.arrow([150, 262], [150 + 120 * u, 262], { c: 'red', w: 2.5, o: e }); g.arrow([270, 250], [270 - 120 * u, 250], { c: 'green', w: 2.5, o: e }); g.text('breakdowns', [104, 262], { size: 12, c: 'red', o: e }); g.text('repairs', [302, 250], { size: 12, c: 'green', o: e }); }
    },
  },
  '27.2': {
    title: 'One area, read two ways',
    beats: [
      { say: 'Each bar is one customer, from coming in to leaving. Customers are served one at a time, so some must wait.' },
      { say: 'Read upwards. At this moment the line crosses the bars of everyone inside.' },
      { say: 'Let it sweep across. The number crossed draws the curve below, and its average is $L$.', move: 2.2 },
      { say: 'Now read across. The bars together have a total length: arrivals times the mean stay $W$.' },
      { say: 'Both ways count the same customer-hours. Divide by the time: $L = \\lambda W$, whatever the arrivals and stays are like.' },
      { say: 'Make each service longer. $\\lambda$ stays the same. Watch $L$ and $W$ grow together.' },
    ],
    controls: [{ id: 's', label: 'service time', min: 0.4, max: 1, step: 0.05, value: 0.7, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), V = visits(end > 0 ? Math.round(tour(end, v.s, 0.45) * 20) / 20 : 0.8), span = 24, X = (t) => 28 + t * 14.6, n = V.length, h = Math.min(11, 150 / n), y = (i) => 176 - (i + 1) * h, count = (t) => V.filter(([a, b]) => a <= t && t < b).length;
      const area = V.reduce((s, x) => s + x[1] - x[0], 0), glow = Math.max(at(3) * (1 - at(4)), 0);
      V.forEach(([a, b], i) => { const o = clamp(at(0) * n - i); if (o > 0) g.rect(X(a), y(i), Math.min(X(b), 390) - X(a), h - 2.5, { c: glow > i / n ? 'yellow' : 'blue', w: 0, fill: 0.85, o }); });
      g.line([[28, 178], [388, 178]], { c: 'soft', w: 1.2 });
      const t = at(2) > 0 ? at(2) * span : 6.5 * at(1), s = at(1) * (at(3) > 0 ? 1 - at(3) : 1); if (s > 0) { g.line([[X(t), 14], [X(t), 178]], { c: 'red', w: 2, o: s }); V.forEach(([a, b], i) => { if (a <= t && t < b) g.dot([X(t), y(i) + h / 2 - 1], { c: 'red', r: 4, o: s }); }); g.text(`${count(t)} inside`, [Math.min(X(t) + 36, 356), 196], { size: 13, bold: true, c: 'red', o: s }); }
      const Y = (k) => 262 - k * 7.5; if (at(2) > 0) { const lim = end > 0 ? span : t, P = [[X(0), Y(0)]]; const ev = [...V.flat()].sort((a, b) => a - b).filter((x) => x < lim); let k = 0; ev.forEach((x) => { P.push([X(x), Y(k)]); k = count(x + 1e-9); P.push([X(x), Y(k)]); }); P.push([X(lim), Y(k)]); g.poly([...P, [X(lim), Y(0)]], { c: 'red', fill: 0.3, w: 0 }); g.line(P, { c: 'red', w: 2 }); g.line([[28, 262], [388, 262]], { c: 'soft', w: 1.2 }); }
      const f = Math.max(at(4), end), w = Math.max(at(3), end); g.text(`area ${fix(area, 1)} = ${n} arrivals × mean stay ${fix(area / n, 2)}`, [208, 278], { size: 12.5, c: 'ink', o: w * (1 - f) }); g.text(`L = ${fix(area / span, 2)}    λ = ${n}/${span} = ${fix(n / span, 2)}    W = ${fix(area / n, 2)}`, [208, 278], { size: 13, bold: true, c: 'green', o: f });
    },
  },
};
