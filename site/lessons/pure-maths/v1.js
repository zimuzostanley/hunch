import { clamp, during, mix } from '../stage.js';
import { plate } from './lib.js';

// ---------- Shared by the lessons
const PIX = { view: [0, 400, 300, 0], stretch: true }, HUES = ['blue', 'yellow', 'green', 'pink', 'red'];
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), total = (xs) => xs.reduce((a, b) => a + b, 0), mod = (a, n) => ((a % n) + n) % n;
const fix = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('-', '−'), gcd = (a, b) => (b ? gcd(b, a % b) : a), rad = (d) => (d * Math.PI) / 180;
/** Item i of n starts a little after the one before it. */
const turn = (t, i, n, len = 0.4) => during(t, (i / Math.max(1, n)) * (1 - len), (i / Math.max(1, n)) * (1 - len) + len);
/** In a last beat, take a slider's value to another one and back, so it ends where the slider is. */
const tour = (t, v, to) => (t > 0 && t < 1 ? mix(v, to, Math.sin(Math.PI * t)) : v);
/** An arrow that stops short of the two dots it joins. */
const link = (g, a, b, gap, o) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > 2 * gap + 2) g.arrow(mix(a, b, gap / d), mix(a, b, 1 - gap / d), o); };
const verdict = (g, ok, words, p, o = {}) => g.text(`${words}: ${ok ? 'yes' : 'no'}`, p, { c: ok ? 'green' : 'red', size: 14, ...o });

// ---------- 1. Chords of a circle
const ANG = [100, 218, 331, 22, 163, 278, 61, 128].map(rad), DISC = [140, 150, 118], onDisc = (i) => [DISC[0] + DISC[2] * Math.cos(ANG[i]), DISC[1] - DISC[2] * Math.sin(ANG[i])];
const slice = (pts, a, b) => { const side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), L = [], R = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], s = side(p), t = side(q); (s >= 0 ? L : R).push(p); if (s * t < 0) { const m = mix(p, q, s / (s - t)); L.push(m); R.push(m); } }); return [L, R]; };
const area = (p) => Math.abs(total(p.map((a, i) => { const b = p[(i + 1) % p.length]; return a[0] * b[1] - a[1] * b[0]; }))) / 2;
const PIECES = range(0, 8).map((n) => { let ps = [range(0, 179).map((i) => [DISC[0] + DISC[2] * Math.cos(rad(2 * i + 0.5)), DISC[1] - DISC[2] * Math.sin(rad(2 * i + 0.5))])]; range(0, n - 1).forEach((i) => range(0, i - 1).forEach((j) => { ps = ps.flatMap((p) => slice(p, onDisc(i), onDisc(j)).filter((q) => q.length > 2 && area(q) > 0.5)); })); return ps; });
const meet = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], k = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0]); return mix(a, b, k); };
const CROSS = (n) => range(0, n - 1).flatMap((a) => range(a + 1, n - 1).flatMap((b) => range(b + 1, n - 1).flatMap((c) => range(c + 1, n - 1).map((d) => { const q = [a, b, c, d].sort((x, y) => ANG[x] - ANG[y]).map(onDisc); return { p: meet(q[0], q[2], q[1], q[3]), q }; }))));

// ---------- 7. Loops of multiples
const NUMS = range(1, 18), pack = (k, n, cols, [x, y], s = 25) => { const rows = Math.ceil(n / cols), r = Math.floor(k / cols), inRow = r < rows - 1 ? cols : n - cols * (rows - 1); return [x + ((k % cols) - (inRow - 1) / 2) * s, y + (r - (rows - 1) / 2) * s]; };
/** Where the loops and numbers go for multiples of p (yellow) and of q (blue). */
const loops = (p, q) => {
  const kind = (n) => (n % p ? 0 : 1) + (n % q ? 0 : 2), of = [0, 1, 2, 3].map((k) => NUMS.filter((n) => kind(n) === k)), shape = !of[1].length ? 0 : !of[2].length ? 1 : 2;
  const same = !of[1].length && !of[2].length, big = [145, 150, 122], small = same ? [145, 150, 115] : [145, 196, 62], L = shape === 0 ? { y: small, b: big } : shape === 1 ? { y: big, b: small } : { y: [105, 150, 88], b: [190, 150, 88] }, spot = shape === 2 ? { 0: [335, 150], 1: [62, 150], 2: [233, 150], 3: [147, 150] } : { 0: [335, 150], 1: [145, 82], 2: [145, 82], 3: same ? [145, 150] : [145, 196] };
  return { ...L, at: NUMS.map((n) => { const k = kind(n), list = of[k]; return pack(list.indexOf(n), list.length, k === 0 ? 4 : shape === 2 ? 2 : k === 3 ? 3 : 5, spot[k]); }), of };
};

// ---------- 15. Numbers wound round a clock
/** While the line winds up it would run off the stage: shrink and slide it so that it stays. */
const hold = (pts, t) => { if (t <= 0 || t >= 1) return (p) => p; const X = pts.map((p) => p[0]), Y = pts.map((p) => p[1]), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y), z = Math.min(1, 372 / (b - a), 264 / (d - c)), slide = (lo, hi, from, to) => { const m = (lo + hi) / 2, h = ((hi - lo) / 2) * z; return Math.max(from + h, Math.min(to - h, m)); }, mx = slide(a, b, 14, 388), my = slide(c, d, 18, 284); return ([x, y]) => [mx + z * (x - (a + b) / 2), my + z * (y - (c + d) / 2)]; };
const wind = (k, n, t) => { const R = 58, d = mix(18.4, (2 * Math.PI * R) / n, t), a = (t * 2 * Math.PI * k) / n, o = mix([24, 150], [240, 150 - R], t); const base = t < 1e-4 ? [d * k, 0] : [((d * n) / (2 * Math.PI * t)) * Math.sin(a), ((d * n) / (2 * Math.PI * t)) * (1 - Math.cos(a))], out = (t * 17 * k) / n; return [o[0] + base[0] + out * Math.sin(a), o[1] + base[1] - out * Math.cos(a)]; };

const DIV = [1, 2, 3, 4, 6, 9, 12, 18, 36], hasse = (d) => { let i = 0, j = 0, x = d; while (x % 2 === 0) { x /= 2; i++; } while (x % 3 === 0) { x /= 3; j++; } return [166 + (j - i) * 66, 258 - (i + j) * 54]; };
const DOORS = [2, 4, 1, 5, 2, 3], EXTRA = [[0, 5], [2, 4], [3, 1], [5, 1], [1, 3]];

const ONE = {
  1: {
    title: 'A pattern that breaks at six', ...PIX,
    beats: [
      { say: 'Two points on a circle, joined by a chord. The disc is cut into 2 regions.' },
      { say: 'Add a point and join it to the others: 4 regions. Another point: 8.' },
      { say: 'With five points there are 16. The count looks as if it doubles every time.' },
      { say: 'So six points should give 32. Count them: there are 31. Five cases agreed, and the pattern was still false.' },
      { say: 'What is really going on? Drawing a chord adds one region, and one more each time it crosses an earlier chord.' },
      { say: 'Each crossing comes from exactly one choice of 4 points. So the count is 1, plus the number of chords, plus the number of ways to choose 4 points.' },
      { say: 'This assumes no three chords cross at one point, which careful placing allows. Change the number of points and watch the two columns part.' },
    ],
    controls: [{ id: 'n', label: 'points', min: 2, max: 8, step: 1, value: 7 }],
    draw(g, at, v) {
      const grow = 2 + during(at(1), 0, 0.45) + during(at(1), 0.55, 1) + at(2) + at(3), end = at(6), lo = Math.floor(grow), f = grow - lo, now = end > 0.5 ? v.n : lo, o = end > 0 ? Math.abs(2 * end - 1) : 1;
      PIECES[now].forEach((p, i) => g.poly(p, { c: HUES[i % 5], w: 0, fill: 0.42, o: o * (1 - f) })); if (f > 0) PIECES[lo + 1].forEach((p, i) => g.poly(p, { c: HUES[i % 5], w: 0, fill: 0.42, o: f }));
      g.circle([DISC[0], DISC[1]], DISC[2], { c: 'soft', w: 2, o: lo > 2 ? 1 : 0.4 + 0.6 * at(0) });
      const n = now + (f > 0 ? 1 : 0), fresh = (i) => (i === now ? f : 1);
      range(0, n - 1).forEach((i) => range(0, i - 1).forEach((j) => g.line([onDisc(i), onDisc(j)], { w: 1.6, o: 0.9 * o, upto: fresh(i) * at(0) }))); range(0, n - 1).forEach((i) => g.dot(onDisc(i), { r: 5, o: o * fresh(i) }));
      const cr = CROSS(now); cr.forEach((c, i) => g.dot(c.p, { c: 'back', r: 5, o: o * turn(at(4), i, cr.length) })); cr.forEach((c, i) => g.dot(c.p, { c: 'ink', r: 3, o: o * turn(at(4), i, cr.length) }));
      const one = cr[Math.min(cr.length - 1, 6)], q = at(5) * o * (1 - end); if (one) { g.poly(one.q, { c: 'ink', fill: 0.06, w: 4, o: q }); one.q.forEach((p) => g.dot(p, { r: 8, o: q })); g.line([one.q[0], one.q[2]], { w: 4, o: q }); g.line([one.q[1], one.q[3]], { w: 4, o: q }); }
      const last = end > 0.5 ? v.n : Math.round(grow); g.text('points', [282, 26], { size: 13, c: 'soft', o: 0.4 + 0.6 * at(0) }); g.text('regions', [328, 26], { size: 13, c: 'soft', o: 0.4 + 0.6 * at(0) }); g.text('double', [394, 26], { align: 'right', size: 12, c: 'soft', o: at(2) });
      range(2, 8).forEach((m) => { const y = 24 + 24 * (m - 1) + 4, s = m <= last ? (m === now + 1 && f > 0 ? f : 1) * at(0) : 0, bad = PIECES[m].length !== 2 ** (m - 1); g.text(String(m), [282, y], { o: s, size: 15 }); g.text(String(PIECES[m].length), [332, y], { o: s, size: 15, bold: true, c: bad ? 'red' : 'green' }); g.text(String(2 ** (m - 1)), [372, y], { o: s * at(2) * (bad ? 0.9 : 0.6), size: 13, c: 'soft' }); });
      const c2 = (now * (now - 1)) / 2; g.tex(`1 + ${c2} + ${cr.length} = ${1 + c2 + cr.length}`, [326, 246], { size: 15, o: at(5) * o }); g.text('1 + chords + crossings', [326, 270], { size: 12, c: 'soft', o: at(5) * o });
    },
  },
  4: {
    title: 'A key for every door, or one key for all', ...PIX,
    beats: [
      { say: 'Six doors and six keys. A lit cell means that this key opens this door.' },
      { say: '“Every door has a key that opens it.” Check one column at a time. Each needs at least one lit cell, and each has one.' },
      { say: '“Some key opens every door.” Now check one row at a time. A single gap spoils a row, and every row has a gap.' },
      { say: 'So the first sentence is true and the second is false. In the first, the key may change with the door.' },
      { say: 'Fill in one row. That key now opens everything, so every column is lit too. In this direction the implication always holds.' },
      { say: 'To deny “every door has a key”, one empty column is enough. Some door is opened by no key: “every” turns into “some”, and “some” into “no”.' },
      { say: 'Let key 4 open more doors, or change the locks on door 5. Can the second sentence ever be true while the first is false?' },
    ],
    controls: [{ id: 'k', label: 'doors opened by key 4', min: 1, max: 6, step: 1, value: 3 }, { id: 'lock', label: 'new lock on door 5', min: 0, max: 1, step: 1, value: 0, format: (x) => (x ? 'yes' : 'no') }],
    draw(g, at, v) {
      const s = 34, x0 = 82, y0 = 44, end = at(6), full = at(4) * (1 - end), empty = mix(at(5), v.lock, end), base = (d, k) => DOORS[d] === k || EXTRA.some((e) => e[0] === d && e[1] === k);
      const lit = (d, k) => { let a = base(d, k) ? 1 : 0; if (k === 3) a = Math.max(a, full, d < v.k ? end : 0); return d === 4 ? a * (1 - empty) : a; };
      g.text('doors', [x0 + 3 * s, 14], { size: 13, c: 'blue' }); g.text('keys', [28, y0 + 3 * s], { size: 13, c: 'yellow' });
      range(0, 5).forEach((d) => { g.text(String(d + 1), [x0 + s * (d + 0.5), 32], { size: 13, c: 'blue' }); g.text(String(d + 1), [64, y0 + s * (d + 0.5)], { size: 13, c: 'yellow' }); });
      range(0, 5).forEach((d) => range(0, 5).forEach((k) => { const a = lit(d, k) * turn(at(0), d + k, 11); g.rect(x0 + s * d + 2, y0 + s * k + 2, s - 4, s - 4, { c: 'faint', w: 1, fill: 0.5 }); g.rect(x0 + s * d + 2, y0 + s * k + 2, s - 4, s - 4, { c: 'ink', w: 0, fill: 0.85, o: a }); }));
      const col = (d, o, c = 'blue') => g.rect(x0 + s * d, y0 - 1, s, 6 * s + 2, { c, fill: 0.1, w: 2.5, o }), row = (k, o, c = 'yellow') => g.rect(x0 - 1, y0 + s * k, 6 * s + 2, s, { c, fill: 0.1, w: 2.5, o });
      const scan = (t, n) => (t > 0 && t < 1 ? Math.min(n - 1, Math.floor(t * n)) : -1), c1 = scan(at(1), 6), r1 = scan(at(2), 6); if (c1 >= 0) col(c1, 1); if (r1 >= 0) row(r1, 1);
      range(0, 5).forEach((d) => { const ok = range(0, 5).some((k) => lit(d, k) > 0.5); g.text(ok ? 'yes' : 'no', [x0 + s * (d + 0.5), y0 + 6 * s + 13], { size: 13, bold: true, c: ok ? 'green' : 'red', o: turn(at(1), d, 6, 0.15) }); });
      range(0, 5).forEach((k) => { const ok = range(0, 5).every((d) => lit(d, k) > 0.5); g.text(ok ? 'yes' : 'no', [x0 + 6 * s + 18, y0 + s * (k + 0.5)], { size: 13, bold: true, c: ok ? 'green' : 'red', o: turn(at(2), k, 6, 0.15) }); });
      const pick = at(3) * (1 - at(4)); range(0, 5).forEach((d) => g.dot([x0 + s * (d + 0.5), y0 + s * (DOORS[d] + 0.5)], { c: 'blue', r: 9, o: pick * turn(at(3), d, 6) })); g.line(range(0, 5).map((d) => [x0 + s * (d + 0.5), y0 + s * (DOORS[d] + 0.5)]), { c: 'blue', w: 2, o: pick, upto: at(3) });
      row(3, full * (1 - at(5))); col(4, at(5) * (1 - end), 'red');
      const all = range(0, 5).every((d) => range(0, 5).some((k) => lit(d, k) > 0.5)), one = range(0, 5).some((k) => range(0, 5).every((d) => lit(d, k) > 0.5));
      g.tex('\\forall d\\,\\exists k', [350, 90], { c: 'blue', size: 19, o: at(1) }); g.text(all ? 'true' : 'false', [350, 116], { bold: true, c: all ? 'green' : 'red', o: during(at(1), 0.6, 1) }); g.tex('\\exists k\\,\\forall d', [350, 176], { c: 'yellow', size: 19, o: at(2) }); g.text(one ? 'true' : 'false', [350, 202], { bold: true, c: one ? 'green' : 'red', o: during(at(2), 0.6, 1) });
      g.text('d is a door, k is a key', [200, 286], { size: 13, c: 'soft', o: at(1) });
    },
  },
  7: {
    title: 'If and then as one loop inside another', ...PIX,
    beats: [
      { say: 'The whole numbers from 1 to 18.' },
      { say: 'Gather the even ones inside a blue loop.' },
      { say: 'Now loop the multiples of 6 in yellow. They all lie inside the blue loop. That is what “if $n$ is a multiple of 6, then $n$ is even” says.' },
      { say: 'Stand outside the blue loop. You are certainly outside the yellow one: “if $n$ is odd, it is not a multiple of 6”. The same picture, so the same fact.' },
      { say: 'The converse, “if $n$ is even, it is a multiple of 6”, would need blue inside yellow. The number 2 is enough to refute it.' },
      { say: 'Eighteen numbers can’t prove a claim about all of them, but $6k = 2(3k)$ does. Change the two loops. When does one lie inside the other?' },
    ],
    controls: [{ id: 'p', label: 'yellow: multiples of', min: 2, max: 9, step: 1, value: 6 }, { id: 'q', label: 'blue: multiples of', min: 2, max: 9, step: 1, value: 2 }],
    draw(g, at, v) {
      const A = loops(v.p, v.q), t = at(5), swing = t > 0 && t < 1 && v.p === 6 ? loops(4, 6) : A, B = t > 0.25 && t < 0.75 ? swing : A, m = t > 0 && t < 1 ? 1 : 0, w = (a, b) => (m ? mix(a, b, during(t, 0.1, 0.4) * (1 - during(t, 0.6, 0.9))) : a), T = m ? loops(4, 6) : A;
      const line = (i) => [48 + (i % 6) * 61, 90 + Math.floor(i / 6) * 60], P = m ? 0 : 1; void B;
      const y = w(A.y, T.y), b = w(A.b, T.b); g.circle([b[0], b[1]], b[2], { c: 'blue', w: 3, fill: 0.1, o: at(1) }); g.circle([y[0], y[1]], y[2], { c: 'yellow', w: 3, fill: 0.1, o: at(2) });
      const out = at(3) * (1 - at(4)); NUMS.forEach((n, i) => { const p = mix(line(i), w(A.at[i], T.at[i]), at(1)), inP = n % v.p === 0, inQ = n % v.q === 0, c = inP && at(2) > 0.5 && P ? 'yellow' : inQ && at(1) > 0.5 && P ? 'blue' : 'ink'; g.dot(p, { c: 'red', r: 11, ring: true, o: inQ ? 0 : out }); g.text(String(n), p, { c, size: 15, bold: true, o: turn(at(0), i, 18) }); });
      const bad = at(4) * (1 - at(5)), two = A.at[1]; g.dot(two, { c: 'red', r: 12, ring: true, w: 3, o: v.q === 2 && v.p !== 2 ? bad : 0 });
      g.text(`multiples of ${v.q}`, [330, 28], { c: 'blue', size: 13, o: at(1) * P }); g.text(`multiples of ${v.p}`, [330, 48], { c: 'yellow', size: 13, o: at(2) * P });
      const yb = !A.of[1].length, by = !A.of[2].length, o = during(t, 0.8, 1); g.text(yb && by ? 'the same loop' : yb ? 'yellow is inside blue' : by ? 'blue is inside yellow' : 'neither is inside', [322, 268], { size: 13, c: yb || by ? 'green' : 'red', o });
    },
  },
  8: {
    title: 'Two small squares that can’t fill a big one', ...PIX,
    beats: [
      { say: 'Suppose $\\sqrt 2 = \\frac ab$ with whole numbers. Then $a^2 = 2b^2$: a square of side $a$ has the same area as two squares of side $b$. Take the smallest such pair.' },
      { say: 'Slide the two small squares into opposite corners of the big one.' },
      { say: 'They overlap in the middle, and two corners are left bare.' },
      { say: 'The areas were equal. So what is covered twice must exactly make up for what isn’t covered at all.' },
      { say: 'So the middle square equals the two bare corners together. Their sides are $2b - a$ and $a - b$: whole numbers again, and smaller.' },
      { say: 'But we started with the smallest pair. So no such pair exists. One thing is left to check in symbols: $b < a < 2b$, so both new sides are positive.' },
      { say: 'Real whole numbers always miss. Here $b$ is the best partner for each $a$. Slide $a$ and try to make the miss 0.' },
    ],
    controls: [{ id: 'a', label: '$a$', min: 3, max: 41, step: 1, value: 17 }],
    draw(g, at, v) {
      const end = at(6), real = end > 0.5, a = real ? v.a : Math.SQRT2, b = real ? Math.round(v.a / Math.SQRT2) : 1, k = 168 / a, B = b * k, x0 = 28, y0 = 62, S = 168, t = at(1), fade = end > 0 ? Math.abs(2 * end - 1) : 1;
      const p = mix([224, 28], [x0, y0], t), q = mix([224, 158], [x0 + S - B, y0 + S - B], t), D = (2 * b - a) * k, C = (a - b) * k, away = real ? 0 : at(4);
      g.rect(x0, y0, S, S, { c: 'ink', w: 3, fill: 0.05, o: fade * (0.3 + 0.7 * at(0)) }); g.rect(p[0], p[1], B, B, { c: 'blue', fill: 0.38, o: fade * at(0) }); g.rect(q[0], q[1], B, B, { c: 'blue', fill: 0.38, o: fade * at(0) });
      const glow = fade * at(2), one = real ? [x0 + S - B, y0 + S - B] : mix([x0 + S - B, y0 + S - B], [228, 86], away), c1 = real ? [x0 + B, y0] : mix([x0 + B, y0], [332, 86], away), c2 = real ? [x0, y0 + B] : mix([x0, y0 + B], [332, 86 + C + 8], away);
      if (away > 0) g.rect(x0 + S - B, y0 + S - B, D, D, { c: 'yellow', fill: 0.15, w: 1.5, o: fade * away }); g.rect(one[0], one[1], D, D, { c: 'yellow', fill: 0.75, o: glow }); [c1, c2].forEach((c) => g.rect(c[0], c[1], C, C, { c: 'red', fill: 0.6, o: glow })); if (away > 0) [[x0 + B, y0], [x0, y0 + B]].forEach((c) => g.rect(c[0], c[1], C, C, { c: 'red', fill: 0.08, w: 1.5, o: fade * away }));
      const f0 = fade * at(0) * (real ? 0 : 1); g.tex('a', [x0 + S / 2, y0 + S + 16], { o: f0, size: 18 }); g.tex('b', [p[0] + B / 2, p[1] - 12], { c: 'blue', o: f0, size: 18 }); g.tex('b', [q[0] + B + 13, q[1] + B / 2], { c: 'blue', o: f0, size: 18 });
      g.text('twice', [x0 + S / 2, y0 + S / 2], { size: 12, c: 'back', bold: true, o: real ? 0 : at(2) * (1 - at(4)) }); g.tex('=', [315, 121], { size: 22, o: fade * during(at(4), 0.5, 1) * (real ? 0 : 1) }); g.tex('2b - a', [263, 170], { c: 'yellow', size: 16, o: real ? 0 : fade * during(at(4), 0.5, 1) }); g.tex('a - b', [357, 206], { c: 'red', size: 16, o: real ? 0 : fade * during(at(4), 0.5, 1) });
      const eq = real ? 0 : fade * at(3); g.text('twice', [240, 246], { c: 'yellow', o: eq, size: 14 }); g.text('=', [272, 246], { o: eq, size: 16 }); g.text('bare', [300, 246], { c: 'red', o: eq, size: 14 }); g.tex('\\text{a smaller pair: contradiction}', [292, 274], { size: 14, c: 'red', o: real ? 0 : fade * at(5) });
      if (real) { const e = v.a * v.a - 2 * b * b, r = 2 * b - v.a, s = v.a - b; g.tex(`a = ${v.a},\\quad b = ${b}`, [298, 82], { size: 17, o: fade }); g.tex(`a^2 = ${v.a * v.a}`, [298, 118], { size: 17, o: fade }); g.tex(`2b^2 = ${2 * b * b}`, [298, 144], { size: 17, c: 'blue', o: fade }); g.text(`the miss is ${String(e).replace('-', '−')}`, [298, 180], { c: 'red', bold: true, size: 16, o: fade }); g.tex(`${r}^2 - 2 \\times ${s}^2 = ${r * r - 2 * s * s}`, [298, 214], { size: 15, c: 'soft', o: fade }); g.text('for the smaller pair', [298, 236], { size: 12, c: 'soft', o: fade }); }
    },
  },
  13: {
    title: 'Arrows that meet and dots that are missed', ...PIX,
    beats: [
      { say: 'A function sends each input on the left to one output on the right.' },
      { say: 'Two arrows meet, so this one is not injective. And an output is missed, so it is not surjective.' },
      { say: 'With 5 dots on each side, the two faults come together. If no arrows meet, 5 different outputs are hit, and that is all of them.' },
      { say: 'Now let the dots go on for ever, and send $n$ to $n + 1$. No two arrows meet, yet 1 is missed.' },
      { say: 'Send $1, 2$ to $1$, then $3, 4$ to $2$, and so on. Every output is hit in the end, yet arrows meet in pairs. So with infinite sets you must check both.' },
      { say: 'Back to a finite set: $x$ goes to the remainder of $mx$ on division by $n$. Which $m$ give a bijection? Notice that the two verdicts always agree.' },
    ],
    controls: [{ id: 'm', label: '$m$', min: 0, max: 8, step: 1, value: 4 }, { id: 'n', label: '$n$', min: 3, max: 8, step: 1, value: 7 }],
    draw(g, at, v) {
      const Y = (i) => 34 + 31 * i, xs = [120, 280], end = at(5), inf = at(3), n = end > 0.5 ? v.n : 5, few = [1, 1, 3, 4, 0], perm = [1, 2, 3, 4, 0], rowO = (i) => (end > 0.5 ? (i < n ? 1 : 0) * during(end, 0.5, 1) : (i < 5 ? 1 : inf * (i > 6 ? 0.35 : 1)) * (1 - during(end, 0, 0.5)));
      const to = (i) => mix(mix(mix(few[i] ?? i + 1, perm[i] ?? i + 1, at(2)), i + 1, inf), Math.floor(i / 2), at(4)), f = (i) => (end > 0.5 ? (v.m * i) % n : to(i)), rows = end > 0.5 ? n : inf > 0 ? 8 : 5, name = (i) => String(end > 0.5 ? i : i + 1);
      const goal = end > 0.5 ? range(0, n - 1).map(f) : at(4) > 0.5 ? range(0, 7).map((i) => Math.floor(i / 2)) : inf > 0.5 ? range(0, 7).map((i) => i + 1) : at(2) > 0.5 ? perm : few, hits = (j) => goal.filter((x) => x === j).length, talk = at(1);
      range(0, rows - 1).forEach((i) => { const o = rowO(i) * turn(at(0), Math.min(i, 4), 5), clash = hits(goal[i]) > 1, y = Y(f(i)); link(g, [xs[0], Y(i)], [xs[1], y], 14, { c: clash && talk > 0.5 ? 'red' : 'blue', w: 2.5, o: y > 262 ? o * 0.4 : o, upto: turn(at(0), Math.min(i, 4), 5) }); });
      range(0, rows - 1).forEach((i) => { const half = at(4) > 0.5 && end <= 0.5, missed = !hits(i) && talk > 0.5 && !(half && i > 3); g.node(name(i), [xs[0], Y(i)], { o: rowO(i), c: 'ink', r: 12 }); g.node(name(i), [xs[1], Y(i)], { o: rowO(i) * (half && i > 3 ? 0.4 : 1), c: missed ? 'red' : 'ink', fill: !missed, r: 12 }); });
      const dup = goal.some((x) => hits(x) > 1), miss = inf > 0.5 && end <= 0.5 ? at(4) <= 0.5 : range(0, n - 1).some((i) => !hits(i)), q = during(at(1), 0.4, 1); verdict(g, !dup, 'injective', [110, 284], { o: q }); verdict(g, !miss, 'surjective', [290, 284], { o: q });
      g.text('inputs', [50, 34], { size: 13, c: 'soft' }); g.text('outputs', [350, 34], { size: 13, c: 'soft' });
    },
  },
  14: {
    title: 'Why pictures of sets can collide', view: [-2.7, 5.2, -0.95, 4.7], stretch: true,
    beats: [
      { say: 'Take $f(x) = x^2$ and a set $A$ of inputs. Go up to the curve and across: that gives the image $f(A)$.' },
      { say: 'Now a second set $B$, on the other side. It has the very same image.' },
      { say: 'On the left, $A$ and $B$ share nothing. On the right, their images share everything. So $f(A \\cap B)$ and $f(A) \\cap f(B)$ differ.' },
      { say: 'The cause is a collision: $x$ and $-x$ are different inputs with one output. For an injective function this could not happen.' },
      { say: 'Go backwards from a set $C$ of outputs. The preimage is every input that lands in $C$, so it finds both pieces.' },
      { say: 'Inverse images respect overlaps, because each input lands in one place. Now slide $B$. When do the two bars on the right agree?' },
    ],
    controls: [{ id: 'b', label: 'left end of $B$', min: -2, max: 1, step: 0.1, value: 1, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const f = (x) => x * x, A = [-2, -1], b0 = tour(at(5), v.b, -1.5), B = [b0, b0 + 1], img = ([l, r]) => [l <= 0 && r >= 0 ? 0 : Math.min(f(l), f(r)), Math.max(f(l), f(r))], cut = (p, q) => { const l = Math.max(p[0], q[0]), r = Math.min(p[1], q[1]); return l <= r + 1e-9 ? [l, Math.max(l, r)] : null; };
      g.line([[-2.5, 0], [2.4, 0]], { c: 'soft', w: 1.5 }); g.line([[0, -0.1], [0, 4.5]], { c: 'soft', w: 1.5 }); g.plot(f, -2.1, 2.1, { c: 'ink', w: 2.5, upto: during(at(0), 0, 0.35) });
      const send = (S, c, t, o, side) => { if (t <= 0 || o <= 0) return; const I = img(S), up = during(t, 0.25, 0.6), over = during(t, 0.55, 1); g.line([[S[0], 0], [S[1], 0]], { c, w: 7, o, upto: during(t, 0, 0.3) }); g.line(range(0, 30).map((i) => { const x = mix(S[0], S[1], i / 30); return [x, f(x) * up]; }), { c, w: 5, o: up * o }); S.forEach((x) => g.line([[x, 0], [x, f(x) * up]], { c, w: 1, dash: true, o: 0.7 * up * o })); S.forEach((x) => g.line([[x, f(x)], [mix(x, 0, over), f(x)]], { c, w: 1, dash: true, o: 0.7 * over * o })); g.line([[side, I[0]], [side, I[1]]], { c, w: 6, o: over * o }); };
      const back = at(4) * (1 - at(5)), keep = 1 - 0.85 * back; send(A, 'blue', at(0), keep, -0.07); send(B, 'yellow', at(1), keep, 0.07); g.tex('A', [-1.5, 0], { c: 'blue', dy: 18, o: at(0) * keep }); g.tex('B', [mix(...B, 0.5), 0], { c: 'yellow', dy: cut(A, B) ? 34 : 18, o: at(1) * keep }); g.tex('f(x) = x^2', [1.0, 4.35], { size: 15, o: at(0) });
      const I = cut(img(A), img(B)), M = cut(A, B), J = M && img(M), bar = (S, x, c, o) => { if (S) { g.line([[x, S[0]], [x, S[1] + 0.02]], { c, w: 12, o }); } else g.text('empty', [x, 0.35], { size: 13, c, o }); }; g.line([[2.5, -0.6], [2.5, 4.6]], { c: 'faint', w: 1.5, o: at(2) });
      bar(I, 3.5, 'green', at(2) * keep); bar(J, 4.55, 'pink', at(2) * keep); g.tex('f(A)\\cap f(B)', [3.5, 0], { size: 13, c: 'green', dy: 16, o: at(2) * keep }); g.tex('f(A\\cap B)', [4.5, 0], { size: 13, c: 'pink', dy: 38, o: at(2) * keep });
      const same = I && J ? Math.abs(I[0] - J[0]) + Math.abs(I[1] - J[1]) < 0.02 : !I && !J; g.text(same ? 'they agree' : 'they differ', [3.85, 4.42], { size: 13, c: same ? 'green' : 'red', o: at(2) * keep });
      const h = at(3) * (1 - at(4)); g.line([[-1.5, 2.25], [1.5, 2.25]], { c: 'red', w: 2.5, o: h, upto: at(3) }); [-1.5, 1.5].forEach((x) => { g.dot([x, 2.25], { c: 'red', o: h, r: 6 }); g.line([[x, 0], [x, 2.25]], { c: 'red', w: 2, dash: true, o: h }); g.dot([x, 0], { c: 'red', o: h, r: 6 }); });
      const C = [1.4, 3], s = during(at(4), 0.35, 1); g.line([[0, C[0]], [0, C[1]]], { c: 'red', w: 8, o: back }); g.tex('C', [0, 2.2], { c: 'red', dx: 18, o: back }); [-1, 1].forEach((k) => { C.forEach((y) => { g.line([[0, y], [k * Math.sqrt(y) * s, y]], { c: 'red', w: 1, dash: true, o: back }); g.line([[k * Math.sqrt(y), y], [k * Math.sqrt(y), y * (1 - s)]], { c: 'red', w: 1, dash: true, o: back * s }); }); g.line([[k * Math.sqrt(C[0]), 0], [k * Math.sqrt(C[1]), 0]], { c: 'red', w: 8, o: back * s }); });
    },
  },
  15: {
    title: 'Winding the integers round a clock', ...PIX,
    beats: [
      { say: 'The numbers $0, 1, 2, \\dots$ in a line. We want to treat two of them as the same when they differ by a multiple of 5.' },
      { say: 'Wind the line round a clock with 5 places. Numbers that should count as the same now pile up on one ray.' },
      { say: 'Each ray is an equivalence class. $[3]$ is the whole ray $3, 8, 13, 18, \\dots$, and any of them can serve as its name.' },
      { say: 'To add $[3]$ and $[4]$, pick a number from each ray. 3 + 4 = 7, 8 + 4 = 12 and 13 + 4 = 17 all land on the same ray.' },
      { say: 'It has to be so. Another choice of names changes the sum by a multiple of 5, which is a number of whole turns. So adding classes makes sense.' },
      { say: 'Change the clock and the two classes. For each $[x]$, which $[y]$ brings you back to $[0]$?' },
    ],
    controls: [{ id: 'n', label: 'places on the clock', min: 3, max: 8, step: 1, value: 5 }, { id: 'x', label: '$x$', min: 0, max: 7, step: 1, value: 3 }, { id: 'y', label: '$y$', min: 0, max: 7, step: 1, value: 4 }],
    draw(g, at, v) {
      const n = v.n, end = at(5), t = at(1), many = Math.min(20, 4 * n), pts = range(0, 6 * (many - 1)).map((k) => wind(k / 6, n, t)), keep = hold(pts, t), pos = range(0, many - 1).map((k) => keep(wind(k, n, t))), ring = 58 + (17 * (many - 1)) / n + 14, C = [240, 150], ray = (c, r) => [C[0] + r * Math.sin((2 * Math.PI * c) / n), C[1] - r * Math.cos((2 * Math.PI * c) / n)];
      const x = v.x % n, y = v.y % n, s = (x + y) % n, step = at(3), stage = step < 1 ? Math.min(2, Math.floor(step * 3)) : at(4) > 0 && at(4) < 1 ? 2 - Math.min(2, Math.floor(at(4) * 3)) : 0, nx = x + n * stage < many ? x + n * stage : x, on = end > 0 ? 1 : at(3), sum = nx + y;
      const glow = (c, col, o) => g.line([ray(c, 53), ray(c, ring - 4)], { c: col, w: 22, o: 0.28 * o }); glow(x, 'blue', Math.max(at(2), 0)); glow(y, 'yellow', on); glow(s, 'green', on);
      g.line(pts.map(keep), { c: 'faint', w: 2, upto: at(0) }); pos.forEach((p, k) => { const hot = on > 0.5 && (k === nx || k === y || k === sum), c = k % n === s && on > 0.5 ? 'green' : k % n === y && on > 0.5 ? 'yellow' : k % n === x && at(2) > 0.5 ? 'blue' : 'ink'; g.text(String(k), p, { size: hot ? 16 : 13, bold: hot, c, o: turn(at(0), k, many) }); });
      range(0, n - 1).forEach((c) => g.tex(`[${c}]`, ray(c, 28), { size: n > 6 ? 12 : 14, c: 'soft', o: at(2) }));
      const L = 24; g.text(`${nx} + ${y} = ${sum}`, [L, 40], { align: 'left', size: 16, bold: true, o: on }); g.tex(`[${x}] + [${y}] = [${s}]`, [L, 68], { align: 'left', size: 16, c: 'green', o: during(on, 0.6, 1) }); g.text(`${sum} = ${n} × ${Math.floor(sum / n)} + ${s}`, [L, 268], { align: 'left', size: 14, c: 'soft', o: at(4) }); g.text(sum < n ? 'no whole turn' : `${Math.floor(sum / n)} whole turn${sum >= 2 * n ? 's' : ''} and ${s} more`, [388, 284], { align: 'right', size: 13, c: 'soft', o: end });
    },
  },
  16: {
    title: 'Ordering numbers by division', ...PIX,
    beats: [
      { say: 'The divisors of 36, ordered by size: a single line, with any two comparable.' },
      { say: 'Now order them by divisibility instead. Put $b$ above $a$ when $a$ divides $b$. The line opens out.' },
      { say: 'Join each number to the ones just above it. To see that $2$ divides $36$, follow any path upwards.' },
      { say: 'Neither of $4$ and $6$ divides the other, and no path joins them going only up. This is a partial order.' },
      { say: 'What lies above both $4$ and $6$? Only $12$ and $36$. The lower of these, $12$, is below the other: it is the least upper bound.' },
      { say: 'Keep only $2, 3, 12, 18, 36$. Now $12$ and $18$ are both above $2$ and $3$, but neither is below the other. There is no least upper bound.' },
      { say: 'With all the divisors back, a least upper bound always exists. Pick two numbers. What are the green and red ones usually called?' },
    ],
    controls: [{ id: 'a', label: 'first', min: 0, max: 8, step: 1, value: 3, format: (i) => String(DIV[i]) }, { id: 'b', label: 'second', min: 0, max: 8, step: 1, value: 5, format: (i) => String(DIV[i]) }],
    draw(g, at, v) {
      const end = at(6), pos = DIV.map((d, i) => mix([36 + i * 41, 150], hasse(d), at(1))), few = at(5) * (1 - end), gone = (d) => ([1, 4, 6, 9].includes(d) ? 1 - few : 1), [a, b] = end > 0.5 ? [DIV[v.a], DIV[v.b]] : at(5) > 0.5 ? [2, 3] : [4, 6];
      g.line([[36, 150], [364, 150]], { c: 'soft', w: 2, o: 1 - at(1), upto: at(0) });
      DIV.forEach((d, i) => DIV.forEach((e, j) => { if (e % d || ![2, 3].includes(e / d)) return; g.line([pos[i], pos[j]], { c: 'soft', w: 2, o: gone(d) * gone(e), upto: at(2) }); })); [[2, 12], [2, 18], [3, 12], [3, 18]].forEach(([d, e]) => g.line([pos[DIV.indexOf(d)], pos[DIV.indexOf(e)]], { c: 'ink', w: 2, o: few }));
      const path = at(2) * (1 - at(3)); g.line([2, 6, 12, 36].map((d) => pos[DIV.indexOf(d)]), { c: 'blue', w: 5, o: path, upto: during(at(2), 0.5, 1) });
      const pair = at(3), up = at(4), here = (d) => gone(d) > 0.5, ups = DIV.filter((d) => here(d) && d % a === 0 && d % b === 0), lcm = ups.find((d) => ups.every((e) => e % d === 0)), low = DIV.filter((d) => a % d === 0 && b % d === 0), g0 = Math.max(...low);
      DIV.forEach((d, i) => { const chosen = pair > 0.5 && (d === a || d === b), isUp = up > 0.5 && ups.includes(d), best = up > 0.5 && d === lcm, down = end > 0.5 && d === g0, c = best ? 'green' : down ? 'red' : isUp ? 'yellow' : chosen ? 'blue' : 'ink'; g.node(String(d), pos[i], { r: chosen || best || down ? 17 : 14, c, o: gone(d) * turn(at(0), i, 9), size: 14 }); if (chosen && c !== 'blue') g.dot(pos[i], { r: 21, ring: true, c: 'blue' }); });
      const side = [388, 0], say = (s, y, c, o) => g.text(s, [side[0], y], { align: 'right', size: 13, c, o }); say('the pair', 200, 'blue', pair); say('above both', 222, 'yellow', up); say(lcm ? `least of these: ${lcm}` : 'no least one', 244, lcm ? 'green' : 'red', up); say(`greatest below both: ${g0}`, 266, 'red', end);
    },
  },
};

// ---------- 17.1 L-shaped tiles on a board with one square missing. Each tile: its three cells and how deep the cut was.
const tiles = (x, y, s, m, depth = 0) => {
  if (s === 1) return []; const h = s / 2, out = [], cells = [];
  [[0, 0], [h, 0], [0, h], [h, h]].forEach(([a, b]) => { const has = m[0] >= x + a && m[0] < x + a + h && m[1] >= y + b && m[1] < y + b + h, c = has ? m : [x + (a ? h : h - 1), y + (b ? h : h - 1)]; if (!has) cells.push(c); out.push(...tiles(x + a, y + b, h, c, depth + 1)); });
  return [{ cells, depth }, ...out];
};
const HOLE = [1, 2], SMALL = [[1, 1], [1, 2], [2, 1]];
/** Smallest n from which every term lies in the band. */
const reach = (e) => Math.floor(2 / e + 1e-9) + 1;
// ---------- 21. Moves of a triangle, as matrices
const MOVES = [['do nothing', 0, 1], ['turn 120°', 120, 1], ['turn 240°', 240, 1], ['flip, axis 1', 0, -1], ['flip, axis 2', 120, -1], ['flip, axis 3', 240, -1]];
const BRIEF = ['stay', '120°', '240°', 'flip 1', 'flip 2', 'flip 3'], mat = ([, a, f]) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return f > 0 ? [c, -s, s, c] : [-c, s, s, c]; }, mul = (p, q) => [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3]], act = (m, p) => [m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]];
/** Part of a move, from nothing (0) to all of it (1). A flip passes through a line. */
const part = ([, a, f], t) => { if (f > 0) return mat(['', a * t, 1]); const u = [Math.cos(rad(90 + a / 2)), Math.sin(rad(90 + a / 2))], k = Math.cos(Math.PI * t); return [k + (1 - k) * u[0] * u[0], (1 - k) * u[0] * u[1], (1 - k) * u[0] * u[1], k + (1 - k) * u[1] * u[1]]; };
const same4 = (p, q) => p.every((x, i) => Math.abs(x - q[i]) < 1e-6), nameOf = (m) => MOVES.find((x) => same4(part(x, 1), m))[0], CORNERS = [90, 210, 330].map((a) => [Math.cos(rad(a)), Math.sin(rad(a))]);
const triangle = (g, [x, y], r, m, o = 1, size = 15) => { if (o <= 0) return; const at = (p) => { const q = act(m, p); return [x + r * q[0], y - r * q[1]]; }; g.poly(CORNERS.map((p) => at(p)), { c: 'soft', fill: 0.18, w: 2.5, o }); CORNERS.forEach((p, i) => g.text('ABC'[i], at([p[0] * 0.62, p[1] * 0.62]), { c: ['blue', 'yellow', 'red'][i], bold: true, size, o })); };
/** Where fraction p/q comes in the walk by diagonals, leaving out repeats. */
const RANK = (() => { const at = {}; let k = 0; for (let s = 2; s <= 12; s++) for (let q = 1; q < s; q++) { const p = s - q; if (gcd(p, q) === 1) at[`${p}/${q}`] = ++k; } return at; })();
/** Lists of digits, eight rows of eight, from a fixed rule. */
const DIGITS = range(1, 9).map((s) => { let x = s * 7919 + 12345; return range(0, 7).map(() => range(0, 7).map(() => { x = (x * 1103515245 + 12345) % 2147483648; return Math.floor(x / 65536) % 10; })); }), swap = (d) => (d === 2 ? 5 : 2);

const TWO = {
  17: {
    title: 'Odd numbers that build squares', ...PIX,
    beats: [
      { say: 'The first four odd numbers, as rows of dots: 1, 3, 5 and 7.' },
      { say: 'Bend the 3 round the 1, and you have a 2 by 2 square.' },
      { say: 'Bend the 5 round that, then the 7. Each odd number wraps the square into the next one: 1, 4, 9, 16.' },
      { say: 'Four pictures don’t settle the fifth case. So look at any $n$ by $n$ square. The next layer needs $n$ dots up the side, $n$ along the top and 1 corner.' },
      { say: 'That is $2n + 1$, exactly the next odd number. So if the claim holds for $n$, it holds for $n + 1$, whatever $n$ is.' },
      { say: 'The claim holds for 1, so it holds for 2, so for 3, and so on without end. That is induction: one start, and one step that always works.' },
      { say: 'Choose how many odd numbers to add. Which part of the picture is the step, and which part is the case before?' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 1, max: 12, step: 1, value: 6 }],
    draw(g, at, v) {
      const end = at(6), n = end > 0.5 ? v.n : 4, s = end > 0.5 ? Math.min(34, 204 / n) : 34, x0 = 44, y0 = 252, bend = [1, at(1), during(at(2), 0, 0.55), during(at(2), 0.45, 1)], fade = end > 0 ? Math.abs(2 * end - 1) : 1, any = at(3) * (1 - end);
      range(1, n).forEach((k) => { const c = HUES[(k - 1) % 4], t = end > 0.5 ? 1 : bend[k - 1], glow = end > 0.5 ? (k === n ? 1 : 0.45) : 1 - 0.55 * any * (k < 4 ? 1 : 0); range(0, 2 * k - 2).forEach((i) => { const square = i < k ? [k - 1, i] : [2 * k - 2 - i, k - 1], row = [i, 1.45 * (k - 1)], p = mix(row, square, t); g.dot([x0 + s * (p[0] + 0.5), y0 - s * (p[1] + 0.5)], { c, r: Math.max(5, s * 0.33), o: glow * fade * turn(at(0), Math.min(22, i + k * k), 23) }); }); });
      const side = 3 * s; g.rect(x0 + 1, y0 - side - 1, side, side, { c: 'ink', w: 2.5, fill: 0.04, o: any }); g.tex('n \\times n', [x0 + side / 2, y0 + 17], { size: 18, o: any }); g.rect(x0 + 3 * s + 2, y0 - 3 * s, s - 3, 3 * s - 2, { c: 'pink', w: 2, fill: 0.06, o: any }); g.rect(x0 + 1, y0 - 4 * s, 3 * s - 2, s - 3, { c: 'pink', w: 2, fill: 0.06, o: any }); g.rect(x0 + 3 * s + 2, y0 - 4 * s, s - 3, s - 3, { c: 'pink', w: 2, fill: 0.06, o: any }); g.tex('n', [x0 + 4 * s + 16, y0 - 1.5 * s], { c: 'pink', size: 19, o: any }); g.tex('n', [x0 + 1.5 * s, y0 - 4 * s - 16], { c: 'pink', size: 19, o: any }); g.tex('1', [x0 + 4 * s + 12, y0 - 4 * s - 10], { c: 'pink', size: 17, o: any });
      const X = 316, sums = ['1 = 1^2', '1 + 3 = 2^2', '1 + 3 + 5 = 3^2', '1 + 3 + 5 + 7 = 4^2'], on = [at(1), at(1), during(at(2), 0.2, 0.5), during(at(2), 0.7, 1)]; sums.forEach((t, i) => g.tex(t, [X, 80 + 30 * i], { size: 16, c: HUES[i], o: on[i] * (1 - at(3)) }));
      g.tex('n^2 + (2n + 1)', [X, 96], { size: 19, o: at(4) * (1 - end) }); g.tex('= (n + 1)^2', [X, 126], { size: 19, o: during(at(4), 0.5, 1) * (1 - end) }); range(1, 4).forEach((k) => { const x = 236 + (k - 1) * 38, o = turn(at(5), k, 5) * (1 - end); g.node(String(k), [x, 190], { c: 'green', r: 11, o }); g.arrow([x + 13, 190], [x + 26, 190], { c: 'green', w: 2, o }); }); g.text('…', [386, 188], { c: 'green', size: 16, o: at(5) * (1 - end) });
      if (end > 0.5) { g.tex(`${(n - 1) ** 2} + ${2 * n - 1} = ${n * n}`, [326, 130], { size: 17, o: fade }); g.text('the case before,\nplus one layer', [322, 172], { size: 13, c: 'soft', o: fade }); }
    },
  },
  17.1: {
    title: 'Covering a board by cutting it in four', ...PIX,
    beats: [
      { say: 'A 2 by 2 board with one square missing. An L-shaped tile of three squares covers the rest exactly.' },
      { say: 'Now a 4 by 4 board, with any one square missing. Can L-tiles cover all of it?' },
      { say: 'Cut it into four quarters. One quarter has a missing square, so we know how to do it. The other three are whole.' },
      { say: 'Lay one tile over the centre, so that it takes one square from each whole quarter. Now all four quarters have exactly one square missing.' },
      { say: 'And a 2 by 2 board with one square missing is the case we have done.' },
      { say: 'An 8 by 8 board: one tile over the centre leaves four 4 by 4 boards with a square missing. The same step works at every size.' },
      { say: 'So every $2^n$ by $2^n$ board can be covered. Drag the missing square, change the size, and see where the first tile must go.' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 1, max: 4, step: 1, value: 3 }],
    state: { hole: [1, 2] }, drag: [{ at: (v) => { const N = 2 ** v.n, s = 248 / N; return [26 + (Math.min(v.hole[0], N - 1) + 0.5) * s, 274 - (Math.min(v.hole[1], N - 1) + 0.5) * s]; }, set: (v, [x, y]) => { const N = 2 ** v.n, s = 248 / N; v.hole = [clamp(Math.floor((x - 26) / s), 0, N - 1), clamp(Math.floor((274 - y) / s), 0, N - 1)]; } }],
    draw(g, at, v) {
      const end = at(6), n = end > 0.5 ? v.n : at(5) > 0 ? 3 : at(1) > 0 ? 2 : 1, N = 2 ** n, from = at(5) > 0 && end <= 0.5 ? mix(4, 8, during(at(5), 0, 0.4)) : at(1) > 0 && end <= 0.5 ? mix(2, 4, at(1)) : N, s = 248 / from, x0 = 26, y0 = 274, hole = end > 0.5 ? v.hole.map((z) => Math.min(z, N - 1)) : n === 1 ? [1, 0] : HOLE, fade = end > 0 ? Math.abs(2 * end - 1) : 1;
      const cell = ([a, b], o) => { const l = Math.min(s, 248 - a * s), h = Math.min(s, 248 - b * s); if (l > 0.5 && h > 0.5) g.rect(x0 + a * s, y0 - b * s - h, l, h, o); };
      range(0, N - 1).forEach((a) => range(0, N - 1).forEach((b) => cell([a, b], { c: 'soft', w: 1, fill: 0.06, o: 0.55 * fade }))); const grow = n === 2 && end === 0 ? at(1) : 1; if (grow < 1) cell([1, 0], { c: 'ink', w: 2, fill: 0.95, o: 1 - during(grow, 0, 0.45) }); cell(hole, { c: 'ink', w: 2, fill: 0.95, o: fade * during(grow, 0.55, 1) });
      const show = (d) => (end > 0.5 ? 1 : n === 1 ? at(0) : n === 2 ? [at(3), at(4)][d] : [during(at(5), 0.4, 0.65), during(at(5), 0.6, 0.85), during(at(5), 0.8, 1)][d]);
      const old = end > 0.5 ? 0 : at(5) > 0 ? 1 - during(at(5), 0, 0.3) : 0, lay = (N, op, H = hole) => tiles(0, 0, N, H).forEach((t, i) => { const o = op(t.depth), c = t.depth === 0 && N > 2 ? 'yellow' : ['blue', 'green', 'pink', 'red'][(i + t.depth) % 4]; t.cells.forEach((q) => g.rect(x0 + q[0] * s + 1.5, y0 - (q[1] + 1) * s + 1.5, s - 3, s - 3, { c, w: 0, fill: 0.8, o })); t.cells.forEach((q, j) => t.cells.slice(j + 1).forEach((p) => { if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) === 1) g.line([[x0 + (q[0] + 0.5) * s, y0 - (q[1] + 0.5) * s], [x0 + (p[0] + 0.5) * s, y0 - (p[1] + 0.5) * s]], { c, w: clamp(s * 0.35, 4, 20), o }); })); }); if (old > 0) lay(4, () => old); if (grow < 1) lay(2, () => 1 - during(grow, 0, 0.45), [1, 0]); lay(N, (d) => show(d) * fade);
      const cut = Math.max(at(2), end); if (n > 1) { const h = (N / 2) * s, w = Math.min(248, N * s); if (h < 247.5) g.line([[x0 + h, y0], [x0 + h, y0 - w]], { c: 'ink', w: 3, o: cut * fade, upto: at(2) }); if (h < 247.5) g.line([[x0, y0 - h], [x0 + w, y0 - h]], { c: 'ink', w: 3, o: cut * fade, upto: at(2) }); }
      const X = 336; g.text(`${N} × ${N}`, [X, 60], { size: 20, bold: true, o: fade }); g.text('white: missing', [X, 88], { size: 13, c: 'soft', o: fade * at(0) }); g.text('yellow: first tile', [X, 110], { size: 13, c: 'yellow', o: n > 1 ? at(3) * fade : 0 }); const k = (N * N - 1) / 3; g.text(`${k} tile${k > 1 ? 's' : ''}`, [X, 150], { size: 15, o: fade * (n === 1 ? at(0) : n === 2 ? at(4) : 1) }); g.tex(`3 \\times ${k} + 1 = ${N * N}`, [X, 176], { size: 15, c: 'soft', o: fade * (n === 1 ? at(0) : n === 2 ? at(4) : 1) });
      const q = at(2) * (1 - at(5)); g.text('quarters missing\na square: ' + (at(3) > 0.5 ? 'all 4' : '1 of 4'), [X, 226], { size: 13, c: at(3) > 0.5 ? 'green' : 'soft', o: q });
    },
  },
  18: {
    title: 'How many first cases does the step need?', ...PIX,
    beats: [
      { say: 'You have stamps worth 3p and 5p, as many as you like. Go through the totals and light up each one you can make.' },
      { say: 'The totals 1, 2, 4 and 7 can’t be made. After that nothing seems to fail. How could we be sure for ever?' },
      { say: 'Fold the line into rows of three. Moving down one row adds 3, which is one more 3p stamp.' },
      { say: 'So once a total is lit, everything below it is lit too. Each column needs only its first lit number: 10, 5 and 3.' },
      { say: 'Put it as induction: 8, 9 and 10 can be made, and $n$ follows from $n - 3$. Reaching back three steps needs three first cases.' },
      { say: 'Check only 8 and 9, and the first column is left without support. The step was right, but the start was too small.' },
      { say: 'Change the stamps. For which pairs do some columns never light up at all?' },
    ],
    controls: [{ id: 'a', label: 'first stamp', min: 2, max: 6, step: 1, value: 3 }, { id: 'b', label: 'second stamp', min: 3, max: 9, step: 1, value: 5 }],
    draw(g, at, v) {
      const a = v.a, b = v.b, end = at(6), rows = 8, many = a * rows, can = (n) => range(0, Math.floor(n / b)).some((k) => (n - k * b) % a === 0), w = Math.min(54, 250 / a), h = 31, x0 = 150 - (a * w) / 2, fold = at(2);
      const line = (n) => [21 + ((n - 1) % 12) * 32.6, 110 + Math.floor((n - 1) / 12) * 50], spot = (n) => [x0 + ((n - 1) % a) * w + w / 2, 30 + Math.floor((n - 1) / a) * h + 6], weak = at(5) * (1 - end), first = range(1, a).map((c) => range(0, 40).map((k) => c + k * a).find(can)), start = range(1, 200).find((n) => range(0, a - 1).every((k) => can(n + k)));
      range(1, many).forEach((n) => { const p = mix(line(n), spot(n), fold), lit = can(n) ? turn(at(0), n, many, 0.2) : 0, red = can(n) ? 0 : at(1), sz = mix(28, Math.min(46, w - 6), fold), lost = weak > 0.5 && n >= 10 && n % a === 10 % a; g.rect(p[0] - sz / 2, p[1] - 12, sz, 24, { c: lit > 0.5 ? (lost ? 'soft' : 'green') : red > 0.5 ? 'red' : 'soft', w: 1.5, fill: lit > 0.5 ? (lost ? 0.05 : 0.3) : 0.04 + 0.3 * red }); g.text(String(n), p, { size: 14, bold: lit > 0.5, c: lit > 0.5 && !lost ? 'ink' : red > 0.5 && !lit ? 'red' : 'soft' }); });
      const down = at(3); range(1, many - a).forEach((n) => { if (!can(n) || (weak > 0.5 && n >= 10 && n % a === 10 % a)) return; const p = spot(n); g.arrow([p[0], p[1] + 11], [p[0], p[1] + 21], { c: 'yellow', w: 2, o: turn(down, n, many) }); });
      first.forEach((n) => { if (!n || n > many) return; const p = spot(n), sz = Math.min(46, w - 6); g.rect(p[0] - sz / 2 - 2, p[1] - 14, sz + 4, 28, { c: 'yellow', w: 2.5, fill: 0, o: down * (1 - at(4) * (1 - end)) }); });
      const base = at(4) * (1 - end); if (start) range(0, a - 1).forEach((k) => { if (start + k > many) return; const p = spot(start + k), sz = Math.min(46, w - 6), off = k === a - 1 ? 1 - weak : 1; g.rect(p[0] - sz / 2 - 2, p[1] - 14, sz + 4, 28, { c: 'blue', w: 3, fill: 0, o: base * off }); });
      const X = 328; g.text('one row down:', [X, 56], { size: 13, c: 'soft', o: fold }); g.text(`add ${a}`, [X, 78], { size: 16, c: 'yellow', bold: true, o: fold }); g.text(weak > 0.5 ? 'checked: 8, 9' : 'checked: 8, 9, 10', [X, 130], { size: 14, c: 'blue', o: base }); g.text(weak > 0.5 ? 'column 1 unproved' : 'all later totals\nfollow', [X, 166], { size: 13, c: weak > 0.5 ? 'red' : 'green', o: base });
      const last = first.every(Boolean) ? Math.max(...first) - a : null; g.text(last === null ? 'infinitely many\ngaps' : last < 1 ? 'no gaps' : `last gap: ${last}`, [X, 140], { size: 15, bold: true, c: last === null ? 'red' : 'green', o: end }); g.text(`${a}p and ${b}p`, [X, 104], { size: 14, o: end });
    },
  },
  19: {
    title: 'Every positive fraction, in one list', ...PIX,
    beats: [
      { say: 'Every positive fraction has a place in this table: row by numerator, column by denominator. It goes on for ever both ways.' },
      { say: 'Try to list them row by row. The first row never ends, so $\\frac 21$ would never get its turn.' },
      { say: 'Go by diagonals instead. On each one, numerator plus denominator is constant, so it has only finitely many fractions.' },
      { say: 'Now $\\frac 32$ must wait only for the diagonals before its own. Every fraction gets its turn after finitely many steps.' },
      { say: 'Skip any fraction not in lowest terms, since its value has been listed already. What is left is a list with each positive rational exactly once.' },
      { say: 'So the positive rationals can be paired off with $1, 2, 3, \\dots$: they are countable. Choose a fraction. When is it reached?' },
    ],
    controls: [{ id: 'p', label: 'numerator', min: 1, max: 6, step: 1, value: 3 }, { id: 'q', label: 'denominator', min: 1, max: 6, step: 1, value: 2 }],
    draw(g, at, v) {
      const w = 46, h = 42, x0 = 32, y0 = 34, pos = (p, q) => [x0 + (q - 1) * w, y0 + (p - 1) * h], end = at(5), hot = `${v.p}/${v.q}`, all = range(2, 7).flatMap((s) => range(1, s - 1).map((q) => [s - q, q]));
      const bad = at(1) * (1 - at(2)); g.arrow([x0 - 12, y0 + 17], [x0 + 6 * w + 4, y0 + 17], { c: 'red', w: 3, o: bad, upto: at(1) }); g.text('no end', [x0 + 6 * w + 32, y0 + 17], { c: 'red', size: 13, o: during(bad, 0.6, 1) });
      const walk = at(2); range(2, 7).forEach((s, i) => g.line([pos(s - 1, 1), pos(1, s - 1)].map(([x, y], k) => [x + (k ? 14 : -14), y + (k ? -13 : 13)]), { c: 'blue', w: 26, o: 0.24 * turn(walk, i, 6), upto: turn(walk, i, 6) }));
      range(1, 6).forEach((p) => range(1, 6).forEach((q) => { const [x, y] = pos(p, q), rep = gcd(p, q) > 1, dim = rep ? 1 - 0.75 * at(4) : 1, i = all.findIndex(([a, b]) => a === p && b === q), num = at(4) > 0.5 ? RANK[`${p}/${q}`] : i + 1, chosen = end > 0.5 && p === v.p && q === v.q; g.text(`${p}/${q}`, [x, y], { size: 15, bold: !rep, c: rep && at(4) > 0.5 ? 'red' : chosen ? 'yellow' : 'ink', o: dim * turn(at(0), p + q, 13) }); if (i >= 0 || at(4) > 0.5) g.text(num ? String(num) : '', [x + 17, y + 13], { size: 11, c: 'yellow', o: (i >= 0 ? 1 : during(at(4), 0.5, 1) * 0.9) * turn(at(3), i < 0 ? 21 : i, 21) * (rep ? 1 - at(4) : 1) }); }));
      const goal = end > 0 ? [v.p, v.q] : [3, 2], trail = all.filter(([p, q]) => gcd(p, q) === 1), stop = trail.findIndex(([p, q]) => p === goal[0] && q === goal[1]), c = end > 0 && end < 1 && stop > 0 ? mix(pos(...trail[Math.floor(end * stop)]), pos(...trail[Math.min(stop, Math.floor(end * stop) + 1)]), (end * stop) % 1) : pos(...goal); g.rect(c[0] - 21, c[1] - 18, 46, 40, { c: 'yellow', w: 2.5, fill: 0, o: at(3) });
      const low = gcd(v.p, v.q), key = `${v.p / low}/${v.q / low}`, X = 344; g.text(end > 0.5 ? hot : '3/2', [X, 90], { size: 22, bold: true, c: 'yellow', o: at(3) }); g.text(end > 0.5 && low > 1 ? `is ${key}, listed as` : 'is number', [X, 118], { size: 13, c: 'soft', o: at(3) }); g.text(String(at(4) > 0.5 ? RANK[end > 0.5 ? key : '3/2'] : 8), [X, 144], { size: 22, bold: true, o: at(3) }); g.text('in the list', [X, 170], { size: 13, c: 'soft', o: at(3) });
    },
  },
  19.1: {
    title: 'A number that is missing from the list', ...PIX,
    beats: [
      { say: 'Suppose somebody claims to have a list of every real number between 0 and 1, written as decimals. Here is how it starts.' },
      { say: 'Mark the first digit of the first number, the second digit of the second number, and so on down the diagonal.' },
      { say: 'Build a new number. In each place write 2, unless the marked digit is 2. Then write 5.' },
      { say: 'It is not number 1, because they differ in the 1st place. It is not number 2, because they differ in the 2nd.' },
      { say: 'In general it differs from number $n$ in place $n$. So it is nowhere on the list, however far the list goes.' },
      { say: 'Two decimals can name one number only when one ends in 9s and the other in 0s. Using just 2 and 5 rules that out.' },
      { say: 'So no list holds them all: the reals are uncountable. Try another list, and pick a row. Could the new number ever match it?' },
    ],
    controls: [{ id: 'list', label: 'list', min: 1, max: 9, step: 1, value: 1 }, { id: 'row', label: 'compare with row', min: 1, max: 8, step: 1, value: 5 }],
    draw(g, at, v) {
      const end = at(6), D = DIGITS[v.list - 1], w = 31, h = 26, x0 = 88, y0 = 26, bottom = 262, cell = (i, j) => [x0 + w * j, y0 + h * i], scan = at(4) < 1 && at(4) > 0 ? 2 + Math.min(5, Math.floor(at(4) * 6)) : at(3) > 0 && at(4) === 0 ? (at(3) < 0.5 ? 0 : 1) : end > 0.5 ? v.row - 1 : -1;
      D.forEach((r, i) => { const o = turn(at(0), i, 8); g.text(String(i + 1), [26, y0 + h * i], { size: 13, c: 'soft', o }); g.text('0.', [62, y0 + h * i], { size: 16, mono: true, o }); r.forEach((d, j) => g.text(String(d), cell(i, j), { size: 16, mono: true, bold: i === j, c: i === j && at(1) > 0.4 ? 'yellow' : 'ink', o: o * (scan >= 0 && i !== scan ? 0.45 : 1) })); g.text('…', [x0 + 8 * w, y0 + h * i], { size: 15, c: 'soft', o }); });
       range(0, 7).forEach((i) => g.dot(cell(i, i), { c: 'yellow', r: 12, ring: true, w: 2, o: turn(at(1), i, 8) }));
      g.line([[20, bottom - 22], [350, bottom - 22]], { c: 'faint', w: 1.5, o: at(2) }); g.text('new', [28, bottom], { size: 13, c: 'green', bold: true, o: at(2) }); g.text('0.', [62, bottom], { size: 16, mono: true, c: 'green', o: at(2) });
      range(0, 7).forEach((i) => { const t = turn(at(2), i, 8), p = mix(cell(i, i), [x0 + w * i, bottom], t); if (t > 0) g.text(String(t < 0.5 ? D[i][i] : swap(D[i][i])), p, { size: 17, mono: true, bold: true, c: t < 0.5 ? 'yellow' : 'green' }); }); g.text('…', [x0 + 8 * w, bottom], { size: 15, c: 'green', o: at(2) });
      if (scan >= 0) { const c = cell(scan, scan); g.rect(48, c[1] - 12, 278, 24, { c: 'blue', w: 2, fill: 0.08 }); g.line([[c[0], c[1] + 13], [c[0], bottom - 12]], { c: 'red', w: 2, dash: true }); g.rect(c[0] - 13, bottom - 12, 26, 24, { c: 'red', w: 2, fill: 0 }); g.text(`${D[scan][scan]} ≠ ${swap(D[scan][scan])}`, [362, c[1]], { c: 'red', size: 14, bold: true }); }
      g.text('0.4999… = 0.5000…', [224, 288], { size: 13, mono: true, c: 'pink', o: at(5) * (1 - end) }); g.text(`differs in place ${v.row}`, [224, 288], { size: 13, c: 'red', o: during(end, 0.5, 1) });
    },
  },
  20: {
    title: 'The band and the place where the dots stay in', view: [-5, 44, -1.75, 3.5], stretch: true,
    beats: [
      { say: 'The terms $1 + \\frac{2(-1)^n}{n}$, one dot for each $n$. They jump about 1 and seem to settle there. What does “settle” mean exactly?' },
      { say: 'Somebody names a tolerance $\\varepsilon$, here 0.5. That marks a band around 1.' },
      { say: 'Find a place $N$ from which every dot lies in the band. The early dots may do as they like.' },
      { say: 'They come back with a smaller $\\varepsilon$. You answer with a larger $N$.' },
      { say: 'Converging to 1 means that every $\\varepsilon > 0$ has such an $N$. No picture shows all the dots, so a proof uses $\\frac 2n < \\varepsilon$ once $n > \\frac 2\\varepsilon$.' },
      { say: 'Compare $(-1)^n$. With $\\varepsilon = 0.5$ the dots leave the band for ever, so no $N$ works, and 1 is not the limit.' },
      { say: 'Back to the first sequence. Halve $\\varepsilon$ and look at $N$. What happens to it, and why?' },
    ],
    controls: [{ id: 'e', label: '$\\varepsilon$', min: 0.06, max: 1.2, step: 0.02, value: 0.24, format: (x) => fix(x) }],
    draw(g, at, v) {
      const jump = at(5) * (1 - at(6)), big = 0.5, e = mix(mix(big, v.e, at(3)), big, jump), N = reach(e), term = (n) => mix(1 + (2 * (-1) ** n) / n, (-1) ** n, jump), band = at(1), here = at(2);
      g.rect(0, 1 - e * band, 43, 2 * e * band, { c: 'yellow', w: 0, fill: 0.2, o: band }); [1 - e, 1 + e].forEach((y) => g.line([[0, mix(1, y, band)], [43, mix(1, y, band)]], { c: 'yellow', w: 1.5, o: band })); g.axes({ x: [0, 43], y: [-1.35, 3.3], step: 10, ystep: 1 }); g.line([[0, 1], [43, 1]], { c: 'ink', w: 1.5, dash: true, o: 0.6 });
      range(1, 42).forEach((n) => { const y = term(n), ok = Math.abs(y - 1) < e - 1e-9; g.dot([n, y], { r: 4, c: band > 0.5 ? (ok ? 'green' : 'red') : 'blue', o: turn(at(0), n, 42, 0.2) }); });
      const o = here * (1 - jump); g.line([[N, -1.35], [N, 3]], { c: 'pink', w: 2.5, o }); g.arrow([N, 2.6], [Math.min(43, N + 9), 2.6], { c: 'pink', w: 2.5, o }); const left = N > 26; g.tex(`N = ${N}`, [N, 3.1], { c: 'pink', size: 17, dx: left ? -8 : 8, align: left ? 'right' : 'left', o }); g.text('no N works', [22, 2.6], { c: 'red', size: 15, bold: true, o: during(jump, 0.6, 1) });
      g.tex(`\\varepsilon = ${e.toFixed(2)}`, [42.5, 1 + e], { c: 'yellow', size: 16, dy: -13, align: 'right', o: band }); g.tex(`\\tfrac{2}{\\varepsilon} = ${(2 / e).toFixed(1)}`, [36, -1.1], { size: 16, c: 'soft', dy: 6, o: Math.max(at(4) * (1 - at(5)), at(6)) });
    },
  },
  20.1: {
    title: 'A window that keeps the graph inside the box', view: [-0.35, 2.55, -0.45, 2.95], stretch: true,
    beats: [
      { say: 'Near $x = 1$ the graph of $x^2$ runs close to height 1. How close is it, and for which $x$?' },
      { say: 'First a tolerance for the output: the heights within $\\varepsilon$ of 1.' },
      { say: 'Now try a window for the input, $x$ within $\\delta$ of 1. This one is too wide. The red part of the graph leaves the band.' },
      { say: 'Narrow the window until the graph enters and leaves through the sides of the box, never through the top or bottom.' },
      { say: 'A smaller $\\varepsilon$ needs a smaller $\\delta$. The limit is 1 when every $\\varepsilon > 0$ has some $\\delta > 0$ that works.' },
      { say: 'If the graph jumps at 1, a small $\\varepsilon$ defeats every $\\delta$: however narrow the window, half of it is outside the band.' },
      { say: 'For $x^2$, set $\\varepsilon$, then find the widest $\\delta$ that fits. Does the top or the bottom of the band stop you first?' },
    ],
    controls: [{ id: 'e', label: '$\\varepsilon$', min: 0.1, max: 0.9, step: 0.05, value: 0.4, format: (x) => fix(x) }, { id: 'd', label: '$\\delta$', min: 0.02, max: 0.8, step: 0.02, value: 0.14, format: (x) => fix(x) }],
    draw(g, at, v) {
      const jump = at(5) * (1 - at(6)), e = mix(mix(0.7, v.e, at(4)), 0.4, jump), d = mix(mix(mix(0.62, 0.28, at(3)), v.d, at(4)), 0.3, jump), up = 0.8 * jump, f = (x) => x * x + (x > 1 ? up : 0), band = at(1), win = at(2), bad = (x) => Math.abs(f(x) - 1) >= e;
      g.axes({ x: [-0.25, 2.5], y: [-0.25, 2.9], step: 1, ystep: 1 }); g.rect(0, 1 - e * band, 2.45, 2 * e * band, { c: 'yellow', w: 1.5, fill: 0.16, o: band }); g.rect(1 - d, 0, 2 * d, 2.5, { c: 'pink', w: 1.5, fill: 0.14, o: win }); g.rect(1 - d, 1 - e, 2 * d, 2 * e, { c: 'ink', w: 2.5, fill: 0, o: win });
      g.plot(f, -0.2, 1, { c: 'blue', w: 3, upto: during(at(0), 0, 0.6) }); g.plot((x) => f(Math.max(x, 1 + 1e-9)), 1, 1.6, { c: 'blue', w: 3, upto: during(at(0), 0.6, 1) }); if (win > 0.5) for (const [a, b] of [[1 - d, 1], [1 + 1e-9, 1 + d]]) g.plot((x) => (bad(x) ? f(x) : NaN), a, b, { c: 'red', w: 5 });
      g.dot([1, 1], { r: 6, o: at(0) }); const fits = !range(1, 400).some((i) => bad(1 + (d * i) / 400.5) || bad(1 - (d * i) / 400.5));
      g.tex(`\\varepsilon = ${e.toFixed(2)}`, [2.45, 1 + e], { c: 'yellow', size: 15, dy: -12, align: 'right', o: band }); g.tex(`\\delta = ${d.toFixed(2)}`, [1, -0.25], { c: 'pink', size: 15, dy: 6, o: win }); g.text(jump > 0.5 ? 'no δ works here' : fits ? 'this δ works' : 'this δ is too wide', [2.5, 2.78], { align: 'right', size: 14, bold: true, c: fits ? 'green' : 'red', o: win });
    },
  },
  21: {
    title: 'Moves that put a triangle back in place', ...PIX,
    beats: [
      { say: 'Lift an equal-sided triangle out of its frame, turn it 120° anticlockwise, and it fits again. Only the letters have moved.' },
      { say: 'Flip it about the upright axis. It fits again. Moves like these are the symmetries of the triangle.' },
      { say: 'Do one after the other and you get another symmetry. On the left: turn, then flip. On the right: flip, then turn.' },
      { say: 'The two results are different. So the order matters, and this group is not commutative.' },
      { say: 'There are exactly 6 symmetries. The letters can be arranged in only $3 \\times 2 \\times 1 = 6$ ways, and each way comes from some move.' },
      { say: 'Each move can be undone by one of the six, so all six triangles go back to the start. A turn by 120° is undone by a turn by 240°, and a flip undoes itself.' },
      { say: 'Choose two moves. Which pairs give the same result in either order? The axes stay fixed in the frame.' },
    ],
    controls: [{ id: 'p', label: 'first', min: 0, max: 5, step: 1, value: 1, format: (i) => BRIEF[i] }, { id: 'q', label: 'second', min: 0, max: 5, step: 1, value: 3, format: (i) => BRIEF[i] }],
    draw(g, at, v) {
      const frame = (c, r, o) => g.poly(CORNERS.map((p) => [c[0] + 1.13 * r * p[0], c[1] - 1.13 * r * p[1]]), { c: 'faint', fill: 0, w: 3, o }), end = at(6), I = [1, 0, 0, 1], two = at(2) * (1 - at(4)), six = at(4) * (1 - end), solo = 1 - during(at(2), 0, 0.3), P = MOVES[1], Q = MOVES[3];
      const m = at(1) > 0 ? mul(part(Q, during(at(1), 0.25, 1)), part(P, 1 - during(at(1), 0, 0.2))) : part(P, at(0)), mid = [200, 168]; g.line([[200, 24], [200, 262]], { c: 'soft', w: 1.5, dash: true, o: solo * at(1) }); frame(mid, 110, solo); triangle(g, mid, 110, m, solo, 24); g.text(at(1) > 0.2 ? 'flip about the upright axis' : 'turn by 120°', [200, 280], { size: 14, c: 'soft', o: solo * Math.max(at(0), at(1)) });
      const t1 = during(at(2), 0.3, 0.6), t2 = during(at(2), 0.65, 1), pair = (A, B, k) => mul(part(B, t2), part(A, k ? t1 : t1)), show = (c, A, B, o) => { frame(c, 78, o); triangle(g, c, 78, pair(A, B), o, 19); };
      if (two > 0) { show([105, 150], P, Q, two * during(at(2), 0.1, 0.3)); show([295, 150], Q, P, two * during(at(2), 0.1, 0.3)); g.text('turn, then flip', [105, 32], { size: 14, c: 'blue', o: two }); g.text('flip, then turn', [295, 32], { size: 14, c: 'yellow', o: two }); g.tex('\\ne', [200, 150], { size: 30, c: 'red', o: two * at(3) }); g.text('different corners on top', [200, 262], { size: 14, c: 'red', o: two * at(3) }); }
      MOVES.forEach((M, i) => { const c = [72 + (i % 3) * 128, 82 + Math.floor(i / 3) * 142], o = six * turn(at(4), i, 6), back = part(M, 1 - during(at(5), 0.1, 0.6)); frame(c, 48, o); if (at(5) > 0.6) g.poly(CORNERS.map((p) => [c[0] + 1.13 * 48 * p[0], c[1] - 1.13 * 48 * p[1]]), { c: 'green', fill: 0, w: 3, o: o * during(at(5), 0.6, 0.9) }); triangle(g, c, 48, at(5) > 0 ? back : part(M, turn(at(4), i, 6)), o, 14); const inv = nameOf(range(0, 5).map((j) => part(MOVES[j], 1)).find((q) => same4(mul(q, part(M, 1)), I))); g.text(at(5) > 0.1 ? `${M[0]},\nthen ${inv}` : M[0], [c[0], c[1] + 46], { size: 12, c: at(5) > 0.1 ? 'green' : 'soft', o }); }); if (at(5) && !end) g.text('all six are back where they started', [200, 14], { size: 13, c: 'green', o: during(at(5), 0.6, 0.9) });
      if (end > 0.4) { const A = MOVES[v.p], B = MOVES[v.q], ab = mul(part(B, 1), part(A, 1)), ba = mul(part(A, 1), part(B, 1)), o = during(end, 0.4, 1), eq = same4(ab, ba); [[105, ab, 'first, then second', 'blue'], [295, ba, 'second, then first', 'yellow']].forEach(([x, M, s, c]) => { frame([x, 140], 72, o); triangle(g, [x, 140], 72, M, o, 18); g.text(s, [x, 32], { size: 14, c, o }); g.text(nameOf(M), [x, 212], { size: 14, o }); }); g.tex(eq ? '=' : '\\ne', [200, 140], { size: 30, c: eq ? 'green' : 'red', o }); g.text('axis 1 is upright; axes 2 and 3 are 60° and 120° round from it', [200, 270], { size: 12, c: 'soft', o }); }
    },
  },
};

// ---------- 23. A sphere seen from a little above the equator
const BALL = [150, 150, 118], VIEW = rad(40), look = ([x, y, z]) => { const u = y * Math.cos(VIEW) + z * Math.sin(VIEW), w = z * Math.cos(VIEW) - y * Math.sin(VIEW); return { p: [BALL[0] + BALL[2] * x, BALL[1] - BALL[2] * w], front: u > -1e-6 }; };
const spot = (colat, lon) => [Math.sin(colat) * Math.sin(lon), Math.sin(colat) * Math.cos(lon), Math.cos(colat)], dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** The way from a to b along the sphere, as n + 1 points. */
const walk3 = (a, b, n = 40) => { const w = Math.acos(clamp(dot3(a, b), -1, 1)); return range(0, n).map((i) => (w < 1e-9 ? a : a.map((x, j) => (Math.sin((1 - i / n) * w) * x + Math.sin((i / n) * w) * b[j]) / Math.sin(w)))); };
const toward = (a, b) => { const d = dot3(a, b), t = b.map((x, i) => x - d * a[i]), l = Math.hypot(...t); return t.map((x) => x / l); };
const curve = (g, pts, o) => { let run = []; const put = () => { if (run.length > 1) g.line(run, o); run = []; }; pts.forEach((q) => { const s = look(q); if (s.front) run.push(s.p); else put(); }); put(); };
const wedge = (g, v, a, b, r, o) => { const s = toward(v, a), t = toward(v, b), w = Math.acos(clamp(dot3(s, t), -1, 1)); g.poly([look(v).p, ...range(0, 14).map((i) => { const k = [Math.sin((1 - i / 14) * w) / Math.sin(w), Math.sin((i / 14) * w) / Math.sin(w)], d = s.map((x, j) => k[0] * x + k[1] * t[j]); return look(v.map((x, j) => Math.cos(r) * x + Math.sin(r) * d[j])).p; })], { fill: 0.55, w: 1.5, ...o }); };

// ---------- 24. The curve y² = x³ − 4x + 4, walked by one number s: x = root + s², y with the sign of s
const cubic = (x) => x ** 3 - 4 * x + 4, ROOT = (() => { let a = -3, b = -2; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (cubic(m) < 0) a = m; else b = m; } return b; })(), onCubic = (s) => [ROOT + s * s, Math.sign(s) * Math.sqrt(Math.max(0, cubic(ROOT + s * s)))], place = (x, sign) => sign * Math.sqrt(x - ROOT);
const third = (P, Q) => { const same = Math.hypot(P[0] - Q[0], P[1] - Q[1]) < 1e-4; if (!same && Math.abs(P[0] - Q[0]) < 1e-4) return null; if (same && Math.abs(P[1]) < 1e-3) return null; const m = same ? (3 * P[0] ** 2 - 4) / (2 * P[1]) : (Q[1] - P[1]) / (Q[0] - P[0]), x = m * m - P[0] - Q[0]; return { m, p: [x, P[1] + m * (x - P[0])] }; };
const slideOn = (v, k, [x, y]) => { let best = 0, d = 1e9; for (let i = -240; i <= 240; i++) { const s = i / 100, p = onCubic(s), e = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (e < d) { d = e; best = s; } } v[k] = best === 0 ? 0.01 : best; };

// ---------- 38. A cube, its flat picture, and its edges
const CUBE = range(0, 7).map((i) => [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]);
const solid = (k) => { // a prism on a k-sided face: outer ring 0..k-1, inner ring k..2k-1
  const edges = [...range(0, k - 1).map((i) => [i, (i + 1) % k]), ...range(0, k - 1).map((i) => [k + i, k + ((i + 1) % k)]), ...range(0, k - 1).map((i) => [i, k + i])], ring = range(0, k - 1), faces = [ring, ring.map((i) => k + i), ...ring.map((i) => [i, (i + 1) % k, k + ((i + 1) % k), k + i])];
  const has = (f, [a, b]) => { const i = f.indexOf(a), j = f.indexOf(b); return i >= 0 && j >= 0 && (Math.abs(i - j) === 1 || Math.abs(i - j) === f.length - 1); }, wet = new Set([0]), order = [], left = new Set(edges);
  for (let again = true; again;) { again = false; for (const e of edges) { if (!left.has(e)) continue; const [p, q] = range(0, k + 1).filter((f) => has(faces[f], e)); if (wet.has(p) !== wet.has(q)) { order.push({ e, face: wet.has(p) ? q : p }); wet.add(p); wet.add(q); left.delete(e); again = true; break; } } }
  const alive = new Set(range(0, 2 * k - 1)), trim = []; for (let i = 0; i < 2 * k - 1; i++) { const v = [...alive].reverse().find((x) => [...left].filter((e) => e.includes(x)).length === 1), e = [...left].find((z) => z.includes(v)); left.delete(e); alive.delete(v); trim.push({ e, v }); }
  return { k, edges, faces, order, trim };
};
const SOLIDS = Object.fromEntries(range(3, 7).map((k) => [k, solid(k)]));

/** Contour f = 0 on a grid, as short segments. */
const zero = (g, f, [a, b, c, d], o, n = 56) => { const m = Math.round((n * (d - c)) / (b - a)), F = range(0, n).map((i) => range(0, m).map((j) => f(a + ((b - a) * i) / n, c + ((d - c) * j) / m) + 1e-9)), P = (i, j) => [a + ((b - a) * i) / n, c + ((d - c) * j) / m]; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], hit = []; q.forEach((s, k) => { const t = q[(k + 1) % 4], x = F[s[0]][s[1]], y = F[t[0]][t[1]]; if (x * y < 0) hit.push(mix(P(...s), P(...t), x / (x - y))); }); if (hit.length === 2) g.line(hit, o); else if (hit.length === 4) { const mid = f(a + ((b - a) * (i + 0.5)) / n, c + ((d - c) * (j + 0.5)) / m), flip = mid * F[i][j] > 0; g.line(flip ? [hit[0], hit[1]] : [hit[3], hit[0]], o); g.line(flip ? [hit[2], hit[3]] : [hit[1], hit[2]], o); } } };

const clock = (g, c, r, n, o = {}) => { g.circle(c, r, { c: 'faint', w: 2, o: o.o ?? 1 }); }, hour = (c, r, n, k) => [c[0] + r * Math.sin((2 * Math.PI * k) / n), c[1] - r * Math.cos((2 * Math.PI * k) / n)];

const THREE = {
  22: {
    title: 'Room to move, and sets that have none', view: [-1.75, 2.6, -1.62, 1.62],
    beats: [
      { say: 'All the points less than 1 from the centre: a disc without its edge. Choose a point in it. There is room for a small circle around it that stays inside.' },
      { say: 'Move the point towards the edge. The circle shrinks, but there is always some room. A set in which every point has room is called open.' },
      { say: 'Now add the edge. A point on it has no room: however small the circle, part of it lies outside. So this disc is not open.' },
      { say: 'Take the open discs of radius $1 + \\frac1{2n}$, for $n = 1, 2, 3, \\dots$ Which points lie in all of them?' },
      { say: 'Any point outside the edge is left out by some disc. A point on the edge is in every one of them.' },
      { say: 'So infinitely many open sets can share a set that is not open: here, the disc with its edge. With finitely many, the smallest circle still gives room.' },
      { say: 'Drag the point. Inside or outside it has room. The points with neither kind of room form the boundary.' },
    ],
    state: { p: [0.45, 0.5] }, drag: [{ at: (v) => v.p, set: (v, [x, y]) => { const l = Math.hypot(x, y) || 1, k = Math.abs(l - 1) < 0.05 ? 1 / l : Math.min(1, 1.5 / l); v.p = [x * k, y * k]; } }],
    draw(g, at, v) {
      const end = at(6), many = at(3) * (1 - end), edge = at(2) * (1 - end), T = 2.02;
      g.circle([0, 0], 1, { c: 'blue', w: 0, fill: 0.28, o: at(0) }); range(0, 59).forEach((i) => g.circle([0, 0], 1, { c: 'blue', from: i * 6, to: i * 6 + 3.4, w: 2, o: at(0) })); g.circle([0, 0], 1, { c: 'blue', w: 4, o: edge });
      range(1, 24).forEach((n) => g.circle([0, 0], 1 + 0.5 / n, { c: 'yellow', w: 1.5, o: many * turn(at(3), n, 24) * (n > 12 ? 0.5 : 0.9) }));
      const a = rad(40), path = mix(0.5, 0.93, at(1)), rad0 = mix(path, 1, at(2)), p = end > 0 ? mix([Math.cos(a), Math.sin(a)], v.p, end) : [rad0 * Math.cos(a), rad0 * Math.sin(a)], l = Math.hypot(...p), on = Math.abs(l - 1) < 1e-6, room = Math.abs(1 - l) * 0.92, c = on ? 'red' : l < 1 ? 'green' : 'pink';
      if (on) g.circle(p, 0.16, { c: 'red', w: 2, o: at(2) * (1 - many) }); else if (l < 1 || end > 0.5) g.circle(p, room, { c, w: 2.5, fill: 0.2, o: at(0) }); g.dot(p, { c, r: 5, o: at(0) });
      const far = [1.13 * Math.cos(rad(-35)), 1.13 * Math.sin(rad(-35))]; g.dot(far, { c: 'red', r: 5, o: at(4) * (1 - at(5)) }); g.text('out from n = 4', [T, far[1]], { c: 'red', size: 13, o: at(4) * (1 - at(5)) }); g.text('in every disc', [T, 0.72], { c: 'green', size: 13, o: at(4) * (1 - end) });
      g.text(`room: ${fix(1 - l, 2)}`, [T, 1.05], { c: 'green', size: 14, o: at(1) * (1 - at(2)) }); g.text('no room', [T, 0.72], { c: 'red', size: 14, bold: true, o: during(at(2), 0.6, 1) * (1 - at(3)) });
      g.tex('\\text{radius } 1 + \\tfrac1{2n}', [T + 0.06, 0.15], { c: 'yellow', size: 13, o: many }); g.text('shared: the\nwhole disc,\nwith its edge', [T, -0.12], { size: 13, c: 'blue', dy: 24, o: at(5) * (1 - end) }); g.circle([0, 0], 1, { c: 'ink', w: 3, o: at(5) * (1 - end), to: 360 * Math.max(0.01, at(5)) });
      g.text(on ? 'on the boundary' : l < 1 ? 'interior point' : 'has room outside', [T, 0.9], { c, size: 13, bold: true, o: end });
    },
  },
  23: {
    title: 'A triangle with three right angles', ...PIX,
    beats: [
      { say: 'Start at the north pole of a globe and walk straight down to the equator.' },
      { say: 'Turn through a right angle, and walk a quarter of the way round the equator.' },
      { say: 'Turn through a right angle once more and walk back to the pole. You arrive at a right angle to the way you left.' },
      { say: 'Every side was as straight as the globe allows. Yet the angles add up to 270°, not 180°. The excess is 90°, and the triangle covers an eighth of the globe.' },
      { say: 'Bring the two long sides together. The corners on the equator stay at 90°, and the excess is the angle at the pole. The area shrinks in the same proportion.' },
      { say: 'Now shrink the whole triangle. A small one is nearly flat, and its angles add up to nearly 180°.' },
      { say: 'Excess in proportion to area holds for every triangle on a sphere. That is Girard’s theorem, and it needs its own proof. Test it here.' },
    ],
    controls: [{ id: 't', label: 'angle at the pole', min: 10, max: 120, step: 5, value: 90, format: (x) => `${x}°` }, { id: 'c', label: 'length of the long sides', min: 10, max: 90, step: 5, value: 60, format: (x) => `${x}°` }],
    draw(g, at, v) {
      const end = at(6), t = rad(mix(mix(mix(90, 40, at(4)), 80, at(5)), v.t, end)), c = rad(mix(mix(90, 30, at(5)), v.c, end)), N = [0, 0, 1], A = spot(c, -t / 2), B = spot(c, t / 2), base = Math.abs(c - Math.PI / 2) < 1e-9 ? Math.PI / 2 : Math.atan(1 / (Math.cos(c) * Math.tan(t / 2))), sum = t + 2 * base, deg = (x) => (x * 180) / Math.PI;
      g.circle([BALL[0], BALL[1]], BALL[2], { c: 'soft', w: 2, fill: 0.12 }); range(-3, 3).forEach((i) => curve(g, range(1, 60).map((k) => spot(rad(3 * k), rad(30 * i))), { c: 'faint', w: 1.3 })); [30, 60, 90, 120, 150].forEach((k) => curve(g, range(0, 90).map((i) => spot(rad(k), rad(4 * i))), { c: k === 90 ? 'soft' : 'faint', w: k === 90 ? 1.8 : 1.3 }));
      const s1 = walk3(N, A), s2 = walk3(A, B), s3 = walk3(B, N), pts = (s) => s.map((q) => look(q).p); g.poly([...pts(s1), ...pts(s2), ...pts(s3)], { c: 'blue', w: 0, fill: 0.35, o: at(3) });
      g.line(pts(s1), { c: 'yellow', w: 4, upto: at(0) }); g.line(pts(s2), { c: 'yellow', w: 4, upto: at(1) }); g.line(pts(s3), { c: 'yellow', w: 4, upto: at(2) });
      const r = Math.min(0.2, c * 0.3); wedge(g, A, N, B, r, { c: 'red', o: during(at(1), 0, 0.2) }); wedge(g, B, A, N, r, { c: 'red', o: during(at(2), 0, 0.2) }); wedge(g, N, B, A, r, { c: 'green', o: during(at(2), 0.8, 1) }); const step = at(2) > 0 ? [s3, at(2)] : at(1) > 0 ? [s2, at(1)] : [s1, at(0)]; g.dot(look(step[0][Math.round(step[1] * 40)]).p, { r: 7, o: 1 - at(3) });
      const X = 336, line = (s, y, col, o, size = 15) => g.text(s, [X, y], { c: col, size, o }), f = (x) => fix(deg(x), 1).replace('.0', ''); line('angles', 62, 'soft', at(1), 13); line(`${f(base)}°`, 86, 'red', at(1)); line(`${f(base)}°`, 110, 'red', at(2)); line(`${f(t)}°`, 134, 'green', at(2)); g.line([[300, 150], [372, 150]], { c: 'soft', w: 1.5, o: at(3) }); g.text(`${f(sum)}°`, [X, 168], { size: 18, bold: true, o: at(3) }); line(`excess ${f(sum - Math.PI)}°`, 200, 'yellow', at(3)); line(`area: ${fix((100 * (sum - Math.PI)) / (4 * Math.PI), 1)}%`, 228, 'blue', at(3)); line('of the globe', 246, 'blue', at(3), 13);
    },
  },
  24: {
    title: 'Two points on a cubic give a third', view: [-3.6, 4.4, -3.1, 2.9],
    beats: [
      { say: 'The curve $y^2 = x^3 - 4x + 4$. We want points on it whose coordinates are both rational.' },
      { say: 'Two are easy to spot: $P = (-2, 2)$ and $Q = (0, 2)$. Draw the line through them.' },
      { say: 'It meets the curve once more, at $(2, 2)$. So we get a new rational point for nothing.' },
      { say: 'It’s no accident. Putting the line $y = mx + c$ into the curve gives a cubic in $x$ whose roots add up to $m^2$. If two roots are rational, so is the third.' },
      { say: 'Reflect the third point in the $x$ axis. The result is called $P + Q$, and this addition makes the points into a group.' },
      { say: 'Slide $P$ along to $Q$. The line becomes the tangent at $Q$, and the same recipe gives $Q + Q$.' },
      { say: 'That it is a group, with a point at infinity as zero, needs a proof. Associativity is the hard part. Drag $P$ and $Q$ and watch the sum.' },
    ],
    state: { p: place(-2, 1), q: place(0, 1) }, drag: [{ at: (v) => onCubic(v.p), set: (v, z) => slideOn(v, 'p', z) }, { at: (v) => onCubic(v.q), set: (v, z) => slideOn(v, 'q', z) }],
    draw(g, at, v) {
      const go = at(5) * (1 - at(6)), P = onCubic(mix(v.p, v.q, go)), Q = onCubic(v.q), T = third(P, Q), n = (x) => (Math.abs(x * 9 - Math.round(x * 9)) < 1e-6 ? (Math.abs(x - Math.round(x)) < 1e-6 ? fix(x, 0) : fix(x, 2)) : fix(x, 2)), nm = ([x, y]) => `(${n(x)}, ${n(y)})`;
      g.line([[-3.55, 0], [4.35, 0]], { c: 'faint', w: 1.5 }); g.line([[0, -3.05], [0, 2.85]], { c: 'faint', w: 1.5 }); const pts = range(-150, 150).map((i) => onCubic(i / 66)); g.line(pts, { c: 'blue', w: 3, upto: at(0) });
      const dir = T ? [1, T.m] : [0, 1], len = Math.hypot(...dir), far = (k) => [Q[0] + (k * dir[0]) / len, Q[1] + (k * dir[1]) / len]; g.line([far(-14 * at(1)), far(14 * at(1))], { c: 'yellow', w: 2, o: at(1) });
      const seen = T && T.p[0] < 4.3 && Math.abs(T.p[1]) < 2.85, R = T && T.p; if (seen) { g.dot(R, { c: 'green', r: 6, o: during(at(2), 0.4, 1) }); g.line([R, mix(R, [R[0], -R[1]], at(4))], { c: 'red', w: 2, dash: true, o: at(4) }); g.dot(mix(R, [R[0], -R[1]], at(4)), { c: 'red', r: 7, o: at(4) }); }
      const up = (p) => (p[1] >= 0 ? -21 : 21), close = Math.hypot(P[0] - Q[0], P[1] - Q[1]) < 0.35; g.dot(P, { r: 6, o: at(1) }); g.dot(Q, { r: 6, o: at(1) }); if (!close) g.tex('P', P, { dy: up(P), o: at(1) }); g.tex(close ? 'P = Q' : 'Q', Q, { dy: close ? 0.7 * up(Q) : up(Q), dx: close ? (((T?.m ?? 0) < 0) === (Q[1] >= 0) ? 30 : -30) : 0, o: at(1) });
      const L = (s, y, c, o) => g.text(s, [4.15, y], { align: 'right', size: 13, c, o }); L(`P = ${nm(P)}`, 1.25, 'ink', at(1)); L(`Q = ${nm(Q)}`, 0.89, 'ink', at(1)); L(T ? `third point ${nm(R)}` : 'third point at infinity', 0.53, 'green', at(2)); L(T ? `P + Q = ${nm([R[0], -R[1]])}` : 'P + Q is the zero', 0.17, 'red', at(4)); g.text(T && !seen ? 'off the picture' : '', [4.15, -0.75], { align: 'right', size: 12, c: 'soft', o: T && !seen ? at(4) : 0 });
      if (T) g.tex(`\\text{sum of }x = m^2 = ${(T.m * T.m).toFixed(2)}`, [4.15, -0.3], { align: 'right', size: 13, c: 'yellow', o: at(3) * (1 - at(4)) });
    },
  },
  28: {
    title: 'One N for each point, or one for all', view: [-0.14, 1.28, -0.16, 1.12], stretch: true,
    beats: [
      { say: 'The graphs of $x, x^2, x^3, \\dots$ for $0 \\le x < 1$. They sink towards 0 as the power grows.' },
      { say: 'Stand at one $x$, say $0.6$, and pick $\\varepsilon = 0.25$. The heights $0.6^n$ fall below $\\varepsilon$ from $n = 3$ on. For this $x$, $N = 3$ will do.' },
      { say: 'At $x = 0.8$ you need $N = 7$. At $x = 0.95$ you need $N = 28$. Every $x$ has its own $N$.' },
      { say: 'Is there one $N$ for every $x$ at once? No. However large $n$ is, the graph still climbs past $\\varepsilon$ before $x = 1$.' },
      { say: '“For every $x$ there is an $N$” is true. “There is an $N$ for every $x$ at once” is false. Only the order of the words has changed.' },
      { say: 'Stay on $0 \\le x \\le 0.8$ and one $N$ does work. The right-hand end is the slowest point, so its $N = 7$ serves them all.' },
      { say: 'Move the end $b$ of the interval and the power $n$. What happens to the $N$ you need as $b$ comes close to 1?' },
    ],
    controls: [{ id: 'n', label: 'power $n$', min: 1, max: 60, step: 1, value: 7 }, { id: 'b', label: '$b$', min: 0.3, max: 0.98, step: 0.01, value: 0.8, format: (x) => fix(x) }],
    draw(g, at, v) {
      const e = 0.25, need = (x) => { let n = 1; while (n < 2000 && x ** n >= e) n++; return n; }, band = at(1), run = at(3) * (1 - at(5)), n = at(6) > 0 ? mix(7, v.n, at(6)) : at(5) > 0 ? mix(60, 7, at(5)) : mix(1, 60, at(3)), b = at(6) > 0 ? tour(at(6), v.b, 0.95) : 0.8, cut = at(5);
      g.rect(0, 0, 1, e, { c: 'yellow', w: 0, fill: 0.18, o: band }); g.line([[0, e], [1, e]], { c: 'yellow', w: 1.5, o: band }); g.tex('\\varepsilon', [-0.05, e], { c: 'yellow', size: 17, o: band }); g.axes({ x: [0, 1.08], y: [0, 1.08], step: 1, ystep: 1 });
      const pale = 1 - 0.75 * Math.max(at(3), 0); [1, 2, 3, 4, 5, 7, 10, 15, 28].forEach((k, i) => g.plot((x) => x ** k, 0, 1, { c: 'blue', w: 2, o: pale * (1 - 0.06 * i), upto: turn(at(0), i, 9) }));
      const say2 = at(4) * (1 - at(5)); g.tex('\\forall x\\,\\exists N', [0.22, 0.9], { c: 'pink', size: 18, o: say2 }); g.text('true', [0.46, 0.9], { c: 'green', bold: true, o: during(say2, 0.2, 0.5) }); g.tex('\\exists N\\,\\forall x', [0.22, 0.74], { c: 'yellow', size: 18, o: during(say2, 0.5, 0.8) }); g.text('false', [0.46, 0.74], { c: 'red', bold: true, o: during(say2, 0.7, 1) });
      const post = (x, t, o, dx) => { const N = need(x); if (o <= 0) return; g.line([[x, 0], [x, 1]], { c: 'pink', w: 1.5, dash: true, o }); range(1, N).forEach((k) => g.dot([x, x ** k], { c: k < N ? 'red' : 'green', r: k < N ? 3 : 5.5, o: o * turn(t, k, N) })); g.tex(`N = ${N}`, [x, 1], { c: 'pink', size: 14, dy: -12, dx, o: o * during(t, 0.5, 1) }); }, rest = 1 - at(3); post(0.6, at(1), at(1) * rest, -10); post(0.8, during(at(2), 0, 0.5), during(at(2), 0, 0.2) * rest, -5); post(0.95, during(at(2), 0.45, 1), during(at(2), 0.45, 0.6) * rest, 22);
      g.rect(b, 0, 1 - b, 1.02, { c: 'back', w: 0, fill: 0.75, o: cut }); g.plot((x) => x ** n, 0, cut > 0 ? mix(1, b, cut) : 1, { c: 'ink', w: 3.5, o: at(3) }); const x0 = e ** (1 / n); if (at(3) > 0 && x0 < mix(1, b, cut)) g.plot((x) => x ** n, x0, mix(1, b, cut), { c: 'red', w: 5, o: at(3) });
      g.line([[b, 0], [b, 1]], { c: 'pink', w: 2.5, o: cut }); g.tex('b', [b, 0], { c: 'pink', size: 16, dy: 14, o: cut }); g.text(`n = ${Math.round(n)}`, [1.16, 0.86], { size: 15, bold: true, o: at(3) }); g.text(`N(b) = ${need(b)}`, [1.16, 0.7], { size: 13, c: 'pink', o: cut }); const ok = b ** Math.round(n) < e; g.text(ok ? 'inside' : 'too high', [1.16, 0.54], { size: 13, c: ok ? 'green' : 'red', o: cut }); g.text('still\nescapes', [1.16, 0.54], { size: 14, c: 'red', o: during(run, 0.6, 1) });
    },
  },
  31: {
    title: 'Counting each point exactly once', view: [-2.7, 5.3, -3, 3],
    beats: [
      { say: 'Three overlapping sets. How many points are there altogether? Start by adding the sizes of $A$, $B$ and $C$.' },
      { say: 'Now some points have been counted twice, and those in the middle three times.' },
      { say: 'Take away each of the three overlaps $A \\cap B$, $A \\cap C$ and $B \\cap C$. The doubles are put right.' },
      { say: 'But the middle lies in all three overlaps. It was counted three times and taken away three times, so now it isn’t counted at all.' },
      { say: 'Add $A \\cap B \\cap C$ back once. Every region is now counted exactly once.' },
      { say: 'So $|A \\cup B \\cup C|$ is the three sizes, minus the three overlaps, plus the middle. The proof is this check, one kind of point at a time.' },
      { say: 'Drag the point through the regions and read its count. Can you find a place where the total isn’t 1, apart from outside all three?' },
    ],
    state: { p: [0, 0.1] }, drag: [{ at: (v) => v.p, set: (v, [x, y]) => { v.p = [clamp(x, -2.4, 2.4), clamp(y, -2.7, 2.7)]; } }],
    draw(g, at, v) {
      const S = [[[-0.85, 0.6], 'blue', 'A'], [[0.85, 0.6], 'yellow', 'B'], [[0, -0.85], 'green', 'C']], R = 1.55, isIn = (p, i) => Math.hypot(p[0] - S[i][0][0], p[1] - S[i][0][1]) < R, end = at(6);
      S.forEach(([c, col, nm], i) => { const o = turn(at(0), i, 3); g.circle(c, R, { c: col, w: 2.5, fill: 0.16, o }); g.tex(nm, [[-1.95, 2.15], [1.95, 2.15], [1.55, -2.1]][i], { c: col, size: 20, o }); });
      const places = [[-1.65, 0.95], [1.65, 0.95], [0, -1.75], [0, 1.25], [-0.95, -0.4], [0.95, -0.4], [0, 0.1]], pairs = [[0, 1], [0, 2], [1, 2]];
      places.forEach((p) => { const k = range(0, 2).filter((i) => isIn(p, i)).length, dbl = (k * (k - 1)) / 2, t2 = at(2) + (k === 3 ? 0 : 0), shown = at(4) > 0.5 ? 1 : at(2) > 0 ? k - (k === 3 ? range(0, 2).filter((i) => t2 > (i + 1) / 3 - 0.02).length : dbl * (t2 > 0.5 ? 1 : 0)) : k, c = shown === 1 ? 'green' : shown === 0 ? 'red' : 'pink'; g.dot(p, { c, r: 13, o: at(1) * (1 - end) }); g.text(String(shown), p, { c: 'back', bold: true, size: 16, o: at(1) * (1 - end) }); });
      const lens = (i, j, o) => { const pts = range(0, 179).flatMap((q) => [i, j].map((k) => [S[k][0][0] + R * 0.999 * Math.cos(rad(2 * q)), S[k][0][1] + R * 0.999 * Math.sin(rad(2 * q))])).filter((p) => isIn(p, i) && isIn(p, j)), m = [0, 1].map((k) => total(pts.map((p) => p[k])) / pts.length); g.poly(pts.sort((a, b) => Math.atan2(a[1] - m[1], a[0] - m[0]) - Math.atan2(b[1] - m[1], b[0] - m[0])), { c: 'red', w: 3, fill: 0, o }); }; pairs.forEach(([i, j], k) => { const t = during(at(2), k / 3, (k + 1) / 3); lens(i, j, t > 0 && t < 1 ? Math.sin(Math.PI * t) : 0); }); g.dot(v.p, { r: 6, o: end }); g.dot(places[6], { c: 'red', r: 19, ring: true, w: 3, o: at(3) * (1 - at(4)) });
      const X = 4.25, row = (y, s, n, c, o) => { g.tex(s, [X + 0.15, y], { size: 14, c, align: 'right', o }); if (n !== null) g.text(n, [X + 0.7, y], { size: 15, bold: true, c, o: o * end }); }, IN = range(0, 2).map((i) => isIn(v.p, i)), n1 = IN.filter(Boolean).length, n2 = (n1 * (n1 - 1)) / 2, n3 = n1 === 3 ? 1 : 0;
      row(1.5, '|A|+|B|+|C|', `${n1}`, 'ink', at(0)); row(0.75, '-\\,\\text{overlaps}', `−${n2}`, 'red', at(2)); row(0, '+\\,\\text{middle}', `+${n3}`, 'green', at(4)); g.line([[3.0, -0.4], [5.05, -0.4]], { c: 'soft', w: 1.5, o: at(5) }); row(-0.85, '|A \\cup B \\cup C|', `${n1 - n2 + n3}`, 'yellow', at(5));
    },
  },
  32: {
    title: 'A map that packs everything into equal bundles', ...PIX,
    beats: [
      { say: 'Two clocks with 12 hours. Send each $x$ on the left to $3x$ on the right, dropping whole turns. This map respects addition.' },
      { say: 'Which hours are sent to 0? They are 0, 4 and 8. Together they are called the kernel.' },
      { say: 'Turn that triangle on by one hour, to 1, 5, 9. All three go to 3, because the step of one hour adds the same $3$ to each.' },
      { say: 'Turn it again and again. Every bundle with a common image is a copy of the kernel, shifted.' },
      { say: 'So the 12 hours split into equal bundles of 3, one for each of the 4 values hit. Size of the kernel times size of the image is 12.' },
      { say: 'And the map is injective exactly when the kernel is just 0. Try other multipliers. Which ones hit every hour?' },
    ],
    controls: [{ id: 'k', label: 'multiply by', min: 0, max: 11, step: 1, value: 3 }, { id: 's', label: 'shift the kernel by', min: 0, max: 11, step: 1, value: 1 }],
    draw(g, at, v) {
      const n = 12, k = v.k, A = [94, 142], B = [306, 142], r = 76, end = at(5), ker = range(0, 11).filter((x) => (k * x) % n === 0), img = [...new Set(range(0, 11).map((x) => (k * x) % n))], shift = end > 0.5 ? v.s : at(3) > 0 ? mix(1, 3, at(3)) : at(2), val = (x) => mod(k * x, n), hue = (x) => HUES[img.indexOf(val(x)) % 4], split = at(4) > 0.5 || end > 0;
      clock(g, A, r, n); clock(g, B, r, n); const o0 = at(1); g.poly(ker.length > 1 ? ker.map((x) => hour(A, r, n, x + shift)) : [A, hour(A, r, n, shift)], { c: 'yellow', w: 3, fill: 0.14, o: o0 * (split && end < 0.5 ? 1 - at(4) : 1) }); if (split && end < 0.5) img.forEach((_, i) => g.poly(ker.map((x) => hour(A, r, n, x + i)), { c: HUES[i % 4], w: 2, fill: 0.05, o: at(4) }));
      const now = Math.round(shift), settled = Math.abs(shift - now) < 0.02; range(0, 11).forEach((x) => { const p = hour(A, r, n, x), q = hour(B, r, n, val(x)), inK = ker.some((z) => mod(z + now, n) === x) && o0 > 0.5 && settled, all = at(0) * (1 - during(o0, 0, 0.5)); link(g, p, q, 13, { c: 'soft', w: 1.3, o: 0.7 * all, upto: turn(at(0), x, 12) }); if (inK && !(at(4) > 0 && end < 0.5)) link(g, p, q, 14, { c: 'yellow', w: 2.2, o: o0 }); });
      range(0, 11).forEach((x) => { const inK = ker.some((z) => mod(z + now, n) === x) && o0 > 0.5 && settled, many = at(4) > 0.5 && end < 0.5; g.node(String(x), hour(A, r, n, x), { r: 12, c: many ? hue(x) : inK ? 'yellow' : 'ink' }); const hit = img.includes(x) && at(0) > 0.5, target = settled && o0 > 0.5 && x === val(now) && !many; g.node(String(x), hour(B, r, n, x), { r: 12, c: many && hit ? HUES[img.indexOf(x) % 4] : target ? 'yellow' : hit ? 'ink' : 'soft', fill: hit || at(0) <= 0.5 }); });
      g.tex('x', [A[0], 26], { size: 18, c: 'soft' }); g.tex(k === 1 ? 'x' : `${k}x`, [B[0], 26], { size: 18, c: 'soft', o: at(0) }); g.text(now === 0 ? 'the kernel' : `the kernel shifted by ${now}`, [A[0], 256], { size: 13, c: 'yellow', o: o0 * (at(4) > 0 && end < 0.5 ? 0 : 1) }); g.text(`${ker.length} × ${img.length} = 12`, [200, 284], { size: 17, bold: true, o: at(4) }); g.text(`image: ${img.length} hour${img.length > 1 ? 's' : ''}`, [B[0], 256], { size: 13, c: 'soft', o: at(4) }); g.text(ker.length === 1 ? 'injective' : 'not injective', [326, 284], { size: 13, c: ker.length === 1 ? 'green' : 'red', o: end });
    },
  },
  33: {
    title: 'A rule that depends on the name you use', ...PIX,
    beats: [
      { say: 'On a clock with 5 hours, $1, 6, 11, 16$ are names for the same class. Here is a rule: “double it, and read the answer on a clock with 4 hours”.' },
      { say: 'Use the name 1 and you get 2.' },
      { say: 'Use the name 6 and you get 12, which is 0 on the second clock. The same class, but another answer. So this rule is not a function on classes.' },
      { say: 'The cause: changing the name adds 5, so doubling adds 10. And 10 is not a whole number of turns of the second clock.' },
      { say: 'Give the second clock 10 hours. Then 10 is one whole turn, and every name leads to the same place. Now the rule is well defined.' },
      { say: 'Before you trust a map out of a quotient, change the name and see whether the answer moves. For which sizes and multipliers does it stay put?' },
    ],
    controls: [{ id: 'm', label: 'first clock', min: 2, max: 9, step: 1, value: 5 }, { id: 'k', label: 'multiply by', min: 1, max: 6, step: 1, value: 2 }, { id: 'n', label: 'second clock', min: 2, max: 12, step: 1, value: 10 }],
    draw(g, at, v) {
      const end = at(5), m = v.m, k = v.k, n = at(4) > 0.5 ? v.n : 4, C = [308, 146], r = 68, names = range(0, 3).map((i) => 1 + m * i), vals = names.map((x) => mod(k * x, n)), fade = at(4) > 0 && at(4) < 1 ? Math.abs(2 * at(4) - 1) : 1, y = (i) => 62 + 52 * i, see = [at(1), at(2), at(3), at(3)];
      g.text('names of [1]', [58, 26], { size: 13, c: 'blue', o: at(0) }); clock(g, C, r, n, { o: at(0) * fade });
      names.forEach((x, i) => { const p = [44, y(i)], q = [134, y(i)], o = see[i]; g.node(String(x), p, { r: 15, c: 'blue', o: turn(at(0), i, 4) }); g.arrow([62, y(i)], [114, y(i)], { c: 'soft', w: 2, o, upto: during(o, 0, 0.3) }); g.text(String(k * x), q, { size: 17, bold: true, o: during(o, 0.2, 0.4) }); link(g, [140, y(i)], hour(C, r, n, vals[i]), 15, { c: 'yellow', w: 2, o: fade * during(o, 0.4, 0.5), upto: during(o, 0.4, 1) }); if (end > 0 && end < 1) g.dot(mix([150, y(i)], hour(C, r, n, vals[i]), end), { c: 'yellow', r: 6 }); if (i < 3) { g.text(`+${m}`, [18, y(i) + 26], { size: 12, c: 'blue', o: at(3) }); g.text(`+${m * k}`, [134, y(i) + 26], { size: 12, c: 'red', o: at(3) }); } });
      range(0, n - 1).forEach((h) => { const hot = names.some((_, i) => vals[i] === h && see[i] > 0.6); g.node(String(h), hour(C, r, n, h), { r: 13, c: hot ? 'yellow' : 'ink', fill: hot, o: at(0) * fade }); });
      g.tex(`\\times ${k}`, [88, 44], { size: 14, c: 'soft', o: at(1) }); const ok = (m * k) % n === 0, turns = (m * k) / n; g.text(ok ? 'well defined' : 'not well defined', [C[0], 252], { size: 15, bold: true, c: ok ? 'green' : 'red', o: at(2) * fade }); g.text(ok ? `${m * k} is ${turns} whole turn${turns > 1 ? 's' : ''} of ${n}` : `${m * k} = ${n} × ${Math.floor(m * k / n)} + ${(m * k) % n}`, [C[0], 278], { size: 14, c: 'soft', o: at(3) * fade });
    },
  },
  37: {
    title: 'When finitely many intervals are enough', view: [-0.3, 1.45, -0.18, 1.14], stretch: true,
    beats: [
      { say: 'The numbers from 0 to 1, with 0 left out. Cover them with the open intervals from $\\frac1n$ to $1.2$, one for each $n$.' },
      { say: 'Every number is covered. Even $x = 0.03$ is inside the interval for $n = 34$, and all later ones.' },
      { say: 'Now keep only finitely many of them. The longest one kept starts at some $\\frac1n$, and everything from there down to 0 is bare.' },
      { say: 'Keep more and the gap shrinks, but it never closes. This cover can’t be cut down to a finite one.' },
      { say: 'Put 0 back in. This cover misses it. Any cover of $[0, 1]$ must have a set that contains 0: here a new, pink interval. It reaches to the right, past all but finitely many of the points $\\frac1n$.' },
      { say: 'Now that one and a single long one, $n = 5$, are enough. The theorem says this works for every open cover of $[0, 1]$. One cover shown here is not a proof of it.' },
      { say: 'Change how far the interval around 0 reaches. Which $n$ do you need now? There is always one, because the reach is more than 0.' },
    ],
    controls: [{ id: 'r', label: 'reach past 0', min: 0.02, max: 0.5, step: 0.01, value: 0.22, format: (x) => fix(x) }],
    draw(g, at, v) {
      const Y = (n) => 0.2 + 0.76 * (1 - 1 / Math.sqrt(n)) * 1.03, r = tour(at(6), v.r, 0.07), need = Math.floor(1 / r + 1e-9) + 1, kept = at(5) > 0 ? need : at(3) > 0 ? Math.round(mix(4, 12, at(3) * (1 - at(4)))) : 4, few = at(2), zero0 = at(4);
      g.line([[0, 0], [1, 0]], { c: 'ink', w: 6, upto: 1 }); g.dot([1, 0], { r: 6 }); g.dot([0, 0], { r: 6, ring: zero0 < 0.5, c: zero0 < 0.5 ? 'ink' : 'pink' }); g.text('0', [0, 0], { dy: 20, size: 14 }); g.text('1', [1, 0], { dy: 20, size: 14 });
      const bar = (n, o, c, w = 2) => { const y = Y(n); g.line([[1 / n, y], [1.2, y]], { c, w, o }); g.dot([1 / n, y], { c, r: 3, ring: true, o }); g.dot([1.2, y], { c, r: 3, ring: true, o }); };
      range(1, 60).forEach((n) => { const on = n <= kept, o = turn(at(0), Math.min(n, 30), 30); const only = at(5) > 0 && n !== need ? 1 - 0.75 * (at(6) > 0 ? 1 : at(5)) : 1; bar(n, o * only * (on ? 1 : (1 - few) * 0.55 + 0.02), on && few > 0.5 ? 'green' : 'blue', at(5) > 0.5 && n === need ? 4 : on ? 2.2 : 1); }); range(1, 4).forEach((n) => g.text(n === 1 ? 'n = 1' : String(n), [1.24, Y(n)], { size: 12, c: 'soft', align: 'left', o: at(0) }));
      const x = 0.03, look1 = at(1) * (1 - few); g.line([[x, 0], [x, 1.02]], { c: 'yellow', w: 2, dash: true, o: look1 }); g.dot([x, 0], { c: 'yellow', o: look1 }); g.text('0.03', [x, 1.02], { dy: -10, dx: 8, c: 'yellow', size: 13, o: look1 }); g.dot([x, Y(34)], { c: 'yellow', r: 5, o: during(look1, 0.5, 1) }); g.text('n = 34', [1.24, Y(34)], { size: 12, c: 'yellow', align: 'left', dy: 2, o: during(look1, 0.5, 1) });
      const gap = few * (1 - zero0), end = 1 / kept; g.rect(0, -0.03, end, 0.06, { c: 'red', w: 2, fill: 0.6, o: gap }); g.line([[end, 0], [end, Y(kept)]], { c: 'red', w: 1.5, dash: true, o: gap }); g.text(`bare up to 1/${kept}`, [end, 0], { c: 'red', size: 13, dx: 8, dy: -14, align: 'left', o: gap });
      g.line([[-0.2 * zero0, 0.07], [r * zero0, 0.07]], { c: 'pink', w: 4, o: zero0 }); g.line([[r, 0.07], [r, 1]], { c: 'pink', w: 1.5, dash: true, o: zero0 }); plate(g, [-0.11, 0.07], 78, 14, { dy: -14, o: zero0 }); g.text('new: around 0', [-0.11, 0.07], { size: 12, c: 'pink', dy: -14, o: zero0 }); g.text(`pink and n = ${need} cover it all`, [1.2, 1.05], { size: 13, c: 'green', align: 'right', o: at(5) });
    },
  },
  38: {
    title: 'Why V − E + F is always 2', ...PIX,
    beats: [
      { say: 'A cube has 8 vertices, 12 edges and 6 faces, and $8 - 12 + 6 = 2$. Other convex solids give 2 as well. Why?' },
      { say: 'Hold one face close to your eye and look through it. The solid flattens into a map. The face you look through becomes the region outside, so nothing is lost.' },
      { say: 'Let the outside be sea, and break an edge on the shore. Two regions become one: one edge fewer, one face fewer. $V - E + F$ doesn’t change.' },
      { say: 'Go on until everything is flooded. There are no loops left, since a loop would keep some land dry.' },
      { say: 'Now take off a loose end: one vertex and one edge go together. Again $V - E + F$ doesn’t change.' },
      { say: 'At last one vertex is left, with no edges and one face, the sea. $1 - 0 + 1 = 2$. Nothing changed on the way, so it was 2 at the start.' },
      { say: 'Start from another prism and take it apart yourself. The steps need a flat, connected map. Showing that every convex solid gives one is the part to prove.' },
    ],
    controls: [{ id: 'k', label: 'sides of the base', min: 3, max: 7, step: 1, value: 5 }, { id: 's', label: 'steps', min: 0, max: 20, step: 1, value: 4 }],
    draw(g, at, v) {
      const end = at(6), k = end > 0.5 ? v.k : 4, S = SOLIDS[k], cuts = S.order.length, all = cuts + S.trim.length, step = end > 0.5 ? Math.min(v.s, all) : at(4) > 0 || at(5) > 0 ? cuts + at(4) + at(5) * (S.trim.length - 1) : at(2) + at(3) * (cuts - 1), fade = end > 0 ? Math.abs(2 * end - 1) : 1, flat = at(1), C = [138, 150], a0 = k === 4 ? 45 : 90;
      const map = (i) => { const r = i < k ? 122 : 52, a = rad(a0 + (360 * (i % k)) / k); return [C[0] + r * Math.cos(a), C[1] - r * Math.sin(a)]; }, turn3 = rad(28), tip = rad(22), solid3 = (i) => { const a = rad(a0 + (360 * (i % k)) / k), q = [Math.SQRT2 * Math.cos(a), Math.SQRT2 * Math.sin(a), i < k ? 1 : -1], x = q[0] * Math.cos(turn3) + q[2] * Math.sin(turn3), z = -q[0] * Math.sin(turn3) + q[2] * Math.cos(turn3), y = q[1] * Math.cos(tip) - z * Math.sin(tip); return [C[0] + 66 * x, C[1] - 66 * y]; };
      const P = range(0, 2 * k - 1).map((i) => (flat < 1 ? mix(solid3(i), map(i), flat) : map(i))), done = (i) => clamp(step - i), gone = new Map(), wet = new Map(), lost = new Map(); S.order.forEach((q, i) => { gone.set(q.e, done(i)); wet.set(q.face, done(i)); }); S.trim.forEach((q, i) => { gone.set(q.e, done(cuts + i)); lost.set(q.v, done(cuts + i)); });
      g.rect(8, 16, 260, 268, { c: 'blue', w: 0, fill: 0.2, o: Math.max(at(2), 0) * fade }); S.faces.forEach((f, i) => { if (!i) { g.poly(f.map((j) => P[j]), { c: 'back', w: 0, fill: 1, o: at(2) > 0 ? fade : 0 }); return; } }); S.faces.forEach((f, i) => { if (!i) return; const w = wet.get(i) ?? 0; g.poly(f.map((j) => P[j]), { c: 'yellow', w: 0, fill: 0.22, o: (0.35 + 0.65 * flat) * (1 - w) * fade * at(0) }); g.poly(f.map((j) => P[j]), { c: 'blue', w: 0, fill: 0.2, o: w * fade }); });
      S.edges.forEach((e, i) => { const o = 1 - (gone.get(e) ?? 0); g.line([P[e[0]], P[e[1]]], { c: 'ink', w: 3, o: o * fade * turn(at(0), i, S.edges.length) }); }); const nextCut = [...S.order, ...S.trim].find((q, i) => done(i) > 0 && done(i) < 1); if (nextCut) g.line([P[nextCut.e[0]], P[nextCut.e[1]]], { c: 'red', w: 5, o: Math.sin(Math.PI * (gone.get(nextCut.e) ?? 0)) }); range(0, 2 * k - 1).forEach((i) => g.dot(P[i], { r: 6, o: (1 - (lost.get(i) ?? 0)) * fade * at(0) }));
      const s = Math.floor(step + 1e-6), cut = Math.min(s, cuts), off = Math.max(0, s - cuts), V = 2 * k - off, E = 3 * k - cut - off, F = k + 2 - cut, X = 332; [['vertices', V, 70], ['edges', E, 112], ['faces', F, 154]].forEach(([w, n, y]) => { g.text(w, [X - 40, y], { size: 13, c: 'soft', align: 'left', dy: 0, o: at(0) }); g.text(String(n), [386, y], { size: 18, bold: true, align: 'right', o: at(0) * fade }); }); g.line([[290, 176], [388, 176]], { c: 'soft', w: 1.5, o: at(0) }); g.text(`${V} − ${E} + ${F} = ${V - E + F}`, [334, 200], { size: 15, bold: true, c: 'green', o: at(0) * fade });
      g.text('the outside\ncounts as a face', [334, 244], { size: 12, c: 'soft', o: flat * (1 - at(2)) }); g.text('sea', [30, 32], { size: 13, c: 'blue', o: at(2) });
    },
  },
  39: {
    title: 'Different equations, the same solutions', view: [-4.1, 4.1, -3.15, 3],
    beats: [
      { say: 'All the points where $x^2 + y^2 - 5 = 0$: a circle.' },
      { say: 'And all the points where $xy - 2 = 0$: a hyperbola. We want the points on both.' },
      { say: 'There are four of them. Call the two polynomials $f$ and $g$. The four points are where both are 0.' },
      { say: 'Now look at $f + tg$ for other numbers $t$. At those four points it is $0 + t \\times 0$. So every one of these curves goes through all four.' },
      { say: 'At $t = 2$ the curve falls apart: $f + 2g = (x + y)^2 - 9$, which is the two lines $x + y = \\pm 3$.' },
      { say: 'At $t = -2$ it is $(x - y)^2 - 1$, the lines $x - y = \\pm 1$. Four lines, and the four points can be read off.' },
      { say: 'All combinations of $f$ and $g$, with polynomial multipliers too, form an ideal. Any generators of it give the same points. Slide $t$. What stays fixed?' },
    ],
    controls: [{ id: 't', label: '$t$', min: -4, max: 4, step: 0.1, value: -1.4, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const box = [-4, 4, -3, 3], f = (x, y) => x * x + y * y - 5, h = (x, y) => x * y - 2, pts = [[1, 2], [2, 1], [-1, -2], [-2, -1]], end = at(6), t = end > 0 ? mix(-2, v.t, end) : at(5) > 0 ? mix(2, -2, at(5)) : at(4) > 0 ? mix(-1, 2, at(4)) : -3 * Math.sin(Math.PI * 1.1 * at(3)) + (-1 - -3 * Math.sin(Math.PI * 1.1)) * at(3), dim = 1 - 0.7 * at(3);
      g.line([[-4, 0], [4, 0]], { c: 'faint', w: 1.5 }); g.line([[0, -3], [0, 3]], { c: 'faint', w: 1.5 }); g.circle([0, 0], Math.sqrt(5), { c: 'blue', w: 3, to: 360 * at(0), o: at(0) > 0 ? dim : 0 }); [1, -1].forEach((s) => g.line(range(0, 80).map((i) => { const x = (2 / 3) * 6 ** (i / 80); return [s * x, (s * 2) / x]; }), { c: 'yellow', w: 3, o: dim, upto: at(1) }));
      if (at(3) > 0) zero(g, (x, y) => f(x, y) + t * h(x, y), box, { c: 'green', w: 3, o: during(at(3), 0, 0.15) }); pts.forEach((p, i) => { const o = turn(at(2), i, 4); const q = { dx: [2, 36, -2, -38][i], dy: [-24, -16, 24, 16][i], o: o * (1 - at(3) * (1 - at(5))) }; plate(g, p, 44, 15, q); g.dot(p, { r: 6, o }); g.text(`(${p.map((z) => fix(z, 0)).join(', ')})`, p, { size: 12, ...q }); });
      g.tex('f = 0', [-3.3, 2.45], { c: 'blue', size: 16, o: at(0) }); g.tex('g = 0', [-3.3, 1.95], { c: 'yellow', size: 16, o: at(1) }); const special = Math.abs(t - 2) < 0.04 ? '(x + y)^2 - 9' : Math.abs(t + 2) < 0.04 ? '(x - y)^2 - 1' : null; g.tex(`t = ${(Math.abs(t) < 0.05 ? 0 : t).toFixed(1)}`, [3.1, -2.2], { c: 'green', size: 17, o: at(3) }); g.tex(special ?? 'f + tg = 0', [3.05, -2.75], { c: 'green', size: 15, o: at(3) });
    },
  },
};

export default { ...ONE, ...TWO, ...THREE };
