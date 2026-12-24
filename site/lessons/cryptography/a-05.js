// Chapter 5: two wheels turning together, a secret read off a short wheel, and the tables that tell a field from a ring.
import { L, R, T, arrow, box, clock, cross, during, film, gcd, md, mix, range, seg, slide, tickMark } from './a-lib.js';

const wheels = film('When no single number reaches them all', [
  ['Powers of 2 modulo 3 go round a wheel of 2 places. Modulo 5 they go round a wheel of 4 places.', 4],
  'Modulo 15 a unit is a place on both wheels at once. So the units fill a grid of $2 \\times 4 = 8$ cells.',
  ['Each multiplication by 2 turns both wheels one step. Both are back at the start after 4 steps, and only 4 cells were visited.', 4.5],
  'No other choice does better. Any unit is home again after 4 steps, the least common multiple of 2 and 4. So nothing generates all 8.',
  'The cause is a shared factor. For odd primes $p$ and $q$, both $p - 1$ and $q - 1$ are even, so the wheels always meet too early.',
  'The units are cyclic only modulo 2, 4, $p^k$ and $2p^k$ with $p$ an odd prime. In $2p^k$ the wheel for 2 has a single place.',
  'Choose two wheels. They cover the whole grid exactly when their lengths share no factor.',
], [slide('a', 'first wheel', 1, 8, 4), slide('b', 'second wheel', 2, 10, 6)], (g, at, v) => {
  const end = at(6) > 0, one = !end && at(5) > 0, a = end ? v.a : one ? 1 : 2, b = end ? v.b : 4, N = a * b, m = N / gcd(a, b);
  const steps = end ? m * at(6) : one ? 4 * at(5) : at(3) > 0 ? 4 : at(2) > 0 ? 4 * at(2) : 4 * at(0) * (1 - during(at(1), 0, 0.4)), wheel = (cx, len, c, name) => { const C = [cx, 82], rr = 44; g.circle(C, rr, { c: 'faint', w: 2 }); range(len, (i) => { const p = clock(...C, rr, i, len); g.dot(p, { r: 5, c }); T(g, i, ...clock(...C, rr + 14, i, len), { size: 11, c: 'soft' }); }); g.line([C, clock(...C, rr - 8, steps, len)], { c, w: 4 }); T(g, name, cx, 155, { size: 12, c }); };
  wheel(100, a, 'yellow', end ? `${a} place${a === 1 ? '' : 's'}` : one ? 'modulo 2' : 'modulo 3'); wheel(300, b, 'blue', end ? `${b} places` : 'modulo 5');
  const o = end || one ? 1 : at(1), w = Math.min(34, 300 / b), h = Math.min(30, 100 / a), x0 = 200 - (b * w) / 2, y0 = 172, k = Math.floor(steps + 1e-6), track = end || one || at(2) > 0;
  range(a, (r) => range(b, (c) => { const first = range(m).find((i) => i % a === r && i % b === c), seen = track && first !== undefined && first <= k; g.rect(x0 + c * w + 1, y0 + r * h + 1, w - 2, h - 2, { c: seen ? 'green' : 'soft', fill: seen ? 0.45 : 0.08, w: 1, o }); if (seen && h > 14) T(g, end || one ? first : 2 ** first % 15, x0 + (c + 0.5) * w, y0 + (r + 0.5) * h, { size: 12, bold: true, o }); else if (at(3) > 0 && !end && !one && first === undefined) cross(g, x0 + (c + 0.5) * w, y0 + (r + 0.5) * h, { o: at(3) * (1 - at(5)) }); }));
  const say = (s, q, c = 'ink') => T(g, s, 200, 288, { c, o: q, size: 14 }); if (!end) { say('8 cells, one for each unit', at(1) * (1 - at(2))); say('1, 2, 4, 8, and then 1 again', at(2) * (1 - at(3)), 'green'); say('4 cells are never reached', at(3) * (1 - at(4)), 'red'); if (at(4) > 0) { say('two even wheels: home after half the steps or sooner', at(4) * (1 - at(5)), 'red'); range(2, (i) => g.circle([i ? 300 : 100, 82], 26 + 4 * Math.sin(at(4) * Math.PI * 2), { c: 'red', w: 2, o: at(4) * (1 - at(5)) })); } say('modulo 10: one wheel does all the work', at(5), 'green'); } else say(`${m} of ${N} cells: the lengths share ${m === N ? 'no factor' : `the factor ${gcd(a, b)}`}`, 1, m === N ? 'green' : 'red');
});

const trap = film('Reading a secret off a short wheel', [
  'Modulo 13, put the residues on a clock: hour $t$ holds $2^t$. Alice answers any $Y$ she is sent with $Y^a$, where $a$ is her secret.',
  ['Raising to the power $a$ takes $a$ strides. An honest $Y$ at hour 1 can land her anywhere, and the hour is hard to read back.', 3.5],
  ['Eve sends the residue at hour 4 instead. Strides of 4 can only ever land on 3 places.', 3.5],
  'So Eve looks at Alice’s answer, sees which of the 3 places it is, and knows $a$ modulo 3. Trying all three costs nothing.',
  'Next she sends hour 3, which has 4 places, and learns $a$ modulo 4. The Chinese Remainder Theorem joins the two into $a$ modulo 12.',
  'The cure is a check before use. Work in a subgroup of large prime order $q$, and refuse $Y = 1$ and any $Y$ for which $Y^q \\neq 1$.',
  'Set Alice’s secret and Eve’s hour. The fewer the places, the cheaper the reading.',
], [slide('a', 'secret $a$', 1, 12, 7), slide('h', 'Eve’s hour', 1, 11, 6)], (g, at, v) => {
  const end = at(6) > 0, a = end ? v.a : 11, h = end ? v.h : at(4) > 0 ? 3 : at(2) > 0 ? 4 : 1, n = 12, C = [140, 150], P = (t, r = 98) => clock(...C, r, t, n), m = n / gcd(h, n), hit = md(a * h, n), val = (t) => { let x = 1; for (let i = 0; i < md(t, n); i++) x = x * 2 % 13; return x; };
  const u = end ? at(6) : at(4) > 0 ? at(4) : at(2) > 0 ? at(2) : at(1), shown = new Set(range(m, (i) => md(i * h, n))), evil = end || at(2) > 0; const bright = (t) => !evil || shown.has(t);
  g.circle(C, 98, { c: 'faint', w: 2 }); const strides = a, path = range(strides + 1, (i) => P(i * h, 98 - (evil && !end ? 0 : 0))); if (u > 0 && at(5) === 0 || end) g.line(path, { c: evil ? 'red' : 'blue', w: 2, o: 0.75, upto: u });
  range(n, (t) => g.node(val(t), P(t), { r: 14, c: u > 0.97 && t === hit && at(5) === 0 || end && t === hit ? 'green' : evil && shown.has(t) ? 'red' : 'blue', o: (bright(t) ? 1 : 0.3) * at(0) })); range(n, (t) => T(g, t, ...P(t, 126), { size: 11, c: 'soft', o: at(0) }));
  const X = 288, say = (s, y, o, c = 'ink', size = 13) => L(g, s, X, y, { o, c, size });
  if (!end) { say('Y at hour 1', 60, at(1) * (1 - at(2)), 'blue'); say('12 places to\nland on', 90, at(1) * (1 - at(2)));
    const o2 = at(2) * (1 - at(4)); say('Y at hour 4', 60, o2, 'red'); say('3 places', 82, o2, 'red', 16); const o3 = at(3) * (1 - at(4)); say(`answer ${val(44)}`, 118, o3, 'green'); say('is stride 2 of 3', 138, o3); say('a = 2 mod 3', 166, o3, 'yellow', 15);
    const o4 = at(4) * (1 - at(5)); say('Y at hour 3', 60, o4, 'red'); say('4 places', 82, o4, 'red', 16); say('a = 2 mod 3', 122, o4, 'yellow'); say('a = 3 mod 4', 142, o4 * during(at(4), 0.4, 0.7), 'yellow'); say('a = 11', 176, o4 * during(at(4), 0.7, 1), 'yellow', 18);
    const o5 = at(5); say('Is Y in the\nbig subgroup?', 80, o5); say('no: refuse', 124, during(o5, 0.4, 0.8), 'red', 15); cross(g, X + 34, 150, { o: during(o5, 0.4, 0.8) }); say('yes: q places,\ntoo many to try', 192, during(o5, 0.6, 1), 'green'); g.circle(P(3), 14 + 8 * during(o5, 0, 0.5), { c: 'ink', w: 2.5, o: o5 });
  } else { say(`Y = ${val(h)}`, 56, 1, 'red', 15); say(`${m} place${m === 1 ? '' : 's'}`, 82, 1, 'red', 17); say(`answer ${val(hit)}`, 118, 1, 'green'); say(`so a = ${a % m} mod ${m}`, 144, 1, 'yellow', 15); say(m === n ? 'all of a, but\nonly because\n12 is tiny' : `${n / m} values of a\nstill fit`, 190, 1, 'soft', 12); }
});

const zero = film('Where division breaks down', [
  ['The multiplication table modulo 6, without the 0 row. Watch for zeros inside it.', 4],
  '$2 \\times 3 = 0$, although neither is 0. Such numbers are zero divisors, and modulo 6 they are 2, 3 and 4.',
  'Look along row 2: 2, 4, 0, 2, 4. It repeats itself and never shows a 1. So 2 has no inverse, and nobody can divide by 2.',
  'Row 5 shows every number once, so it holds a 1. That means 5 is a unit. In a finite ring every non-zero element is one or the other.',
  ['Now modulo 7. Not a single zero, and every row is a shuffle of 1 to 6. A ring where all non-zero elements are units is a field.', 4],
  'Why 7 and not 6? A zero in the table means 7 divides $a \\cdot b$ with both smaller than 7, and a prime can’t do that.',
  'Choose the modulus. The number of rows without a zero is $\\varphi(n)$, and it is $n - 1$ only for a prime.',
], [slide('n', 'modulus', 4, 13, 12)], (g, at, v) => {
  const end = at(6) > 0, n = end ? v.n : at(4) > 0 ? 7 : 6, k = n - 1, w = Math.min(38, 236 / k), x0 = 40, y0 = 40, t = end ? at(6) : at(4) > 0 ? at(4) : at(0), sz = Math.max(11, Math.min(15, w * 0.45));
  T(g, '×', x0 - 14, y0 - 12, { c: 'soft' }); range(k, (i) => { const u = gcd(i + 1, n) === 1; T(g, i + 1, x0 + (i + 0.5) * w, y0 - 12, { size: sz, c: 'soft' }); T(g, i + 1, x0 - 14, y0 + (i + 0.5) * w, { size: sz, c: end || at(3) > 0 ? (u ? 'green' : 'red') : 'soft', bold: true }); });
  range(k, (r) => range(k, (c) => { const p = (r + 1) * (c + 1) % n, o = seg(t, r * k + c, k * k), z = p === 0, one = p === 1, foc = !end && (at(2) > 0 && at(3) === 0 && r === 1 || at(3) > 0 && at(4) === 0 && r === 4), dim = !end && (at(2) > 0 && at(3) === 0 && r !== 1 || at(3) > 0 && at(4) === 0 && r !== 4) ? 1 - 0.65 * Math.max(at(3), at(2) * (at(3) === 0 ? 1 : 0)) : 1; g.rect(x0 + c * w + 1, y0 + r * w + 1, w - 2, w - 2, { c: z ? 'red' : one ? 'green' : foc ? 'yellow' : 'soft', fill: z ? 0.5 : one ? 0.35 : 0.08, w: foc ? 2 : 1, o: o * dim }); T(g, p, x0 + (c + 0.5) * w, y0 + (r + 0.5) * w, { size: sz, bold: z || one, o: o * dim }); }));
  const X = Math.max(284, x0 + k * w + 14), say = (s, y, o, c = 'ink', size = 13) => L(g, s, X, y, { o, c, size });
  if (!end) { const o1 = at(1) * (1 - at(2)); say('2 × 3 = 6 = 0', 80, o1, 'red', 15); say('3 × 4 = 12 = 0', 106, o1, 'red', 15); if (o1 > 0) [[1, 2], [2, 1], [2, 3], [3, 2]].forEach(([r, c]) => g.circle([x0 + (c + 0.5) * w, y0 + (r + 0.5) * w], 12 + 5 * at(1), { c: 'red', w: 2, o: o1 })); const o2 = at(2) * (1 - at(3)); say('row 2 has\nno 1 in it', 90, o2, 'red', 15); const o3 = at(3) * (1 - at(4)); say('5 × 5 = 25 = 1', 90, o3, 'green', 15); say('units: 1, 5', 124, o3, 'green'); say('zero divisors:\n2, 3, 4', 156, o3, 'red'); say('6 rows,\n6 shuffles', 90, at(4), 'green', 15); if (at(5) > 0) { g.tex('7 \\mid a \\cdot b', [X + 48, 150], { size: 17, o: at(5) }); say('would need a 7\nin a or in b', 184, at(5), 'yellow'); } }
  else { const u = range(k).filter((i) => gcd(i + 1, n) === 1).length; say(`${u} unit${u === 1 ? '' : 's'}`, 80, 1, 'green', 16); say(`${k - u} zero divisor${k - u === 1 ? '' : 's'}`, 106, 1, 'red'); say(u === k ? 'a field' : 'not a field', 140, 1, u === k ? 'green' : 'red', 17); if (u === k) tickMark(g, X + 70, 140); }
});

export default { '5.1': wheels, '5.2': trap, '5.3': zero };
