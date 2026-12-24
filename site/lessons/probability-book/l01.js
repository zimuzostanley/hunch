// Chapter 1: the complement and the bet that lost; chance from a deterministic rule.
import { PIX, clamp, during, fix, memo, mix, pool, tour } from './tools.js';

/** 2000 games of up to 40 tries: how many tries of the first n succeed when each has chance 1 in k. */
const games = memo((n, k) => { const u = pool(1654, 80000), out = new Uint8Array(2000); for (let t = 0; t < 2000; t++) { let c = 0; for (let j = 0; j < n; j++) if (u[t * 40 + j] * k < 1) c++; out[t] = c; } return out; });
const digits = (x, n) => { const out = []; for (let i = 0; i < n; i++) { x *= 2; const d = Math.floor(x); out.push(d); x -= d; } return out; };
/** Where x is after s doublings; between whole steps it glides. */
const after = (x, s) => { const k = Math.floor(s), f = (j) => { const y = x * 2 ** j; return y - Math.floor(y); }; return mix(f(k), f(k + 1), s - k); };

export default {
  '1.1': {
    title: 'Why the second bet lost',
    beats: [
      { say: 'A gambler bets on at least one six in 4 rolls of a die. Here are 240 such games, the won ones in blue: a little over half.' },
      { say: 'Counting the ways to win is awkward. There is one way to lose: every roll misses. Each roll keeps $\\frac56$ of the games that still have no six.' },
      { say: 'After 4 rolls, $\\left(\\frac56\\right)^4 = 0.482$ of the games have nothing. So he wins with chance $1 - 0.482 = 0.518$.' },
      { say: 'A double six is six times rarer, so he allows six times the rolls. Four tries at 1 in 6, or 24 tries at 1 in 36: the same ratio, $\\frac23$. The same bet?' },
      { say: 'No. Each roll now keeps $\\frac{35}{36}$, and after 24 of them $0.509$ of the games are left with nothing. He wins with chance $0.491$.', move: 4 },
      { say: 'Both bets average $\\frac23$ of a success per game. But a game wins once, however many successes it has, and the pink games had spares.' },
      { say: 'Set the chance and the number of tries. How many rolls make the double six a winning bet?' },
    ],
    controls: [{ id: 'n', label: 'tries', min: 1, max: 40, step: 1, value: 24 }, { id: 'k', label: 'chance 1 in', min: 2, max: 40, step: 1, value: 36 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(6), nR = end > 0 ? tour(end, v.n, Math.min(40, v.n + 8)) : mix(4, 24, at(4)), kR = end > 0 ? v.k : mix(6, 36, at(4)), n = Math.round(nR), k = Math.round(kR), p = 1 / kR, sim = games(n, k);
      let won = 0, spare = 0; for (const c of sim) { if (c) won++; if (c > 1) spare++; }
      g.text(`${n} ${n === 1 ? 'try' : 'tries'}, each with chance 1 in ${k}`, [16, 16], { align: 'left', size: 14, o: at(0) });
      for (let t = 0; t < 240; t++) { const c = sim[t], show = during(at(0), (t / 240) * 0.6, (t / 240) * 0.6 + 0.4); g.dot([22 + (t % 24) * 10, 38 + Math.floor(t / 24) * 10], { r: 3.6, c: c > 1 && at(5) > 0.5 ? 'pink' : c ? 'blue' : 'soft', o: show * (c ? 1 : 0.45) }); }
      const row = (label, value, y, c, o) => { g.text(label, [338, y], { align: 'right', size: 12, c, o }); g.text(value, [344, y], { align: 'left', size: 14, bold: true, c, o }); };
      row('2000 games', fix(won / 2000, 3), 46, 'blue', at(0)); row('exact', fix(1 - (1 - p) ** nR, 3), 68, 'yellow', at(2)); row('ratio', fix(nR / kR, 3), 90, 'soft', at(3)); row('2 or more', fix(spare / 2000, 3), 112, 'pink', at(5));
      const base = 262, H = 108, gap = 340 / (nR + 1);
      g.line([[32, base - H / 2], [390, base - H / 2]], { c: 'yellow', w: 1, dash: true, o: at(1) * 0.8 }); g.text('1/2', [18, base - H / 2], { size: 12, c: 'yellow', o: at(1) });
      for (let j = 0; j <= Math.floor(nR + 1e-9); j++) { const left = (1 - p) ** j, a = (j / (nR + 1)) * 0.7; g.rect(40 + j * gap, base - H * left, gap * 0.8, H * left, { c: 'red', w: 0, fill: 0.8, o: during(at(1), a, a + 0.3) }); }
      g.text(fix((1 - p) ** nR, 3), [40 + Math.floor(nR + 1e-9) * gap + gap * 0.4, Math.abs((1 - p) ** nR + 10 / H - 0.5) < 0.09 ? base - H / 2 - 10 : base - H * (1 - p) ** nR - 10], { size: 12, c: 'red', o: at(2) });
      g.text('games still without a success, try by try', [210, 282], { size: 12, c: 'soft', o: at(1) });
    },
  },
  '1.2': {
    title: 'A fixed rule that behaves like a coin',
    beats: [
      { say: 'Take a number between 0 and 1. Double it and drop the whole part. Do that again and again. Nothing in this rule is random.' },
      { say: 'Write H each time the point lands in the right half and T in the left. The letters come out looking like coin flips.', move: 4 },
      { say: 'Write the starting number in binary. The right half is exactly the numbers whose first digit is 1, so the first letter is the first digit.' },
      { say: 'Doubling moves every digit one place left, and dropping the whole part throws the first one away. The rule just reads the digits out in turn.', move: 4 },
      { say: 'A second start, pink, lies 0.0007 away: too close to tell apart on the line. Its first eight digits are the same. Red marks where they differ.' },
      { say: 'Slide on. From step 8 the letters part company. The gap between the points doubled at every step, from 0.0007 to most of the line.', move: 5 },
      { say: 'The outcome was fixed all along, by digits nobody measured. Move the start and the steps: how long do the two points agree?' },
    ],
    controls: [{ id: 'x', label: 'start', min: 0.001, max: 0.998, step: 0.001, value: 0.303 }, { id: 'n', label: 'steps', min: 0, max: 14, step: 1, value: 11 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(6), x0 = end > 0 ? v.x + 0.0001 : 0.3027, x1 = x0 + 0.0007, s = end > 0 ? tour(end, v.n, Math.max(0, v.n - 4)) : 4 * at(3) + 7 * at(5), nP = at(3) > 0 || end > 0 ? s : 7 * at(1) * (1 - at(2));
      const d0 = digits(x0, 34), d1 = digits(x1, 34), split = d0.findIndex((d, i) => d !== d1[i]), p0 = after(x0, nP), p1 = after(x1, nP), X = (t) => 30 + 340 * t, bin = at(2) > 0.5;
      g.rect(30, 48, 170, 16, { c: 'soft', w: 1, fill: 0.2, o: at(0) }); g.rect(200, 48, 170, 16, { c: at(2) > 0 ? 'yellow' : 'soft', w: 1, fill: 0.2 + 0.25 * at(2), o: at(0) });
      g.text('T', [115, 32], { size: 14, c: 'soft', o: at(1) }); g.text('H', [285, 32], { size: 14, c: 'soft', o: at(1) }); [['0', 0], ['1/2', 0.5], ['1', 1]].forEach(([t, x]) => g.text(t, [X(x), 78], { size: 12, c: 'soft', o: at(0) }));
      g.arrow([X(x0), 40], [X(2 * x0), 40], { c: 'blue', w: 2, upto: at(0), o: at(0) * (1 - at(1)) });
      g.dot([X(p0), 56], { c: 'blue', r: 6, o: at(0) }); g.dot([X(p1), 56], { c: 'pink', r: 3.5, o: at(4) });
      g.text(`step ${Math.floor(nP + 1e-9)}`, [384, 16], { align: 'right', size: 13, o: at(1) }); g.text(`x = ${fix(after(x0, Math.floor(nP + 1e-9)), 4)}`, [16, 16], { align: 'left', size: 13, c: 'blue', o: at(0) });
      const cells = (d, y, c, o) => d.forEach((b, i) => { const at0 = i - s, see = Math.max(clamp(7 * at(1) - i + 1), at(2)) * clamp(at0 + 1) * clamp(16.5 - at0); if (see <= 0 || o <= 0) return; g.rect(30 + at0 * 21, y, 19, 22, { c: d0[i] !== d1[i] && at(4) > 0.5 ? 'red' : c, w: 1.5, fill: 0.15, o: o * see }); g.text(bin ? String(b) : b ? 'H' : 'T', [39.5 + at0 * 21, y + 11], { size: 13, c, o: o * see }); });
      cells(d0, 100, 'blue', at(1)); cells(d1, 134, 'pink', at(4));
      g.rect(28 + (nP - s) * 21, 97, 23, at(4) > 0.5 ? 62 : 28, { c: 'yellow', fill: 0, w: 2, o: at(1) });
      g.text(bin ? 'the start, in binary' : 'the letters so far', [30, 172 + 0 * s], { align: 'left', size: 12, c: 'soft', o: at(1) });
      const gapNow = Math.abs(p1 - p0); g.text(`gap ${fix(gapNow, 4)}`, [30, 212], { align: 'left', size: 13, c: 'pink', o: at(5) }); g.rect(120, 206, 250 * gapNow, 12, { c: 'pink', w: 0, fill: 0.85, o: at(5) }); g.rect(120, 206, 250, 12, { c: 'soft', w: 1, fill: 0, o: at(5) * 0.6 });
      g.text(`the two starts first differ at digit ${split + 1}`, [30, 250], { align: 'left', size: 13, o: at(4) });
      g.text(d0[Math.floor(nP + 1e-9)] === d1[Math.floor(nP + 1e-9)] ? 'same letter at this step' : 'different letters at this step', [30, 274], { align: 'left', size: 13, c: 'yellow', o: at(5) });
    },
  },
};
