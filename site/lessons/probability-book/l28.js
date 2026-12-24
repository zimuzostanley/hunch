// Chapter 28: a fair multiplying game whose mean stays at 1 while almost everyone sinks; then urns that settle at random places.
import { PIX, clamp, fix, memo, range, seeded, tour } from './tools.js';

const FLIPS = 200, UP = Math.log10(1.2), DOWN = Math.log10(0.8);
/** Paths of log10 M for a rival who claims 60% heads against a fair coin: the first 40 are kept, and the peaks of all 2000. A few are played at each frame, so that no single one is slow. */
const coin = seeded(9), kept = [], peaks = new Float64Array(2000); let played = 0;
const play = (upto) => { for (; played < Math.min(upto, 2000); played++) { const t = played; const p = t < 40 ? [0] : null; let m = 0, top = 0; for (let i = 0; i < FLIPS; i++) { m += coin() < 0.5 ? UP : DOWN; if (m > top) top = m; if (p) p.push(m); } if (p) kept.push(p); peaks[t] = top; } };
/** The random numbers behind the urns, filled in the same way. */
const DRAWS = new Float64Array(600000), draw = seeded(41); let filled = 0;
const fill = (upto) => { for (const k = Math.min(upto, DRAWS.length); filled < k; filled++) DRAWS[filled] = draw(); };
/** 2000 urns: the paths of the first six, and where all of them end. */
const urns = memo((a, runs) => { fill(runs * 300); const u = DRAWS, out = [], ends = new Float64Array(runs); for (let t = 0; t < runs; t++) { let red = a; const p = t < 6 ? [0.5] : null; for (let i = 0; i < 300; i++) { if (u[t * 300 + i] * (2 * a + i) < red) red++; if (p) p.push(red / (2 * a + i + 1)); } if (p) out.push(p); ends[t] = red / (2 * a + 300); } out.ends = ends; return out; });

export default {
  '28.1': {
    title: 'A fair game that sinks to nothing',
    beats: [
      { say: 'A coin is fair, but a rival says heads comes 60% of the time. Bet £1 on his word at fair odds: heads multiplies it by 1.2, tails by 0.8.' },
      { say: 'It is a fair game: $\\frac12 \\times 1.2 + \\frac12 \\times 0.8 = 1$. The expected fortune is £1 after any number of flips.' },
      { say: 'Yet here are 40 players. One head and one tail multiply by $1.2 \\times 0.8 = 0.96$, so nearly everybody sinks.', move: 2.2 },
      { say: 'How many can ever touch £20? If all stopped there, the average would still be £1. So at most 1 player in 20.' },
      { say: 'So £20 is strong evidence for the rival. You may look after every flip, and a fair coin still fools you at most 5% of the time.' },
      { say: 'Move the bar. How close does the share who ever reach it come to the limit?' },
    ],
    controls: [{ id: 'b', label: 'bar, in pounds', min: 2, max: 50, step: 1, value: 10 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), bar = end > 0 ? Math.round(tour(end, v.b, 4)) : 20, X = (i) => 50 + i * 1.62, Y = (l) => 92 - l * 36, P = kept; play(played ? played + 80 : 40);
      [[2, '£100'], [0, '£1'], [-2, '1p'], [-4, '0.01p']].forEach(([l, s]) => { g.line([[50, Y(l)], [374, Y(l)]], { c: 'soft', w: l ? 0.8 : 1.6 }); g.text(s, [26, Y(l)], { size: 11.5, c: 'soft' }); });
      g.text('fortune', [80, 268], { size: 12, c: 'soft' }); g.text('200 flips', [340, 268], { size: 12, c: 'soft' });
      const B = Math.log10(bar), show = Math.max(at(2), end), hot = Math.max(at(3), end); if (show > 0) P.slice(1, 40).forEach((p) => { const k = p.findIndex((x) => x >= B), up = hot > 0 && k >= 0; const to = Math.floor(show * FLIPS), pts = []; for (let i = 0; i <= to; i += up ? 1 : 2) pts.push([X(i), Y(Math.max(p[i], -4.8))]); g.line(pts, { c: up ? 'yellow' : 'blue', w: up ? 1.9 : 1, o: up ? 1 : 0.42 }); });
      g.line(P[0].map((l, i) => [X(i), Y(l)]), { c: 'pink', w: 2.6, upto: at(0) });
      g.line([[50, Y(0)], [374, Y(0)]], { c: 'green', w: 3, upto: at(1) }); g.text('expected fortune: £1', [306, Y(0) - 11], { size: 12.5, bold: true, c: 'green', o: at(1) * (1 - at(2)) * (end > 0 ? 0 : 1) });
      if (hot > 0) { g.line([[50, Y(B)], [374, Y(B)]], { c: 'red', w: 2.4, upto: end > 0 ? 1 : at(3) }); g.text(`£${bar}`, [360, Y(B) - 10], { size: 12.5, bold: true, c: 'red', o: hot }); }
      const t = Math.max(at(4), end); if (t > 0) { play(2000); const all = peaks, n = all.filter((x) => x >= B).length / all.length; g.text(`limit 1 in ${bar}: ${fix(100 / bar, 1)}%    2,000 players: ${fix(100 * n, 1)}% reached it`, [206, 288], { size: 12.5, bold: true, c: 'ink', o: t }); }
    },
  },
  '28.2': {
    title: 'Every urn settles, each at its own place',
    beats: [
      { say: 'An urn holds one red ball and one blue. Draw one, put it back, and add another of the same colour. Repeat.' },
      { say: 'Follow the fraction of red. It jumps about at first. Then each new ball matters less, and it settles.', move: 2 },
      { say: 'Start again, five more times. Every run settles, and each at a different place.', move: 2.2 },
      { say: 'Here red is likelier, but a red ball moves the fraction less than a blue one would. On average it stays where it is: a martingale. Nothing pulls it back to one half.' },
      { say: 'Where do 2,000 runs end? Everywhere from 0 to 1, equally often.', move: 1.8 },
      { say: 'Start with more balls of each colour. What happens to the spread of the end points?' },
    ],
    controls: [{ id: 'a', label: 'balls of each colour', min: 1, max: 20, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true); fill(filled + 15000);
      const end = at(5), a = end > 0 ? Math.round(tour(end, v.a, 15)) : 1, R = urns(a, at(4) > 0 || end > 0 ? 2000 : 6), X = (i) => 40 + 232 * Math.sqrt(i / 300), Y = (f) => 244 - 210 * f;
      const ball = clamp(at(0) - at(1)); if (ball > 0) { const p = R[3], n = Math.floor(at(0) * 22); let red = 1; const c = ['red', 'blue']; for (let i = 0; i < n; i++) { const now = Math.round(p[i + 1] * (2 + i + 1)); c.push(now > red ? 'red' : 'blue'); red = now; } c.forEach((k, i) => g.dot([140 + (i % 6) * 26, 210 - Math.floor(i / 6) * 28], { c: k, r: 10, o: ball })); g.line([[122, 60], [122, 226], [288, 226], [288, 60]], { c: 'soft', w: 2, o: ball }); }
      const f = Math.max(at(1), end); if (f > 0) { [0, 0.5, 1].forEach((y) => { g.line([[40, Y(y)], [272, Y(y)]], { c: 'soft', w: y === 0.5 ? 1.4 : 0.8, dash: y === 0.5, o: f }); g.text(String(y), [22, Y(y)], { size: 11.5, c: 'soft', o: f }); }); [0, 30, 100, 300].forEach((n) => g.text(String(n), [X(n), 260], { size: 11.5, c: 'soft', o: f })); g.text('draws', [156, 278], { size: 12, c: 'soft', o: f }); g.text('fraction of red', [92, 20], { size: 12.5, bold: true, c: 'ink', o: f });
        const run = (p, c, u, w) => g.line(p.map((y, i) => [X(i), Y(y)]), { c, w, upto: u }); run(R[3], 'red', end > 0 ? 1 : at(1), 2.4); if (at(2) > 0) [0, 1, 2, 4, 5].forEach((k, i) => run(R[k], ['blue', 'green', 'yellow', 'pink', 'blue'][i], end > 0 ? 1 : at(2), 1.7)); }
      const m = at(3) * (1 - at(4)) * (end > 0 ? 0 : 1); if (m > 0) { const i = 9 + Math.round(at(3) * 40), y = R[4][i], tot = 2 + i, big = 40; g.dot([X(i), Y(y)], { c: 'pink', r: 6, o: m }); g.arrow([X(i), Y(y)], [X(i) + 26, Y(y + (big * (1 - y)) / tot / 4)], { c: 'red', w: 2.2, o: m }); g.arrow([X(i), Y(y)], [X(i) + 26, Y(y - (big * y) / tot / 4)], { c: 'blue', w: 2.2, o: m }); }
      const h = Math.max(at(4), end); if (h > 0) { const c = Array(20).fill(0); R.ends.forEach((x) => { c[Math.min(19, Math.floor(x * 20))]++; }); c.forEach((n, i) => g.rect(284, Y((i + 1) / 20) + 1, Math.min(104, (n / 100) * 30 * h), 8.5, { c: 'green', w: 0, fill: 0.85 })); g.text('2,000 ends', [334, 20], { size: 12.5, bold: true, c: 'green', o: h }); }
    },
  },
};
