// Chapter 4: why a^(p-1) is 1, a clock that turns multiplying into adding, why a prime can't hide in a product, and a grid of remainders.
import { L, T, arrow, box, clock, cross, during, film, gcd, inv, md, mix, pw, range, runner, seg, slide, sum, tickMark } from './a-lib.js';

const fermat = film('Why the same numbers come back shuffled', [
  ['Take 1 to 6 and multiply each by 3, modulo 7. Follow each number down to where it lands.', 4],
  'Nothing collides and nothing is missed. The same six numbers come out in another order, because multiplying by 3 can be undone.',
  'So the product of the top row equals the product of the bottom row. Call it $P$.',
  'But each number below is 3 times one above. The bottom row holds six extra factors of 3, so $3^6 \\cdot P \\equiv P$.',
  '$P$ shares no factor with 7, so it cancels, and $3^6 \\equiv 1 \\pmod 7$. That is Fermat’s little theorem.',
  'For a composite modulus, start with the residues that share no factor with it. Modulo 15 there are 8, so $a^8 \\equiv 1$. That is Euler’s theorem.',
  'Choose a multiplier and a modulus. If the two share a factor, different numbers land on one place, and the whole argument is lost.',
], [slide('a', 'multiplier', 2, 20, 6), slide('n', 'modulus', 5, 20, 14)], (g, at, v) => {
  const end = at(6) > 0, eu = !end && at(5) > 0, n = end ? v.n : eu ? 15 : 7, a = end ? v.a : eu ? 2 : 3, ok = gcd(a, n) === 1, units = range(n).filter((x) => gcd(x, n) === 1), top = ok ? units : range(n - 1, (i) => i + 1), im = [...new Set(top.map((x) => md(a * x, n)))].sort((x, y) => x - y);
  const X = (i, k) => 200 + (i - (k - 1) / 2) * Math.min(52, 352 / k), rad = top.length > 14 ? 9 : top.length > 12 ? 11 : 13, sz = top.length > 12 ? 11 : 13, t = end ? at(6) : eu ? at(5) : at(0), k = top.length;
  T(g, `multiply by ${a}, modulo ${n}`, 200, 26, { c: 'soft' });
  top.forEach((x, i) => { const j = im.indexOf(md(a * x, n)), p = [X(i, k), 72 + rad], q = [X(j, im.length), 178 - rad], u = seg(t, i, k); g.line([p, q], { c: ok ? 'blue' : 'red', w: 2, upto: u }); g.node(x, [p[0], 72], { r: rad, size: sz, c: 'yellow' }); });
  im.forEach((x, j) => { const last = Math.max(...top.map((y, i) => (md(a * y, n) === x ? i : -1))), many = top.filter((y) => md(a * y, n) === x).length; g.node(x, [X(j, im.length), 178], { r: rad, size: sz, c: many > 1 ? 'red' : 'green', o: seg(t, last, k) }); });
  const mid = end || eu ? 0 : 1, o1 = at(1) * (1 - at(2)) * mid; T(g, '6 numbers in, 6 different numbers out', 200, 216, { c: 'green', o: o1 });
  const o2 = at(2) * (1 - at(5)) * mid; if (o2 > 0) { [[50, 'yellow'], [200, 'green']].forEach(([y, c]) => g.line([[X(0, 6) - 20, y], [X(5, 6) + 20, y]], { c, w: 2, upto: at(2), o: o2 })); T(g, 'top product P', 200, 224, { c: 'yellow', o: o2 * (1 - at(3)), size: 15 }); T(g, 'bottom product P', 200, 248, { c: 'green', o: o2 * (1 - at(3)), size: 15 }); }
  const o3 = at(3) * (1 - at(5)) * mid; range(6, (i) => T(g, '× 3', X(i, 6), 218, { c: 'pink', size: 15, o: o3 * seg(at(3), i, 6), bold: true })); g.tex('3^6 \\cdot P \\equiv P', [200, 246], { size: 18, o: o3 * (1 - at(4)) }); g.tex('3^6 \\equiv 1 \\pmod{7}', [200, 250], { size: 20, c: 'green', o: at(4) * (1 - at(5)) * mid });
  if (eu) { T(g, '8 numbers in, 8 out', 200, 214, { c: 'green', o: at(5) }); g.tex('2^8 = 256 \\equiv 1 \\pmod{15}', [200, 248], { size: 19, c: 'green', o: during(at(5), 0.6, 1) }); }
  if (end) { T(g, `${k} numbers in, ${im.length} out`, 200, 214, { c: ok ? 'green' : 'red' }); g.tex(`${a}^{${units.length}} \\equiv ${pw(a, units.length, n)} \\pmod{${n}}`, [200, 246], { size: 19, c: ok ? 'green' : 'red' }); T(g, ok ? 'no shared factor, so the power is 1' : `both have the factor ${gcd(a, n)}, so no power is ever 1`, 200, 278, { size: 12, c: 'soft' }); }
});

const ROOT = { 11: 2, 13: 2, 17: 3, 19: 2, 23: 5 }, PRIMES = [11, 13, 17, 19, 23];
const logs = film('A clock that turns multiplying into adding', [
  ['Modulo 13, keep doubling: 1, 2, 4, 8, 3 and so on. All twelve non-zero residues appear before 1 returns, so 2 is a primitive root.', 4.5],
  'That gives a clock with twelve hours. At hour $t$ stands $2^t$, and every residue has exactly one hour.',
  ['To multiply 6 by 7, add their hours: $5 + 11 = 16$, which is hour 4. There stands 3, and indeed $42 = 39 + 3$.', 4],
  ['Powers of 9 are strides of 8, since 9 stands at hour 8. They touch only three hours. The order of 9 is $12 / \\gcd(8, 12) = 3$.', 3.5],
  'A stride that shares no factor with 12 visits every hour. There are four: 1, 5, 7 and 11. So 2, 6, 11 and 7 are the primitive roots.',
  'Finding the hour of a residue is a discrete logarithm. For a large, well-chosen prime, ordinary computers have no known fast way to do it.',
  'Choose a prime and a stride. The number of stops is the order of the residue standing at that hour.',
], [slide('i', 'prime', 0, 4, 2, 1, (i) => String(PRIMES[i])), slide('k', 'stride', 1, 22, 6)], (g, at, v) => {
  const end = at(6) > 0, p = end ? PRIMES[v.i] : 13, b = ROOT[p], n = p - 1, C = [142, 150], P = (t, r = 92) => clock(...C, r, t, n), val = (t) => pw(b, md(t, n), p), rad = n > 16 ? 10 : 14;
  const wide = n > 16 ? 11 : 13, on = (t) => (end ? 1 : seg(at(0), t, n)); g.circle(C, 92, { c: 'faint', w: 2 });
  if (!end) runner(g, range(n + 1, (t) => P(t)), at(0), { c: 'ink', r: 5 });
  const k = end ? md(v.k, n) || n : 8, stops = n / gcd(k, n), t3 = end ? at(6) : at(3) * (1 - at(4)), hit = new Set(range(Math.min(stops, Math.floor(stops * t3 + 1e-6)) + 1, (i) => md(i * k, n)));
  if (t3 > 0) g.line(range(stops + 1, (i) => P(i * k)), { c: 'pink', w: 2.5, upto: end ? at(6) : at(3), o: end ? 1 : 1 - at(4) });
  const gen = at(4) * (1 - at(5));
  range(n, (t) => { const isGen = gcd(t, n) === 1, c = t3 > 0 && hit.has(t) ? 'pink' : gen > 0.5 && isGen ? 'green' : at(2) > 0 && !end && at(3) === 0 && (t === 5 || t === 11) ? 'yellow' : at(2) > 0.9 && at(3) === 0 && t === 4 ? 'green' : 'blue'; g.node(val(t), P(t), { r: rad, size: wide, c, o: on(t) }); T(g, t, ...P(t, 92 + rad + 13), { size: 11, c: 'soft', o: end ? 1 : at(1) }); if (gen > 0 && isGen) g.circle(P(t), rad + 4, { c: 'green', w: 2, o: gen }); });
  const o2 = at(2) * (1 - at(3)); if (o2 > 0) { const rr = 66, arc = (s, e, u) => range(31, (i) => P(s + (e - s) * u * i / 30, rr)); g.line(arc(0, 5, during(at(2), 0, 0.3)), { c: 'yellow', w: 4, o: o2 }); g.line(arc(5, 16, during(at(2), 0.3, 0.9)).map((q, i) => mix(q, C, i * 0.004)), { c: 'pink', w: 4, o: o2 * (at(2) > 0.08 ? 1 : 0) }); }
  const X = 288; L(g, 'outside: hour', X, 40, { size: 12, c: 'soft', o: end ? 1 : at(1) }); L(g, 'inside: residue', X, 58, { size: 12, c: 'soft', o: end ? 1 : at(1) });
  L(g, '6 is at hour 5', X, 100, { c: 'yellow', o: o2 }); L(g, '7 is at hour 11', X, 122, { c: 'pink', o: o2 }); L(g, '5 + 11 = 12 + 4', X, 150, { o: o2 * during(at(2), 0.5, 0.8) }); L(g, 'hour 4 holds 3', X, 174, { c: 'green', o: o2 * during(at(2), 0.8, 1) });
  const o3 = at(3) * (1 - at(4)); L(g, 'hours 0, 8, 4', X, 110, { c: 'pink', o: o3 }); L(g, 'residues 1, 9, 3', X, 132, { c: 'pink', o: o3 }); L(g, 'then back to 1', X, 154, { o: o3 }); L(g, 'ringed: strides\nthat visit every\nhour', X, 130, { c: 'green', o: gen });
  const o5 = at(5) * (end ? 0 : 1); if (o5 > 0) { L(g, 'hour to residue:\neasy', X, 104, { c: 'green', o: o5 }); L(g, 'residue to hour:\nno fast way known', X, 160, { c: 'red', o: o5 * during(at(5), 0.4, 1), size: 12 }); const t = Math.round(24 * at(5)); g.circle(P(t), rad + 5, { c: 'ink', w: 2.5, o: o5 }); }
  if (end) { L(g, `root ${b} modulo ${p}`, X, 92, { c: 'blue' }); L(g, `hour ${k % n} holds ${val(k)}`, X, 118, { c: 'pink' }); L(g, `${stops} stop${stops === 1 ? '' : 's'}`, X, 146, { size: 18, bold: true }); L(g, `gcd(${k}, ${n}) = ${gcd(k, n)}`, X, 172, { c: 'soft', size: 12 }); L(g, `${n} / ${gcd(k, n)} = ${stops}`, X, 192, { c: 'soft', size: 12 }); if (stops === n) L(g, `${val(k)} is a\nprimitive root`, X, 226, { c: 'green' }); }
});

/** The shortest walk: x jumps of a to the right and y of m to the left, ending on gcd(a, m). */
const walk = (a, m) => { const d = gcd(a, m); for (let x = 1; ; x++) if ((a * x - d) % m === 0) return { x, y: (a * x - d) / m, d }; };
const lemma = film('Why a prime can’t hide in a product', [
  ['Start at 0. You may jump 7 to the right or 5 to the left, as often as you like. Where can you end up?', 3],
  ['Three jumps right and four jumps left end on 1, so $7 \\cdot 3 - 5 \\cdot 4 = 1$. Repeat that walk and you can reach every whole number.', 4],
  'With 6 and 4 you never leave the even numbers. The closest you get to 0 is 2, the greatest common divisor. This is Bézout’s identity.',
  ['Now suppose 5 divides $7b$. Take the walk that ended on 1 and make every jump $b$ times as long. It ends on $b$.', 3.5],
  'Every long jump is $7b$ or $5b$, and 5 divides both. So the walk never leaves the multiples of 5, and it ends on $b$. So 5 divides $b$.',
  'It all rests on a walk that ends on 1. 6 divides $4 \\cdot 3$ but divides neither 4 nor 3: jumps of 4 and 6 can’t reach 1.',
  'Choose the two jumps. When the walk ends on 1, the first number can be cancelled modulo the second.',
], [slide('a', 'right', 2, 13, 8), slide('m', 'left', 2, 13, 11)], (g, at, v) => {
  const end = at(6) > 0, ev = !end && (at(2) > 0 && at(3) === 0 || at(5) > 0), a = end ? v.a : ev ? (at(5) > 0 ? 4 : 6) : 7, m = end ? v.m : ev ? (at(5) > 0 ? 6 : 4) : 5, W = walk(a, m), far = a * W.x, big = !end && at(3) > 0 && at(5) === 0, X = (x) => 26 + (x / Math.max(far, 8)) * 340, y = 150;
  const u = end ? at(6) : at(5) > 0 ? at(5) : at(3) > 0 ? at(3) : at(2) > 0 ? at(2) : at(1) > 0 ? mix(1 / 7, 1, at(1)) : at(0) / 7, N = W.x + W.y, done = u * N, name = (k) => (big ? (k ? (k === 1 ? 'b' : `${k}b`) : '0') : String(k));
  g.line([[X(0) - 12, y], [X(far) + 12, y]], { c: 'soft', w: 2 }); const lab = far > 60 ? 10 : far > 30 ? 5 : 1; range(far + 1, (k) => { g.line([[X(k), y - 3], [X(k), y + 3]], { c: 'soft', w: 1 }); if (!big && k % lab === 0 && (lab > 1 || far <= 22 || k % 2 === 0) && (k === W.d ? false : Math.abs(X(k) - X(W.d)) > 13)) T(g, k, X(k), y + 16, { size: 11, c: 'soft' }); if (ev && k % W.d === 0) g.dot([X(k), y], { c: 'blue', r: 3.5, o: at(5) > 0 ? at(5) : at(2) }); if (big && k % 5 === 0 && k) T(g, `${k}b`, X(k), y + 16, { size: 11, c: 'soft', o: at(4) }); });
  const arc = (s, e, up, t, c) => { const h = Math.min(up ? 74 : 60, 12 + Math.abs(X(e) - X(s)) * 0.42); g.line(range(25, (i) => [mix(X(s), X(e), i / 24), y - (up ? 1 : -1) * (up ? 0 : 26) - (up ? 1 : -1) * h * Math.sin(Math.PI * i / 24)]), { c, w: 2.5, upto: t }); };
  range(W.x, (i) => arc(i * a, (i + 1) * a, true, during(done, i, i + 1), 'yellow')); range(W.y, (j) => arc(far - j * m, far - (j + 1) * m, false, during(done, W.x + j, W.x + j + 1), 'pink'));
  const fin = clampEnd(done, N); g.dot([X(W.d), y], { c: 'green', r: 6, o: fin }); T(g, name(W.d), X(W.d), y + 16, { size: 13, bold: true, c: 'green', o: fin });
  T(g, `jumps of ${name(a)} to the right`, 200, 32, { c: 'yellow', size: 14 }); T(g, `jumps of ${name(m)} to the left`, 200, 52, { c: 'pink', size: 14 });
  const eq = big ? '3 \\cdot 7b - 4 \\cdot 5b = b' : `${W.x} \\cdot ${a} - ${W.y} \\cdot ${m} = ${W.d}`; g.tex(eq, [200, 262], { size: 17, c: 'green', o: fin });
  if (at(4) > 0 && !end && at(5) === 0) T(g, 'every landing is a multiple of 5', 200, 286, { c: 'ink', o: at(4) }); if (end) { T(g, W.d === 1 ? `${a} can be cancelled modulo ${m}` : `common factor ${W.d}: ${a} can’t be cancelled modulo ${m}`, 200, 287, { c: W.d === 1 ? 'green' : 'red' }); }
  if (at(5) > 0 && !end) T(g, 'the walk stops at 2, so the argument never starts', 200, 287, { c: 'red', o: at(5) });
});
const clampEnd = (d, n) => during(d, n - 0.4, n);

const grid = film('Four square roots, and the factors fall out', [
  ['Place 0 to 14 in a grid. The row is the remainder by 3 and the column the remainder by 5, so each step goes one down and one right.', 5],
  'Wrapping at the edges, it fills every cell exactly once. A number below 15 and its pair of remainders are the same information.',
  'Cross out row 0 and column 0. What is left shares no factor with 15, and it is a smaller rectangle: $\\varphi(15) = 2 \\times 4 = 8$.',
  'Rows and columns calculate separately. So $x^2 = 1$ needs remainder $1$ or $-1$ in each. That makes four square roots of 1, not two.',
  '1 and 14 are the plain ones, $1$ and $-1$. The other two mix the signs: 4 is $1$ by rows and $-1$ by columns.',
  'A mixed root gives the factors away. $4 - 1 = 3$ is 0 by rows but not by columns, so $\\gcd(4 - 1, 15)$ is a prime factor.',
  'Choose $x$ modulo 35. The outlined cells have the same square, and any two that aren’t opposite signs split 35.',
], [slide('x', '$x$', 1, 34, 11)], (g, at, v) => {
  const end = at(6) > 0, p = end ? 5 : 3, q = end ? 7 : 5, n = p * q, w = end ? 38 : 43, h = end ? 34 : 46, x0 = 44, y0 = end ? 42 : 62, P = (r, c) => [x0 + c * w, y0 + r * h];
  T(g, `remainder by ${q}`, x0 + q * w / 2, y0 - 32, { size: 12, c: 'blue' }); range(q, (c) => T(g, c, x0 + (c + 0.5) * w, y0 - 13, { size: 12, c: 'blue' })); range(p, (r) => T(g, r, x0 - 13, y0 + (r + 0.5) * h, { size: 12, c: 'pink' })); T(g, `rows: by ${p}`, x0 + q * w / 2, y0 + p * h + 14, { size: 12, c: 'pink' });
  const s = end ? v.x * v.x % n : 1, roots = range(n).filter((x) => x * x % n === s), o3 = end ? 1 : at(3);
  range(n, (x) => { const r = x % p, c = x % q, [X, Y] = P(r, c), o = end ? 1 : seg(at(0), x, n), dead = !r || !c, cut = end ? 0 : at(2) * (dead ? 1 : 0), root = roots.includes(x) && o3 > 0; g.rect(X + 1, Y + 1, w - 3, h - 3, { c: root ? 'green' : 'soft', fill: (root ? 0.3 * o3 : 0.08), w: root ? 1 + 1.5 * o3 : 1, o: 1 - 0.6 * cut }); T(g, x, X + w / 2, Y + h / 2, { size: 15, bold: root, o: o * (1 - 0.65 * cut) }); if (cut > 0) g.line([[X + 6, Y + h - 8], [X + w - 8, Y + 6]], { c: 'red', w: 2, o: cut * 0.8, upto: at(2) }); });
  if (!end && at(0) < 1) { const x = Math.min(n - 1, Math.floor(at(0) * n)), [X, Y] = P(x % p, x % q); g.rect(X + 1, Y + 1, w - 3, h - 3, { c: 'yellow', fill: 0.15, w: 2.5 }); }
  const K = end ? 322 : 274, me = end ? v.x : 4, opp = n - me; const one = at(1) * (1 - at(2)); if (one > 0) { const [X, Y] = P(1, 3); g.rect(X, Y, w, h, { c: 'yellow', fill: 0.2, w: 3, o: one }); L(g, 'row 1, column 3:\nonly 13', K, 110, { c: 'yellow', o: one }); }
  L(g, '2 × 4 = 8 left', K, 110, { c: 'green', size: 15, o: at(2) * (1 - at(3)) });
  if (!end) { const o = at(3) * (1 - at(4)); L(g, 'rows 1 and 2:\n1 and −1 by 3', K, 96, { c: 'pink', o }); L(g, 'columns 1 and 4:\n1 and −1 by 5', K, 146, { c: 'blue', o }); }
  const o4 = at(4) * (end ? 0 : 1); if (o4 > 0) { L(g, '4: (1, −1)', K, 92, { c: 'yellow', size: 15, o: o4 }); L(g, '11: (−1, 1)', K, 114, { c: 'yellow', size: 15, o: o4 }); [4, 11].forEach((x) => { const [X, Y] = P(x % 3, x % 5); g.circle([X + w / 2, Y + h / 2], 17, { c: 'yellow', w: 2.5, o: o4 }); }); }
  const o5 = at(5) * (end ? 0 : 1); if (o5 > 0) { arrow(g, [P(1, 4)[0] + 8, P(1, 4)[1] + h / 2 + 12], [P(1, 1)[0] + w - 6, P(1, 1)[1] + h / 2 + 12], { c: 'yellow', upto: o5 }); L(g, 'same row, so 3\ndivides 4 − 1', K, 150, { o: o5 }); L(g, 'gcd(3, 15) = 3', K, 190, { c: 'green', o: o5 }); T(g, '15 = 3 × 5', x0 + q * w / 2, 252, { size: 18, bold: true, c: 'green', o: during(at(5), 0.5, 1) }); }
  if (end) { const [X, Y] = P(me % p, me % q); g.circle([X + w / 2, Y + h / 2], 15 + 2 * at(6), { c: 'yellow', w: 2.5, o: at(6) }); L(g, `x = ${me}`, K, 60, { c: 'yellow', size: 15 }); L(g, `square ${s}`, K, 84, { c: 'green' }); L(g, `${roots.length} root${roots.length === 1 ? '' : 's'}`, K, 106, { c: 'green', bold: true }); const mixd = roots.find((x) => x !== me && x !== opp); T(g, mixd === undefined ? 'only x and −x: no factor here' : `gcd(${Math.abs(me - mixd)}, 35) = ${gcd(Math.abs(me - mixd), 35)}, from the roots ${me} and ${mixd}`, 200, 262, { c: mixd === undefined ? 'soft' : 'green', size: 14 }); }
});

export default { '4.1': fermat, '4.2': logs, '4.3': lemma, '4.4': grid };
