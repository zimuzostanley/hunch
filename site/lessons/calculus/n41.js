// Chapter 41, third pass: infinitely many terms in two halves, and a part of the sequence that settles.
import { clamp, mix, slider, range, n0, n2, hud } from './lib.js';

const term = (w, n) => 0.5 + 0.47 * Math.sin(w * n) * (0.55 + 0.45 * Math.cos(0.77 * n + w)), ROWS = 5;
/** Halve [0, 1] again and again, keeping the half that holds more of the first 4000 terms, with one ever later term from each. */
const cut = (w) => { const all = range(4000, (i) => term(w, i + 1)), rows = [{ a: 0, b: 1, in: all.map((x, i) => [x, i + 1]) }]; let last = 0; for (let k = 0; k <= ROWS; k++) { const R = rows[k], m = (R.a + R.b) / 2, L = R.in.filter((t) => t[0] < m), Q = R.in.filter((t) => t[0] >= m); R.left = L.length; R.right = Q.length; const keep = L.length >= Q.length; if (k < ROWS) rows.push(keep ? { a: R.a, b: m, in: L } : { a: m, b: R.b, in: Q }); } for (const R of [...rows].slice(1)) { R.pick = R.in.find((t) => t[1] > last) ?? R.in.at(-1); last = R.pick[1]; } return rows; };
const memo = new Map(), rowsOf = (w) => { if (!memo.has(w)) { if (memo.size > 60) memo.clear(); memo.set(w, cut(w)); } return memo.get(w); };

export default {
  '41.3': {
    title: 'A sequence that cannot help settling somewhere',
    beats: [
      { say: 'A sequence jumps about in an interval for ever. Each mark is one term. Does any part of it settle down?' },
      { say: 'Cut the interval in the middle. Infinitely many terms, only two halves: at least one half gets infinitely many. Keep that one.', move: 3 },
      { say: 'Do it again, and again. Each interval is half as long, and there are still infinitely many terms in it.', move: 5 },
      { say: 'The intervals lie one inside the other and shrink to a single number $c$. That it exists is what completeness says.' },
      { say: 'Now take one term from each interval, and each time a later one. This part of the sequence has no choice: it tends to $c$.', move: 4 },
      { say: 'Choose another sequence. The place $c$ moves, but there always is one. Where would this fail for a sequence that may run away?' },
    ],
    controls: [slider('w', 'pace of the sequence', 0.3, 3, 0.1, 1.7, (x) => (Math.round(x * 10) / 10).toFixed(1)), slider('k', 'halvings', 1, 5, 1, 5, n0)],
    draw(g, at, v) {
      const end = at(5), w = end > 0 ? Math.round(v.w * 10) / 10 : 1.1, rows = rowsOf(w), shown = end > 0 ? 1 + (Math.round(v.k) - 1) * end : at(2) > 0 ? 1 + 4 * at(2) : at(1), Y = (k) => 34 + 42 * k, L = 30, W = 300, c = (rows[ROWS].a + rows[ROWS].b) / 2; hud(g);
      rows.forEach((R, k) => { const o = k ? clamp(shown - k + 1) : 1; if (o <= 0) return; const P = rows[k - 1], from = P ? [L + (W * (R.a - P.a)) / (P.b - P.a), L + (W * (R.b - P.a)) / (P.b - P.a)] : [L, L + W], a = mix(from[0], L, o), b = mix(from[1], L + W, o), y = k ? mix(Y(k - 1), Y(k), o) : Y(0), at_ = (x) => a + ((b - a) * (x - R.a)) / (R.b - R.a);
        if (k) { g.line([[from[0], Y(k - 1) + 1], [a, y]], { c: 'soft', w: 1, dash: true, o: 0.6 }); g.line([[from[1], Y(k - 1) + 1], [b, y]], { c: 'soft', w: 1, dash: true, o: 0.6 }); g.line([from[0], from[1]].map((x) => [x, Y(k - 1)]), { c: 'green', w: 6, o: 0.7 * o }); }
        g.line([[a, y], [b, y]], { c: 'ink', w: 2, o }); const n = Math.min(90, R.in.length), seen = k ? n : Math.ceil(n * at(0)); for (const [x] of R.in.slice(0, seen)) g.line([[at_(x), y - 8], [at_(x), y - 1]], { c: 'blue', w: 1.3, o: 0.75 * o }); g.line([[(a + b) / 2, y - 11], [(a + b) / 2, y + 5]], { c: 'soft', w: 2, o: k ? o : Math.max(at(1), 0.01) });
        const pin = Math.max(at(3), end); if (c > R.a && c < R.b) g.dot([at_(c), y + 6], { r: 3.5, c: 'yellow', o: pin * o }); if (R.pick) { const q = clamp(at(4) * ROWS - k + 1); g.dot([at_(R.pick[0]), y - 4], { r: 6, c: 'pink', o: Math.max(q, end) * o }); g.text(`term ${R.pick[1]}`, [394, y - 2], { align: 'right', size: 12, c: 'pink', o: Math.max(q, end) * o }); } });
      const k = Math.round(shown); g.text(`length ${k ? `1/${2 ** k}` : '1'}`, [30, 280], { align: 'left', size: 14, bold: true, o: at(1) }); g.tex(`c \\approx ${n2(c)}`, [330, 280], { align: 'right', size: 15, c: 'yellow', o: Math.max(at(3), end) }); g.text('marks: the first 90 terms in each', [190, 280], { size: 11.5, c: 'soft', o: at(0) * (1 - at(1)) });
    },
  },
};
