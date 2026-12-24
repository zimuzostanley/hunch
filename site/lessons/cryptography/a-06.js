// Chapter 6: squaring as a walk, multiplying bytes by shifting, and why the modulus must not factor.
import { L, R, T, arrow, bin, bits, box, clock, during, film, gcd, hex, md, mix, range, row, seg, slide } from './a-lib.js';

const times = (a, b, m, w) => { let p = 0; for (let i = 0; i < w; i++) { if ((b >> i) & 1) p ^= a; a <<= 1; if ((a >> w) & 1) a ^= m; } return p; };
const POLY = { 2: 7, 3: 11, 4: 19, 5: 37 };
const frob = film('Squaring round and round a binary field', [
  'In a binary field $1 + 1 = 0$, so the middle term of $(a + b)^2 = a^2 + 2ab + b^2$ vanishes. Squaring a sum squares each part.',
  ['So squaring bits is easy: each power doubles, and zeros slip in between. Then fold back as usual.', 3.5],
  'Now write the 15 non-zero elements of $\\mathbb{F}_{16}$ as powers $g^t$ on a clock. Squaring doubles the hour.',
  ['Start at hour 1: 1, 2, 4, 8, and then 16, which is hour 1 again. Squaring four times brings every element home.', 4],
  ['Hour 5 goes to 10 and back to 5: a loop of two. Those two, with the elements 0 and 1, form a smaller field inside, $\\mathbb{F}_4$.', 3.5],
  'The length of an element’s loop is the degree of the smallest polynomial it is a root of. Here loops have length 1, 2 or 4.',
  'Choose the field and a starting hour. A loop’s length always divides the number of bits.',
], [slide('w', 'bits', 2, 5, 5), slide('t', 'hour', 0, 30, 3)], (g, at, v) => {
  const end = at(6) > 0, w = end ? v.w : 4, n = 2 ** w - 1, C = [142, 152], P = (t, r = 104) => clock(...C, r, t, n);
  const o0 = at(0) * (1 - at(1)); if (o0 > 0) { g.tex('(a + b)^2', [200, 80], { size: 22, o: o0 }); g.tex('= a^2 + ab + ab + b^2', [200, 130], { size: 20, o: during(at(0), 0.2, 0.5) * o0 }); const q = during(at(0), 0.5, 0.8); g.line([[156, 143], [156 + 88 * q, 117]], { c: 'red', w: 3, o: o0 * q }); T(g, 'the same thing twice is 0', 200, 164, { c: 'red', o: o0 * q }); g.tex('= a^2 + b^2', [200, 206], { size: 22, c: 'green', o: during(at(0), 0.8, 1) * o0 }); }
  const o1 = at(1) * (1 - at(2)); if (o1 > 0) { L(g, '1101', 60, 58, { mono: true, size: 14, o: o1, c: 'soft' }); L(g, 'x³ + x² + 1', 110, 58, { o: o1, c: 'soft' }); const cw = 40, x0 = 60; range(7, (i) => { T(g, 6 - i, x0 + (i + 0.5) * cw, 214, { size: 12, c: 'soft', o: o1 }); g.rect(x0 + i * cw + 1, 170, cw - 3, 30, { c: 'soft', fill: 0.06, w: 1, o: o1 }); }); T(g, 'power of x', 200, 236, { size: 12, c: 'soft', o: o1 }); [1, 1, 0, 1].forEach((b, i) => { const from = x0 + (i + 3) * cw, to = x0 + 2 * i * cw, u = during(at(1), 0.1 + i * 0.12, 0.5 + i * 0.12); box(g, b, mix(from, to, u) + 1, mix(92, 170, u), cw - 3, 30, { c: b ? 'blue' : 'soft', fill: b ? 0.4 : 0.15, size: 16, o: o1 }); }); [1, 3, 5].forEach((i) => T(g, '0', x0 + (i + 0.5) * cw, 185, { c: 'yellow', size: 16, o: o1 * during(at(1), 0.85, 1) })); T(g, 'the 0s in between are new', 200, 266, { c: 'yellow', o: o1 * during(at(1), 0.85, 1) }); }
  const o2 = end ? 1 : at(2); if (o2 > 0) { g.circle(C, 104, { c: 'faint', w: 2, o: o2 }); const orbit = (s) => { const a = [md(s, n)]; while (md(a[a.length - 1] * 2, n) !== a[0]) a.push(md(a[a.length - 1] * 2, n)); return a; }, s = end ? md(v.t, n) : at(4) > 0 ? 5 : 1, O = orbit(s), t = end ? at(6) : at(4) > 0 ? at(4) : at(3), all = !end && at(5) > 0;
    const done = Math.floor(O.length * t + 1e-6), loops = range(n).filter((x) => Math.min(...orbit(x)) === x); const colour = ['blue', 'yellow', 'green', 'pink', 'red'];
    const chord = (x, y, c, u, o = 1) => { if (x === y) { const p = P(x, 122); g.circle(p, 7, { c, w: 2, o: o * u }); return; } const p = P(x), q = P(y), d = mix(p, q, 0.5), b = mix(d, C, 0.35), pt = range(21, (i) => { const k = i / 20; return mix(mix(p, b, k), mix(b, q, k), k); }); g.line(pt, { c, w: 2.5, upto: u, o }); if (u > 0.95) g.dot(pt[14], { c, r: 4, o }); };
    if (all) loops.forEach((x, i) => { const Q = orbit(x); Q.forEach((y, j) => chord(y, Q[(j + 1) % Q.length], colour[i % 5], at(5))); }); else if (t > 0) O.forEach((y, j) => chord(y, O[(j + 1) % O.length], 'yellow', seg(t, j, O.length)));
    if (!end && at(3) === 0) { chord(3, 6, 'blue', during(at(2), 0.4, 1)); chord(6, 12, 'blue', during(at(2), 0.7, 1)); }
    range(n, (i) => { const on = !all && t > 0 && O.includes(i) && O.indexOf(i) <= done; g.node(i, P(i), { r: n > 20 ? 9 : 12, size: n > 20 ? 11 : 12, c: on ? 'yellow' : 'blue', o: o2 }); }); }
  const X = 288; if (!end) { L(g, 'each number is an\nhour: the power\nof g', X, 60, { size: 12, c: 'soft', o: at(2) }); const o3 = at(3) * (1 - at(4)); L(g, '1 → 2 → 4 → 8', X, 118, { c: 'yellow', o: o3, size: 14 }); L(g, '16 = 15 + 1', X, 142, { o: o3 }); const o4 = at(4) * (1 - at(5)); L(g, '5 → 10 → 5', X, 118, { c: 'yellow', o: o4, size: 14 }); L(g, 'a field of 4\ninside 16', X, 150, { o: o4 }); const o5 = at(5); L(g, 'three loops of 4\none loop of 2\none loop of 1', X, 130, { o: o5 }); }
  else { const O = [md(v.t, n)]; while (md(O[O.length - 1] * 2, n) !== O[0]) O.push(md(O[O.length - 1] * 2, n)); L(g, `${n} non-zero\nelements`, X, 70, { c: 'soft' }); L(g, `loop of ${O.length}`, X, 112, { c: 'yellow', size: 17 }); L(g, O.length > 3 ? `${O.slice(0, 3).join(' → ')}\n→ ${O.slice(3).join(' → ')}` : O.join(' → '), X, 146, { c: 'yellow' }); L(g, `${O.length} divides ${w}`, X, 180, { c: 'green' }); }
});

const xtime = film('Multiplying bytes by shifting', [
  'A byte is eight bits, one for each power of $x$ from $x^7$ down to 1. Multiplying by $x$, which is the byte 02, slides them all left.',
  ['The leftmost bit was 0, so nothing falls off. {57} becomes {AE}, and that is all there is to it.', 3],
  ['Do it again. This time a 1 falls off the end. It stood for $x^8$, and there is no place for that.', 3],
  'In AES $x^8 = x^4 + x^3 + x + 1$, which is the byte 1B. So XOR 1B in for the bit that fell off: {5C} becomes {47}.',
  'Any product is a few of these. Since $13 = 8 + 4 + 1$, take the byte itself, doubled twice, and doubled three times, and XOR them.',
  'Follow the byte {01} on its own: doubled eight times, it gives {1B}. A plain shift would have lost the bit and given 0 for ever.',
  'Choose a byte and a multiplier. A line marked 1B is one where a 1 fell off.',
], [slide('b', 'byte', 1, 255, 0xD4, 1, (x) => hex(x, 2)), slide('k', 'times', 1, 15, 11, 1, (x) => hex(x, 2))], (g, at, v) => {
  const x = (b) => (b & 128 ? ((b << 1) & 255) ^ 27 : b << 1), end = at(6) > 0, W = 32, x0 = 92;
  const line = (b, y, o, name, more = {}) => { bits(b, 8).forEach((q, i) => box(g, q, x0 + i * W + (more.dx ?? 0), y, W - 3, 26, { c: more.c ?? (q ? 'blue' : 'soft'), fill: q ? 0.4 : 0.08, w: 1, size: 14, o: o * (more.dx && i === 0 && more.fade ? 1 - more.fade : 1) })); if (more.bare) return; R(g, name, x0 - 10, y + 13, { size: 13, o, c: 'soft' }); L(g, `{${hex(b, 2)}}`, x0 + 8 * W + 6, y + 13, { size: 14, o, c: more.c ?? 'ink' }); };
  if (!end) { const back = 1 - at(4), o0 = at(0) * back; range(8, (i) => g.tex(i === 7 ? '1' : i === 6 ? 'x' : `x^{${7 - i}}`, [x0 + (i + 0.5) * W, 24], { size: 13, c: 'soft', o: at(0) }));
    if (back > 0) { line(0x57, 42, o0, 'start'); const s1 = during(at(0), 0.4, 1) * 0.35 + 0.65 * at(1); if (at(1) === 0) bits(0x57, 8).forEach((q, i) => T(g, '←', x0 + (i + 0.5) * W, 84, { c: 'yellow', o: o0 * during(at(0), 0.4, 1), size: 16 }));
      if (at(1) > 0 && at(1) < 0.6) line(0x57, 88, back, '', { dx: -W * during(at(1), 0, 0.55), bare: true }); if (at(1) >= 0.6) line(0xAE, 88, back, '× 02');
      if (at(2) > 0) { const d = -W * during(at(2), 0, 0.55); if (at(2) < 0.6) line(0xAE, 134, back, '', { dx: d, bare: true }); else { line(0x5C, 134, back, 'shifted'); const p = during(at(2), 0.6, 1); box(g, '1', x0 - W - 40 * 0, 134 + 40 * p, W - 3, 26, { c: 'red', fill: 0.4, size: 14, o: back * (1 - at(3)) }); T(g, 'fell off', x0 - W + 14, 215, { c: 'red', size: 12, o: back * p * (1 - at(3)) }); } }
      if (at(3) > 0) { line(0x1B, 176, back * during(at(3), 0, 0.4), 'XOR 1B', { c: 'red' }); line(0x47, 222, back * during(at(3), 0.5, 1), '× 04', { c: 'green' }); } }
    const o4 = at(4) * (1 - at(5)); if (o4 > 0) { [[0x57, '× 01', 1], [0xAE, '× 02', 0], [0x47, '× 04', 1], [0x8E, '× 08', 1]].forEach(([b, n, use], i) => { line(b, 44 + i * 36, o4 * during(at(4), i * 0.15, i * 0.15 + 0.2) * (use ? 1 : 0.35), n); }); line(0x57 ^ 0x47 ^ 0x8E, 208, o4 * during(at(4), 0.7, 1), '× 0D', { c: 'green' }); T(g, 'XOR of the three bright rows', 200, 258, { c: 'green', o: o4 * during(at(4), 0.7, 1) }); }
    const o5 = at(5); if (o5 > 0) { let b = 1; range(9, (i) => { if (i) b = x(b); if (i < 9) line(b, 38 + i * 27.5, seg(o5, i, 9), i ? `× x${['', '', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸'][i]}` : 'start', i === 8 ? { c: 'green' } : {}); }); }
  } else { let b = v.b, acc = 0; const rows = bin(v.k, 1).length; range(rows, (i) => { const use = (v.k >> i) & 1, fell = i && b & 128; if (i) b = x(b); if (use) acc ^= b; line(b, 30 + i * 40, use ? 1 : 0.35, `× ${hex(1 << i, 2)}`); if (fell) R(g, 'with 1B', x0 - 10, 58 + i * 40, { size: 11, c: 'red' }); }); line(acc, 40 + rows * 40, 1, `× ${hex(v.k, 2)}`, { c: 'green' }); T(g, 'the answer is the XOR of the bright rows', 200, 270, { c: 'green', o: at(6) }); }
});

const NAME = (p) => [3, 2, 1, 0].filter((i) => (p >> i) & 1).map((i) => (i ? (i === 1 ? 'x' : `x^${i}`) : '1')).join(' + ');
const FACT = { 8: 'x \\cdot x \\cdot x', 9: '(x + 1)(x^2 + x + 1)', 10: 'x (x + 1)^2', 12: 'x^2 (x + 1)', 14: 'x (x^2 + x + 1)', 15: '(x + 1)^3' };
const modulus = film('Why the modulus must not factor', [
  'Two bits stand for 0, 1, $x$ and $x + 1$. To multiply and stay at two bits, we need a rule for $x^2$. Try two of them.',
  ['Rule one: $x^2 = 1$, which means working modulo $x^2 + 1$. Fill in the table.', 3.5],
  'There is a zero: $(x + 1)(x + 1) = x^2 + 1 = 0$. The modulus factors, and its own factors multiply to nothing.',
  ['Rule two: $x^2 = x + 1$, working modulo $x^2 + x + 1$. No zeros, and a 1 in every row. That is a field.', 3.5],
  'The pattern is the one for whole numbers. A modulus that factors gives zero divisors, and one that doesn’t is like a prime: a field.',
  'One size of field for each prime power. $\\mathbb{Z}_4$ is not a field, but these four elements are: same size, different multiplication.',
  'Choose a rule for three bits. Only two of the eight moduli of degree 3 give a table without zeros.',
], [slide('m', 'modulus', 8, 15, 9, 1, (x) => bin(x, 4))], (g, at, v) => {
  const end = at(6) > 0, table = (m, w, x0, y0, s, t, o) => { const n = 2 ** w - 1; range(n, (i) => { T(g, bin(i + 1, w), x0 + (i + 0.5) * s, y0 - 11, { size: 11, mono: true, c: 'soft', o }); R(g, bin(i + 1, w), x0 - 5, y0 + (i + 0.5) * s, { size: 11, mono: true, c: 'soft', o }); range(n, (j) => { const p = times(i + 1, j + 1, m, w), q = o * seg(t, i * n + j, n * n); g.rect(x0 + j * s + 1, y0 + i * s + 1, s - 2, s - 2, { c: p === 0 ? 'red' : p === 1 ? 'green' : 'soft', fill: p === 0 ? 0.5 : p === 1 ? 0.35 : 0.08, w: 1, o: q }); T(g, bin(p, w), x0 + (j + 0.5) * s, y0 + (i + 0.5) * s, { size: Math.min(14, s * 0.42), mono: true, bold: p < 2, o: q }); }); }); };
  if (!end) { const o0 = at(0) * (1 - at(1)); ['00 is 0', '01 is 1', '10 is x', '11 is x + 1'].forEach((s, i) => box(g, s, 110, 40 + i * 44, 180, 34, { c: 'blue', o: o0 * seg(at(0), i, 4), size: 15 })); g.tex('x^2 = \\;?', [200, 244], { size: 20, c: 'yellow', o: o0 });
    const oL = at(1); table(5, 2, 48, 74, 44, at(1), oL); g.tex('x^2 = 1', [114, 36], { size: 16, c: 'yellow', o: oL }); table(7, 2, 244, 74, 44, at(3), at(3)); g.tex('x^2 = x + 1', [310, 36], { size: 16, c: 'yellow', o: at(3) });
    const o2 = at(2); g.circle([48 + 110, 74 + 110], 20 + 5 * Math.sin(at(2) * 6.28), { c: 'red', w: 2.5, o: o2 }); g.tex('x^2 + 1 = (x + 1)^2', [114, 232], { size: 14, c: 'red', o: o2 }); T(g, 'not a field', 114, 258, { c: 'red', o: o2 }); g.tex('x^2 + x + 1', [310, 232], { size: 14, c: 'green', o: at(3) }); T(g, 'a field', 310, 258, { c: 'green', o: at(3) });
    T(g, 'factors, like 6', 114, 280, { o: at(4) * (1 - at(5)), c: 'soft' }); T(g, 'has no factors, like 7', 310, 280, { o: at(4) * (1 - at(5)), c: 'soft' }); T(g, '4 = 2², and a field of 4 exists. There is none of 6.', 200, 282, { o: at(5), c: 'yellow' });
  } else { table(v.m, 3, 56, 58, 31, at(6), 1); const z = range(7).filter((i) => range(7).some((j) => times(i + 1, j + 1, v.m, 3) === 0)).length, X = 336; g.tex(NAME(v.m), [164, 24], { size: 15, c: 'yellow' }); T(g, z ? `${z} zero\ndivisors` : 'no zeros:\na field', X, 120, { c: z ? 'red' : 'green', size: 15 }); if (FACT[v.m]) g.tex(`= ${FACT[v.m]}`, [164, 288], { size: 14, c: 'red' }); else T(g, 'does not factor', 164, 288, { c: 'green' }); }
});

export default { '6.1': frob, '6.2': xtime, '6.3': modulus };
