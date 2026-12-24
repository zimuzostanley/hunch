// Chapter 17: the parts do not fix the total. How two dice are tied together decides how their sum spreads.
import { PIX, clamp, fix, mix, range, tour } from './tools.js';

/** Joint chances of two fair dice: k > 0 mixes in "always equal", k < 0 mixes in "always opposite". */
const joint = (k) => (x, y) => (1 - Math.abs(k)) / 36 + (k > 0 ? (x === y ? k / 6 : 0) : x + y === 7 ? -k / 6 : 0);

export default {
  '17.1': {
    title: 'Same parts, different totals',
    beats: [
      { say: 'Two fair dice. Every pair of faces is one square, and with separate rolls all 36 weigh the same.' },
      { say: 'Pairs with the same total lie on one slanting line. Add up each line: that is all a convolution does. Seven has the longest line.' },
      { say: 'Now glue the dice so that they always agree. Each die alone is still fair, but only even totals are left, spread wide.' },
      { say: 'Glue them the other way, always adding to 7. Each die is still fair, and the total no longer varies at all.' },
      { say: 'The mean total is 7 every time. The spread is not fixed by the parts: 3.42 when glued alike, 2.42 when separate, 0 when opposed.' },
      { say: 'Slide the tie between the dice. For which one do the variances simply add?' },
    ],
    controls: [{ id: 'k', label: 'tie', min: -1, max: 1, step: 0.1, value: 0.5 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), k = end > 0 ? tour(end, v.k, v.k > 0 ? -0.6 : 0.8) : at(3) > 0 ? mix(1, -1, at(3)) : at(2), J = joint(k), c = 26, X = (x) => 26 + (x - 1) * c, Y = (y) => 196 - (y - 1) * c;
      const T = range(2, 12).map((s) => range(1, 6).reduce((t, x) => t + (s - x >= 1 && s - x <= 6 ? J(x, s - x) : 0), 0)), vr = T.reduce((t, p, i) => t + p * (i + 2 - 7) ** 2, 0), sweep = at(1) > 0 && at(1) < 1 ? 2 + Math.floor(at(1) * 11) : 0;
      range(1, 6).forEach((x) => { g.text(String(x), [X(x) + 11, 216], { size: 12, c: 'blue' }); g.text(String(x), [14, Y(x) - 1 + 1], { size: 12, c: 'yellow' }); range(1, 6).forEach((y) => { const p = J(x, y), on = sweep === x + y, o = clamp(at(0) * 14 - x - y + 1); g.rect(X(x), Y(y) - 11, c - 3, c - 3, { c: on ? 'red' : 'soft', w: on ? 2.2 : 0.8, fill: 0, o }); g.rect(X(x), Y(y) - 11, c - 3, c - 3, { c: on ? 'red' : 'green', w: 0, fill: clamp(0.08 + p * 5.4), o }); }); });
      g.text('first die', [X(3) + 24, 234], { size: 12, c: 'blue' }); g.text('second die', [20, 28], { size: 12, c: 'yellow', align: 'left' });
      const o = at(1), bx = (s) => 208 + (s - 2) * 16.6, base = 196, H = 300; g.line([[204, base], [392, base]], { c: 'soft', w: 1.2, o }); T.forEach((p, i) => { const s = i + 2, show = at(1) < 1 ? clamp(at(1) * 11 - i) : 1, h = Math.min(156, p * H * (p > 0.5 ? 1 : 1)); g.rect(bx(s), base - h * show, 13, h * show, { c: sweep === s ? 'red' : 'green', w: 0, fill: 0.75, o }); g.text(String(s), [bx(s) + 6.5, 210], { size: 11.5, c: 'soft', o }); }); g.text('total', [298, 228], { size: 12, c: 'soft', o });
      const m = Math.max(at(2), at(3), at(4), end); g.text('mean 7', [104, 256], { size: 13, bold: true, c: 'ink', o: m }); g.text(`standard deviation ${fix(Math.sqrt(vr), 2)}`, [298, 256], { size: 12.5, bold: true, c: 'red', o: m }); g.line([[298 - Math.sqrt(vr) * 16.6, 278], [298 + Math.sqrt(vr) * 16.6, 278]], { c: 'red', w: 4, o: m }); g.dot([298, 278], { c: 'ink', r: 4, o: m }); g.text(`variance ${fix(vr, 2)}, each die ${fix(35 / 12, 2)}`, [104, 276], { size: 12, c: 'ink', o: Math.max(at(4), end) });
    },
  },
};
