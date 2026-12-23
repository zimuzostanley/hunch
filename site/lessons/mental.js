// Lessons for mental maths.
import { during, mix } from './stage.js';

const n = (x, d = 0) => x.toLocaleString('en-GB', { maximumFractionDigits: d }), t = (x, d = 0) => n(x, d).replace(/,/g, '{,}');
// The last beat tries another value and comes back, to show what the slider does.
const tour = (x, to, p, step = 1) => (p <= 0 || p >= 1 ? x : Math.round((x + (to - x) * Math.sin(p * Math.PI)) / step) * step);
const pct = (x) => `${n(x, 1)}%`;

export default {
  1: {
    title: 'Fill up to the hundred',
    view: [0, 400, 0, 300],
    beats: [
      { say: '$270 + 81$ goes past a hundred on the way, and that’s what makes it awkward.' },
      { say: 'Here’s the 81 you have to add.' },
      { say: '270 is only 30 short of 300. So break 30 off the 81.' },
      { say: 'Spend the 30 first. You land exactly on 300.' },
      { say: 'The 51 left over goes straight on top, with nothing to carry.' },
      { say: 'Same total, easier numbers. Slide them and watch where the break falls.' },
    ],
    controls: [{ id: 'a', label: 'Start', min: 205, max: 295, step: 1, value: 270 }, { id: 'b', label: 'Add', min: 15, max: 98, step: 1, value: 81 }],
    draw(g, at, v) {
      const a = tour(v.a, 285, at(5)), b = tour(v.b, 45, at(5)), lo = a > 250 ? 250 : 200, X = (x) => 26 + ((x - lo) * 348) / (a > 250 ? 150 : 200), k = X(1) - X(0), y = 96, up = Math.min(300 - a, b), rest = b - up, one = at(3), two = at(4), split = at(2);
      g.line([[14, y], [386, y]], { c: 'soft', w: 2, upto: at(0) });
      for (let x = lo; x <= 400; x += 10) if (x <= lo + (a > 250 ? 150 : 200)) g.line([[X(x), y], [X(x), y - (x % 50 ? 5 : 10)]], { c: 'soft', w: 1.5, o: at(0) });
      for (let x = lo; x <= lo + (a > 250 ? 150 : 200); x += 50) g.text(String(x), [X(x), y - 24], { c: x === 300 ? 'ink' : 'soft', size: 14, o: at(0) });
      const home = 200 - (k * b) / 2, top = 206, h = 28, gap = 10 * split;
      const p1 = mix([home - gap / 2, top], [X(a), y + 6], one), p2 = mix([home + k * up + gap / 2, top], [X(300), y + 6], two);
      if (at(1) > 0) {
        if (!split) g.rect(home, top, k * b * at(1), h, { c: 'blue', w: 0, fill: 0.9, o: at(1) }); else g.rect(p1[0], p1[1], k * up * at(1), h, { c: split > 0 ? 'yellow' : 'blue', w: 0, fill: 0.9, o: at(1) }); if (rest && split) g.rect(p2[0], p2[1], k * rest * at(1), h, { c: 'blue', w: 0, fill: 0.9, o: at(1) });
        g.text(String(b), [200, top + h / 2], { c: 'back', size: 17, bold: true, o: at(1) * (1 - split * 2) });
        if (k * up > 18) g.text(String(up), [p1[0] + (k * up) / 2, p1[1] + h / 2], { c: 'back', size: 15, bold: true, o: during(split, 0.5, 1) });
        if (k * rest > 18) g.text(String(rest), [p2[0] + (k * rest) / 2, p2[1] + h / 2], { c: 'back', size: 15, bold: true, o: during(split, 0.5, 1) });
      }
      const spot = X(a) + k * (up * one + rest * two); g.dot([spot, y], { c: 'ink', r: 6, o: at(0) }); g.text(String(Math.round(a + up * one + rest * two)), [spot, y - 46], { c: 'ink', size: 18, o: at(0) });
      g.tex(`${a} + ${b}${at(5) > 0.5 ? ` = ${rest || a + b >= 300 ? 300 : a + b}${rest ? ` + ${rest} = ${a + b}` : ''}` : ''}`, [200, 268], { size: 22, o: at(0) });
    },
  },
  2: {
    title: 'The square hiding in 40 × 60',
    view: [-16, 84, -9, 66],
    beats: [
      { say: '$40 \\times 60$ is a rectangle, 60 wide and 40 high.' },
      { say: 'Both sides are 10 away from 50. Cut off the 10 that sticks out.' },
      { say: 'Turn the strip on its side and lay it along the top.' },
      { say: 'It’s now a 50 by 50 square, except for one missing corner, 10 by 10.' },
      { say: 'So $40 \\times 60 = 50^2 - 10^2$, which is $2{,}500 - 100$.' },
      { say: 'Slide the distance from 50. $47 \\times 53$ is just 9 less than 2,500.' },
    ],
    controls: [{ id: 'd', label: 'Away', min: 1, max: 20, step: 1, value: 10 }],
    draw(g, at, { d: d0 }) {
      const d = tour(d0, 3, at(5)), m = 50, lo = m - d, hi = m + d, cut = at(1), turn = at(2);
      g.rect(0, 0, m, lo, { c: 'blue', fill: 0.55, o: at(0) });
      const c = mix([m + d / 2 + 3 * cut * (1 - turn), lo / 2], [lo / 2, m - d / 2], turn), a = (turn * Math.PI) / 2;
      g.poly([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => { const p = (x * d) / 2, q = (y * lo) / 2; return [c[0] + p * Math.cos(a) - q * Math.sin(a), c[1] + p * Math.sin(a) + q * Math.cos(a)]; }), { c: cut > 0.02 ? 'yellow' : 'blue', fill: 0.55, o: at(0) });
      g.text(String(lo), [-6, lo / 2], { size: 16, o: at(0) * (1 - turn) }); g.text(String(hi), [hi / 2, -5], { size: 16, o: at(0) * (1 - cut) });
      g.text('50', [m / 2, -5], { size: 16, o: at(3) }); g.text('50', [-6, m / 2], { size: 16, o: at(3) });
      if (at(3) > 0) { g.line([[lo, m], [m, m], [m, lo]], { c: 'red', w: 2, dash: true, upto: at(3) }); g.text(d > 2 ? `${d} × ${d} missing` : 'missing', [m + 2, m - d / 2], { size: 14, c: 'red', align: 'left', o: at(3) }); }
      g.tex(`${lo} \\times ${hi} = ${m * m === 2500 ? '2{,}500' : ''} - ${d * d} = ${t(lo * hi)}`, [34, 60], { size: 19, o: at(4) });
    },
  },
  3: {
    title: 'Why the bottoms have to match',
    view: [0, 400, 0, 300],
    beats: [
      { say: 'Here’s a third of a bar.' },
      { say: 'And a quarter of the same bar. The pieces are different sizes, so you can’t just count them.' },
      { say: 'Cut both bars into twelfths. Twelve works because 3 and 4 both go into it.' },
      { say: 'Now the third is 4 pieces and the quarter is 3, all the same size.' },
      { say: 'Slide them together: 7 pieces out of 12.' },
      { say: 'Slide the two bottoms and watch how many pieces they both need.' },
    ],
    controls: [{ id: 'b', label: 'First', min: 2, max: 6, step: 1, value: 3 }, { id: 'd', label: 'Second', min: 2, max: 6, step: 1, value: 4 }],
    draw(g, at, v) {
      const b = tour(v.b, 6, at(5)), d = tour(v.d, 2, at(5)), hcf = (x, y) => (y ? hcf(y, x % y) : x), m = (b * d) / hcf(b, d), W = 270, x0 = 98, h = 42, cut = at(2), go = at(4), ys = [226, 156, 58];
      const bar = (y, k, o, c) => { g.rect(x0, y, W / k, h, { c, w: 0, fill: 0.85, o }); g.line([[x0, y], [x0 + W, y], [x0 + W, y + h], [x0, y + h], [x0, y]], { c: 'soft', w: 1.5, o }); for (let i = 1; i < k; i++) g.line([[x0 + (W * i) / k, y], [x0 + (W * i) / k, y + h]], { c: 'ink', w: 2, o }); for (let i = 1; i < m; i++) g.line([[x0 + (W * i) / m, y], [x0 + (W * i) / m, y + h * cut]], { c: 'soft', w: 1, o: o * cut }); };
      bar(ys[0], b, at(0), 'blue'); bar(ys[1], d, at(1), 'yellow');
      const name = (k, o1, y, o) => { g.tex(`\\frac{1}{${k}}`, [40, y], { size: 18, o }); g.tex(`= \\frac{${m / k}}{${m}}`, [72, y], { size: 18, o: o1 }); };
      name(b, at(3), ys[0] + h / 2, at(0)); name(d, at(3), ys[1] + h / 2, at(1));
      if (go > 0) {
        const n1 = m / b, n2 = m / d, w = W / m; g.rect(x0, mix(ys[0], ys[2], go), n1 * w, h, { c: 'blue', w: 0, fill: 0.85, o: go }); g.rect(mix(x0, x0 + n1 * w, go), mix(ys[1], ys[2], go), n2 * w, h, { c: 'yellow', w: 0, fill: 0.85, o: go });
        g.line([[x0, ys[2]], [x0 + W, ys[2]], [x0 + W, ys[2] + h], [x0, ys[2] + h], [x0, ys[2]]], { c: 'soft', w: 1.5, o: go }); for (let i = 1; i < m; i++) g.line([[x0 + i * w, ys[2]], [x0 + i * w, ys[2] + h]], { c: 'soft', w: 1, o: go });
        g.tex(`\\frac{${n1 + n2}}{${m}}`, [56, ys[2] + h / 2], { size: 20, o: during(go, 0.6, 1) }); g.text(`${n1} + ${n2} = ${n1 + n2} pieces`, [x0 + W / 2, 32], { size: 15, o: during(go, 0.6, 1) });
      }
    },
  },
  3.1: {
    title: 'A fraction of a fraction',
    view: [0, 400, 0, 300],
    beats: [
      { say: 'This square is 1. Cut it into 5 columns and keep 4. That’s four fifths.' },
      { say: 'Now you want two thirds of that. Cut across into 3 rows.' },
      { say: 'Keep 2 of the 3 rows. Where both shadings meet is two thirds of four fifths.' },
      { say: 'Count the small pieces. 2 rows of 4 is 8, out of 3 rows of 5, which is 15.' },
      { say: 'So multiply the tops, then multiply the bottoms. That’s all the rule is.' },
      { say: 'Slide the bottoms. Each fraction here is one piece short of whole.' },
    ],
    controls: [{ id: 'c', label: 'Columns', min: 2, max: 8, step: 1, value: 5 }, { id: 'r', label: 'Rows', min: 2, max: 8, step: 1, value: 3 }],
    draw(g, at, v) {
      const c = tour(v.c, 7, at(5)), r = tour(v.r, 6, at(5)), S = 204, x = 22, y = 48, cw = S / c, rh = S / r;
      g.rect(x, y, S, S, { c: 'soft', w: 1.5, fill: 0.06, o: at(0) }); g.rect(x, y, cw * (c - 1) * at(0), S, { c: 'blue', w: 0, fill: 0.4, o: at(0) });
      for (let i = 1; i < c; i++) g.line([[x + i * cw, y], [x + i * cw, y + S]], { c: 'ink', w: 1.2, o: at(0) * 0.8 }); for (let i = 1; i < r; i++) g.line([[x, y + i * rh], [x + S, y + i * rh]], { c: 'ink', w: 1.2, upto: at(1), o: at(1) * 0.8 });
      if (at(2) > 0) g.rect(x, y + rh, cw * (c - 1) * at(2), rh * (r - 1), { c: 'yellow', w: 2, fill: 0.55, o: at(2) });
      g.tex(`\\frac{${c - 1}}{${c}}`, [262, 226], { size: 22, c: 'blue', o: at(0) }); g.text('of the square', [284, 226], { size: 14, align: 'left', c: 'blue', o: at(0) });
      g.tex(`\\frac{${r - 1}}{${r}}`, [262, 166], { size: 22, c: 'yellow', o: at(1) }); g.text('of that', [284, 166], { size: 14, align: 'left', c: 'yellow', o: at(1) });
      g.text(`${(c - 1) * (r - 1)} of ${c * r} pieces`, [252, 112], { size: 15, align: 'left', o: at(3) });
      g.tex(`\\frac{${r - 1} \\times ${c - 1}}{${r} \\times ${c}} = \\frac{${(c - 1) * (r - 1)}}{${c * r}}`, [310, 66], { size: 19, o: at(4) });
    },
  },
  4: {
    title: 'Why up 20% and down 20% isn’t zero',
    view: [0, 400, 0, 300],
    beats: [
      { say: 'Start with 100.' },
      { say: 'Up 20%. That’s 20 more, because it’s 20% of 100.' },
      { say: 'Now down 20%. But this time it’s 20% of 120, which is 24.' },
      { say: 'You end at 96, below where you began.' },
      { say: 'Each change multiplies: $1.2 \\times 0.8 = 0.96$. Swap the order and you get the same.' },
      { say: 'Slide both. Find the fall that exactly cancels a 25% rise.' },
    ],
    controls: [{ id: 'u', label: 'Up', min: 5, max: 60, step: 5, value: 20, format: pct }, { id: 'd', label: 'Down', min: 5, max: 60, step: 5, value: 20, format: pct }],
    draw(g, at, { u: u0, d: d0 }) {
      const u = tour(u0, 50, at(5), 5), d = tour(d0, 35, at(5), 5), s = 1.15, y = 44, w = 74, A = 100, B = A * (1 + u / 100), C = B * (1 - d / 100), xs = [52, 163, 274], o1 = at(1), o2 = at(2);
      g.line([[28, y], [372, y]], { c: 'soft', w: 1.5 });
      g.rect(xs[0], y, w, A * s * at(0), { c: 'blue', w: 0, fill: 0.85, o: at(0) }); g.text('100', [xs[0] + w / 2, y - 16], { size: 16, o: at(0) });
      g.line([[28, y + A * s], [372, y + A * s]], { c: 'ink', w: 1.2, dash: true, o: 0.7 * o1 });
      if (o1 > 0) { g.rect(xs[1], y, w, A * s, { c: 'blue', w: 0, fill: 0.85, o: o1 }); g.rect(xs[1], y + A * s, w, (B - A) * s * during(o1, 0.3, 1), { c: 'green', w: 0, fill: 0.9, o: o1 }); g.text(n(B, 1), [xs[1] + w / 2, y - 16], { size: 16, o: o1 }); g.text(`+${n(B - A, 1)}`, [xs[1] + w / 2, y + B * s + 13], { size: 15, c: 'green', o: during(o1, 0.6, 1) }); }
      if (o2 > 0) { const gone = during(o2, 0.4, 1); g.rect(xs[2], y, w, C * s, { c: 'blue', w: 0, fill: 0.85, o: o2 }); g.rect(xs[2], y + C * s, w, (B - C) * s, { c: 'red', w: 1.5, fill: 0.5 * (1 - gone), o: o2 }); g.text(`−${n(B - C, 1)}`, [xs[2] + w / 2, y + B * s + 13], { size: 15, c: 'red', o: gone }); g.text(n(C, 1), [xs[2] + w / 2, y - 16], { size: 16, c: at(3) > 0.5 ? 'yellow' : 'ink', o: o2 }); }
      if (at(3) > 0) g.line([[xs[2], y + C * s], [xs[2] + w, y + C * s]], { c: 'yellow', w: 4, upto: at(3) });
      g.tex(`${n(1 + u / 100, 2)} \\times ${n(1 - d / 100, 2)} = ${n((1 + u / 100) * (1 - d / 100), 4)}`, [200, 280], { size: 20, o: at(4) });
    },
  },
  5: {
    title: 'The interest on the interest',
    view: [0, 400, 0, 300],
    beats: [
      { say: 'Let the area of this square be your money: £1,000.' },
      { say: 'A year at 20% makes it 20% wider. That strip is £200.' },
      { say: 'The second year makes everything 20% taller, so the top gains £200 over the original money.' },
      { say: 'And one small corner, over last year’s strip. That’s £40, the interest on the interest.' },
      { say: 'Simple interest misses the corner. Compound interest keeps it: $1{,}000 \\times 1.2^2 = 1{,}440$.' },
      { say: 'Slide the rate. The corner is tiny at 5% and huge at 60%.' },
    ],
    controls: [{ id: 'r', label: 'Rate', min: 2, max: 60, step: 1, value: 20, format: pct }],
    draw(g, at, { r: r0 }) {
      const r = tour(r0, 45, at(5)), L = 126, e = (L * r) / 100, x = 40, y = 26, a = at(1), b = at(2), c = at(3), each = r * 10, corner = (r * r) / 10;
      g.rect(x, y, L * at(0), L * at(0), { c: 'blue', fill: 0.6, o: at(0) }); g.text('£1,000', [x + L / 2, y + L / 2], { size: 17, o: at(0) });
      if (a > 0) g.rect(x + L, y, e * a, L, { c: 'green', fill: 0.6, o: a }); if (b > 0) g.rect(x, y + L, L, e * b, { c: 'green', fill: 0.6, o: b }); if (c > 0) g.rect(x + L, y + L, e * c, e * c, { c: 'yellow', fill: 0.85, o: c });
      const row = (i, s, v, col, o) => { g.text(s, [262, 176 - i * 27], { size: 14, c: col, align: 'left', o }); g.text(`£${v % 1 ? v.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : n(v)}`, [386, 176 - i * 27], { size: 15, c: col, align: 'right', o }); };
      row(0, 'Start', 1000, 'blue', at(0)); row(1, 'Year 1', each, 'green', a); row(2, 'Year 2', each, 'green', b); row(3, 'Corner', corner, 'yellow', c);
      g.line([[262, 78], [386, 78]], { c: 'soft', w: 1.5, upto: at(4), o: at(4) }); row(4.15, 'Total', 1000 + 2 * each + corner, 'ink', at(4));
      g.tex(`${n(1 + r / 100, 2)}^2 = ${n((1 + r / 100) ** 2, 4)}`, [200, 276], { size: 19, o: at(4) });
    },
  },
  5.1: {
    title: 'What growth does in half a year',
    view: [-0.22, 2.12, 0.72, 2.4], stretch: true,
    beats: [
      { say: 'Something grows 44% in a year. From 1 to 1.44.' },
      { say: 'Half of 44 is 22. So is it up 22% after half a year?' },
      { say: 'Test it. Two steps of 22% multiply to $1.22^2 = 1.49$. Too much.' },
      { say: 'The half-year step has to give 1.44 when it’s used twice. That’s $\\sqrt{1.44} = 1.2$, so 20%.' },
      { say: 'The same goes for any part of a year. After $t$ years it’s $1.44^t$, one smooth curve.' },
      { say: 'Slide the time. At one and a half years it’s $1.2^3$.' },
    ],
    controls: [{ id: 't', label: '$t$', min: 0, max: 2, step: 0.05, value: 1.5 }],
    draw(g, at, { t: T }) {
      const f = (x) => 1.44 ** x, wrong = at(1) * (1 - at(3)), curve = at(4), P = (x, y, c, o, r = 5) => g.dot([x, y], { c, r, o });
      g.line([[0, 0.9], [2.06, 0.9]], { c: 'soft', w: 1.5 }); for (const x of [0, 0.5, 1, 1.5, 2]) { g.line([[x, 0.9], [x, 0.88]], { c: 'soft', w: 1.5 }); g.text(String(x), [x, 0.9], { c: 'soft', size: 13, dy: 15 }); } g.text('years', [2.06, 0.9], { c: 'soft', size: 13, dy: -12, align: 'right' });
      P(0, 1, 'ink', at(0)); g.text('1', [0, 1], { size: 15, dx: -16, o: at(0) }); g.line([[0, 1], [1, 1.44]], { c: 'soft', w: 1.5, dash: true, upto: at(0), o: at(0) * (1 - curve) }); P(1, 1.44, 'ink', during(at(0), 0.5, 1)); g.text('1.44', [1, 1.44], { size: 15, dx: 22, dy: 14, o: during(at(0), 0.5, 1) * (1 - curve * 0.999) });
      if (wrong > 0) { P(0.5, 1.22, 'red', wrong); g.text('1.22', [0.5, 1.22], { c: 'red', size: 15, dy: -17, o: wrong }); }
      const two = at(2) * (1 - at(3)); if (two > 0) { g.line([[0.5, 1.22], [1, 1.4884]], { c: 'red', w: 3, upto: at(2), o: two }); P(1, 1.4884, 'red', during(two, 0.6, 1)); g.text('1.49', [1, 1.4884], { c: 'red', size: 15, dy: -17, o: during(two, 0.6, 1) }); }
      const ok = at(3), arc = (a, b, o) => { g.line([[a, f(a)], [a, f(b)]], { c: 'green', w: 3, upto: during(o, 0, 0.6), o }); g.line([[a, f(b)], [b, f(b)]], { c: 'green', w: 1.5, dash: true, upto: during(o, 0.4, 1), o }); };
      if (ok > 0 && curve < 1) { arc(0, 0.5, ok * (1 - curve)); arc(0.5, 1, during(ok, 0.4, 1) * (1 - curve)); g.text('× 1.2', [0.25, 1.2], { c: 'green', size: 14, dy: -11, o: ok * (1 - curve) }); g.text('× 1.2', [0.75, 1.44], { c: 'green', size: 14, dy: -11, o: ok * (1 - curve) }); }
      P(0.5, 1.2, 'green', ok); g.plot(f, 0, 2, { c: 'blue', upto: curve, o: curve }); if (curve > 0) for (const x of [0, 0.5, 1]) P(x, f(x), 'ink', curve);
      const e = at(5); if (e > 0) { g.line([[T, 0.9], [T, f(T)]], { c: 'yellow', w: 2, dash: true, o: e }); P(T, f(T), 'yellow', e, 7); }
      g.tex(e > 0.5 ? `1.44^{${n(T, 2)}} = ${n(f(T), 3)}` : '1.44^t', [0.14, 2.2], { size: 22, align: 'left', c: e > 0.5 ? 'yellow' : 'blue', o: e > 0.5 ? e : curve });
    },
  },
  5.2: {
    title: 'Where the rule of 72 comes from',
    view: [-3.4, 38, -0.75, 8.9], stretch: true,
    beats: [
      { say: 'Money growing 8% a year, starting from 1. How long until it doubles?' },
      { say: 'Follow it up to 2. That takes about 9 years.' },
      { say: 'Another 9 years and it doubles again, to 4. Another 9, to 8.' },
      { say: 'The rule: divide 72 by the rate. $72 \\div 8 = 9$.' },
      { say: 'Exactly, it’s $\\ln 2 \\div \\ln 1.08 = 9.01$. For small rates that’s close to 69 over the rate, and 72 is easier to divide.' },
      { say: 'Slide the rate. The rule stays close, best near 8%.' },
    ],
    controls: [{ id: 'p', label: 'Rate', min: 2, max: 12, step: 1, value: 8, format: pct }],
    draw(g, at, { p: p0 }) {
      const p = tour(p0, 12, at(5)), f = (x) => (1 + p / 100) ** x, d = Math.log(2) / Math.log(1 + p / 100);
      g.line([[0, 0], [37, 0]], { c: 'soft', w: 1.5 }); g.line([[0, 0], [0, 8.6]], { c: 'soft', w: 1.5 }); for (const x of [9, 18, 27, 36]) g.text(String(x), [x, 0], { c: 'soft', size: 13, dy: 14 }); for (const y of [1, 2, 4, 8]) g.text(String(y), [0, y], { c: 'soft', size: 13, dx: -12 });
      g.plot(f, 0, Math.min(36, Math.log(8.5) / Math.log(1 + p / 100)), { c: 'blue', upto: at(0) });
      const step = (k, o) => { const x = d * k; if (o <= 0 || x > 36.5) return; g.line([[d * (k - 1), 2 ** k], [x, 2 ** k]], { c: 'yellow', w: 2, dash: true, upto: during(o, 0, 0.7), o }); g.line([[x, 2 ** k], [x, 0]], { c: 'yellow', w: 2, dash: true, upto: during(o, 0.4, 1), o }); g.dot([x, 2 ** k], { c: 'yellow', o: during(o, 0.3, 0.7) }); };
      step(1, at(1)); step(2, during(at(2), 0, 0.6)); step(3, during(at(2), 0.4, 1));
      g.tex(`72 \\div ${p} = ${n(72 / p, 1)}`, [2, 7.9], { size: 19, align: 'left', c: 'yellow', o: at(3) }); g.tex(`\\frac{\\ln 2}{\\ln ${n(1 + p / 100, 2)}} = ${n(d, 2)}`, [2, 6.3], { size: 17, align: 'left', o: at(4) });
      if (at(5) > 0) g.text(`${n(Math.abs(72 / p - d), 1)} years out`, [2, 5], { size: 14, c: 'soft', align: 'left', o: at(5) });
    },
  },
};
