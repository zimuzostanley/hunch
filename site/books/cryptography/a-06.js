// Chapter 6 of the full subject: a quadratic over a binary field, and the smallest field that holds an element of a given order.
import { bn, choose, factor, gcd, gmul, int, isPrime, nums, phi, pick, pol, pw, range, skill, text, F16, F8 } from './lib.js';

export const skills = [
  skill('subfields-frobenius', null, '6.1', [
    [1950, 170, (r) => {
      const [m, w] = pick(r, [[F16, 4], [0b11001, 4], [0b100101, 5], [0b101001, 5]]), N = 2 ** w, b = int(r, 1, N - 1), c = int(r, 1, N - 1), f = (z) => gmul(z, z, m) ^ gmul(b, z, m), roots = range(N).filter((z) => f(z) === c); if (!roots.length && r() < 0.6) return null; const im = [...new Set(range(N, f))].sort((x, y) => x - y);
      return text(`In $\\mathbb{F}_{${N}}$, ${w} bits are coefficients, highest power first, reduced modulo $${pol(m)}$. Solve $z^2 + ${b === 1 ? '' : `B`}z = C$ with ${b === 1 ? '' : `$B$ = ${bn(b, w)} and `}$C$ = ${bn(c, w)}. Give both solutions, smaller first, or NONE.`, roots.length ? roots.map((x) => bn(x, w)).join(' ') : 'NONE', w === 4 ? 'like 0011 1010, or NONE' : 'like 00110 10100, or NONE', [
        `Completing the square needs a division by 2, which is 0 here. Use that squaring is linear instead: $f(z) = z^2 + ${b === 1 ? '' : 'B'}z$ satisfies $f(y + z) = f(y) + f(z)$`,
        `So $f$ is fixed by its values on single bits: ${range(w, (i) => `$f$(${bn(1 << i, w)}) = ${bn(f(1 << i), w)}`).join(', ')}`,
        `Its zeros are 0 and ${bn(b, w)}, so solutions come in pairs that differ by ${bn(b, w)}, and only half the elements are values${im.length <= 8 ? `: ${im.map((x) => bn(x, w)).join(', ')}` : ''}`,
        roots.length ? `${bn(c, w)} is one of them: the XOR of the values for the bits of ${bn(roots[0], w)}. The other solution is ${bn(roots[0], w)} ⊕ ${bn(b, w)} = ${bn(roots[1], w)}` : `${bn(c, w)} is not one of them, so there is no solution`,
        `Over a binary field a quadratic is a system of linear equations in bits, which is why decompressing a point on a binary curve is easy`], { data: { m, w, b, c } });
    }],
  ]),
  skill('primitive-elements', null, '6.1', [
    [1900, 140, (r) => {
      const p = pick(r, [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31]), k = int(r, 5, 900); if (gcd(k, p) > 1) return null; let m = 1, x = p % k; while (x !== 1 % k) { x = x * p % k; m++; } if (m < 2 || m > 12) return null; const N = p ** m, half = phi(k); if (N > 1e15 || N - 1 === k && r() < 0.7) return null;
      return nums(`What is the smallest $m$ for which the field $\\mathbb{F}_{${p}^m}$ contains an element whose multiplicative order is exactly ${k}, and how many such elements does it then contain?`, [['m', m], ['How many', half]], [
        `The non-zero elements form a cycle of $${p}^m - 1$, which has an element of order ${k} exactly when ${k} divides $${p}^m - 1$`,
        `That says $${p}^m \\equiv 1 \\pmod{${k}}$: $m$ is the order of ${p} modulo ${k}`,
        `Powers of ${p} modulo ${k}: ${range(m, (i) => pw(p, i + 1, k)).join(', ')}. So $m = ${m}$`,
        `A cycle has $\\varphi(${k}) = ${half}$ elements of that order, whatever its length`,
        `Raising to the power ${p} permutes them in loops of ${m}, so they are the roots of $${half}/${m} = ${half / m}$ irreducible polynomial${half === m ? '' : 's'} of degree ${m}. This is how the field for a code or a pairing is chosen`]);
    }],
  ]),
  skill('field-inverses', null, '6.2', [
    [1900, 150, (r) => {
      const m = 0x11b, b = pick(r, [2, 3, 4, 5, 9, 0x0b, 0x0d, 0x0e, 0x11, 0x1b]), a = int(r, 3, 255), k = gmul(a, b, m), x = int(r, 1, 255), y = gmul(a, x, m) ^ int(r, 1, 255), c = y ^ gmul(a, x, m), x2 = x ^ b, y2 = gmul(a, x2, m) ^ c; const h = (v) => v.toString(16).toUpperCase().padStart(2, '0');
      return text(`A byte cipher over the AES field is $y = a \\cdot x \\oplus c$ with secret bytes $a$ and $c$. Inputs {${h(x)}} and {${h(x2)}} gave {${h(y)}} and {${h(y2)}}. Which value of $a \\cdot$ {${h(b)}} follows, and so what does input {${h(x ^ gmul(b, 2, m))}} give? Answer with that output, in hex.`, h(y ^ gmul(k, 2, m)), 'two hex digits, like 3F', [
        `XOR the two outputs and $c$ cancels: $a \\cdot$ ({${h(x)}} ⊕ {${h(x2)}}) = $a \\cdot$ {${h(b)}} = {${h(y)}} ⊕ {${h(y2)}} = {${h(k)}}`,
        `The new input differs from the first by {${h(gmul(b, 2, m))}}, which is {02} × {${h(b)}}`,
        `So the output differs from the first by {02} × {${h(k)}} = {${h(gmul(k, 2, m))}}: a shift${k > 127 ? ', then XOR with 1B because the top bit was 1' : ', with no reduction because the top bit was 0'}`,
        `{${h(y)}} ⊕ {${h(gmul(k, 2, m))}} = {${h(y ^ gmul(k, 2, m))}}. No inverse was needed, though dividing {${h(k)}} by {${h(b)}} would give $a$ outright`,
        `Differences pass through a linear map untouched by the constant. This is why AES needs one step that is not linear: inversion`], { data: { b, x, x2, y, y2 } });
    }],
  ]),
];
export const lessons = { 'binary-field-products': '6', 'field-inverses': '6.2', irreducibles: '6.3', 'fields-vs-rings': '6.3', 'subfields-frobenius': '6.1', 'primitive-elements': '6.1' };
