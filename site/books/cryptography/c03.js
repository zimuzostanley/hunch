// Chapter 3, the deeper pass: congruences as arguments, linear congruences, the cost of exponentiation.
import { Fl, LET, Or, S, choose, gcd, int, inv, mod, num, nums, pick, range, sample, skill, tick } from './lib.js';

const bits = (k) => k.toString(2);

export default [
  skill('units-zero-divisors', 'Units and zero divisors', 3, [
    [1150, 50, (r) => {
      const n = pick(r, [8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25, 26, 27, 28, 30, 33, 35, 36, 39, 40, 42, 45, 48, 50]), as = sample(r, range(n - 2, (i) => i + 2), 4), st = as.map((a) => S(`${a}`, gcd(a, n) === 1, gcd(a, n) === 1 ? `$\\gcd(${a}, ${n}) = 1$, so ${a} has an inverse and its row hits every residue once.` : `$\\gcd(${a}, ${n}) = ${gcd(a, n)}$, so $${a} \\times ${n / gcd(a, n)} \\equiv 0$: the row repeats and never reaches 1.`, a));
      if (st.every((x) => x.ok) || st.every((x) => !x.ok)) return null;
      return tick(r, `In the multiplication table of $\\mathbb{Z}_{${n}}$, the row of $a$ lists $a \\cdot 0, a \\cdot 1, \\dots, a \\cdot ${n - 1}$ mod ${n}. For which of these $a$ is the row a rearrangement of all ${n} residues?`, st, { keep: true, head: '$a$', words: ['is a unit', 'is not'], lead: [`A row is one-to-one exactly when $a$ can be cancelled, which is when $\\gcd(a, ${n}) = 1$`] });
    }],
    [1450, 60, (r) => {
      const n = int(r, 12, 400), a = int(r, 2, n - 1), g = gcd(a, n); if (g === 1 || g === a && r() < 0.6) return null;
      return num(`In $\\mathbb{Z}_{${n}}$, the residue ${a} is a zero divisor. What is the smallest positive $x$ with $${a}x \\equiv 0 \\pmod{${n}}$?`, n / g, [`$${a}x$ must be a multiple of ${n}. With $\\gcd(${a}, ${n}) = ${g}$, write $${a} = ${g} \\times ${a / g}$ and $${n} = ${g} \\times ${n / g}$`, `Then $${n / g}$ must divide $${a / g}\\,x$, and ${a / g} shares nothing with ${n / g}, so $${n / g}$ divides $x$`, `$x = ${n / g}$: check $${a} \\times ${n / g} = ${a * n / g} = ${a / g} \\times ${n}$`, `A residue with such an $x$ below $n$ cannot have an inverse: multiplying $ax \\equiv 0$ by it would give $x \\equiv 0$`]);
    }],
    [1650, 70, (r) => {
      const n = int(r, 12, 600), c = int(r, 2, n - 1), g = gcd(c, n); if (g === 1 && r() < 0.85) return null;
      return num(`You know that $${c}\\,a \\equiv ${c}\\,b \\pmod{${n}}$ and nothing else about $a$ and $b$. The strongest conclusion that always follows is $a \\equiv b \\pmod{m}$. What is $m$?`, n / g, [`The hypothesis says ${n} divides $${c}(a - b)$`, `$\\gcd(${c}, ${n}) = ${g}$. Divide through: $${n / g}$ divides $${c / g}(a - b)$, and ${c / g} is coprime to ${n / g}`, `So $${n / g}$ divides $a - b$, and nothing more: $a = b + ${n / g}$ satisfies the hypothesis`, `Cancelling $c$ replaces the modulus $n$ by $n / \\gcd(c, n)$. Only a unit cancels for free`]);
    }],
  ]),
  skill('linear-congruences', 'Solving linear congruences', 3.2, [
    [1300, 50, (r) => {
      const n = int(r, 6, 90), a = int(r, 2, n - 1), d = gcd(a, n), b = r() < 0.55 ? d * int(r, 0, n / d - 1) : int(r, 1, n - 1), ok = b % d === 0; if (d === 1 && r() < 0.8) return null;
      return num(`How many solutions $x$ in $\\{0, \\dots, ${n - 1}\\}$ does $${a}x \\equiv ${b} \\pmod{${n}}$ have?`, ok ? d : 0, [`$d = \\gcd(${a}, ${n}) = ${d}$`, ok ? `$${d}$ divides ${b}, so there are solutions, and exactly $d = ${d}$ of them, spaced $${n}/${d} = ${n / d}$ apart` : `$${a}x - ${n}y$ is always a multiple of ${d}, and ${b} is not, so there are none`, `A solution exists exactly when $\\gcd(a, n)$ divides $b$, and then there are $\\gcd(a, n)$ of them`]);
    }],
    [1500, 90, (r) => {
      const d = int(r, 2, 8), m = int(r, 3, 30), a1 = int(r, 1, m - 1), x0 = int(r, 0, m - 1), n = d * m, a = d * a1, b = mod(a * x0, n); if (gcd(a1, m) !== 1 || a1 === 1) return null;
      return nums(`Solve $${a}x \\equiv ${b} \\pmod{${n}}$. Give the number of solutions in $\\{0, \\dots, ${n - 1}\\}$ and the smallest of them.`, [['How many', d], ['Smallest', x0]], [`$\\gcd(${a}, ${n}) = ${d}$ divides ${b}. Divide all three numbers: $${a1}x \\equiv ${b / d} \\pmod{${m}}$`, `$${a1}^{-1} \\equiv ${inv(a1, m)} \\pmod{${m}}$, so $x \\equiv ${inv(a1, m)} \\times ${b / d} \\equiv ${x0} \\pmod{${m}}$`, `Modulo ${n} that is ${d} solutions: ${range(Math.min(d, 4), (i) => x0 + i * m).join(', ')}${d > 4 ? ', ...' : ''}`, `The modulus must be divided along with both sides. Dividing only $a$ and $b$ gives a different, usually unsolvable, congruence`]);
    }],
    [1700, 100, (r) => {
      const d = int(r, 2, 6), m = int(r, 5, 25), a1 = int(r, 2, m - 1), x0 = int(r, 1, m - 1), n = d * m, a = d * a1, bad = pick(r, [-1, 0, 1, 2, 4]); if (gcd(a1, m) !== 1) return null;
      const b = bad === 0 ? mod(a * x0, n) + int(r, 1, d - 1) : mod(a * x0, n), i = inv(a1, m), iw = bad === 2 ? mod(i + pick(r, [1, 2, m - 1]), m) : i, b1 = Math.floor(b / d); if (bad === 2 && mod(a1 * iw, m) === 1) return null;
      const lines = [
        `$\\gcd(${a}, ${n}) = ${d}$, and ${d} divides ${b}, so solutions exist.`,
        `Divide through by ${d}: $${a1}x \\equiv ${b1} \\pmod{${bad === 1 ? n : m}}$.`,
        `$${a1}^{-1} \\equiv ${iw} \\pmod{${m}}$, because $${a1} \\times ${iw} = ${a1 * iw} \\equiv 1 \\pmod{${m}}$.`,
        `So $x \\equiv ${iw} \\times ${b1} \\equiv ${mod(iw * b1, m)} \\pmod{${m}}$.`,
        bad === 4 ? `Therefore $x = ${mod(iw * b1, m)}$ is the only solution in $\\{0, \\dots, ${n - 1}\\}$.` : `In $\\{0, \\dots, ${n - 1}\\}$ that is ${d} solutions, ${mod(iw * b1, m)} and every ${m}th residue after it.`,
      ];
      const why = { 0: [`${d} does not divide ${b}, so there is no solution at all`, `the gcd of ${a} and ${n} is computed wrongly, so nothing follows`, 'a gcd above 1 always rules out solutions, whatever is on the right'], 1: ['dividing by the gcd must divide the modulus too', `${b} divided by ${d} is not ${b1}, so the right side is wrong`, 'a congruence may never be divided, only added and multiplied'], 2: [`that product is not 1 modulo ${m}`, `${a1} has no inverse modulo ${m}`, 'the inverse should be taken modulo the original modulus'], 4: [`each solution modulo ${m} gives ${d} solutions modulo ${n}`, `the solution should be reduced modulo the gcd, which is ${d}`, 'there are no solutions, because the gcd is larger than 1'] }[bad];
      return Fl(r, `Solving $${a}x \\equiv ${b} \\pmod{${n}}$.`, lines, bad, why ?? ['the gcd does not divide the right-hand side', 'the modulus was not divided', 'the count of solutions is wrong'], [bad < 0 ? 'Every line holds' : `Line ${bad + 1} fails: ${why[0]}`, `Rule: with $d = \\gcd(a, n)$, there are solutions exactly when $d$ divides $b$; divide $a$, $b$ and $n$ by $d$, solve, and lift to $d$ solutions`], { data: { a, b, n, bad } });
    }],
  ]),
  skill('square-and-multiply', 'The cost of square-and-multiply', 3.1, [
    [1250, 50, (r) => {
      const k = int(r, 20, 4000), b = bits(k), w = [...b].filter((x) => x === '1').length;
      return nums(`Square-and-multiply computes $a^{${k}} \\bmod n$ by scanning the bits of ${k} from the top, starting with the accumulator equal to $a$ for the leading 1. Every later bit costs a squaring, and a 1 bit costs a multiplication as well. How many of each?`, [['Squarings', b.length - 1], ['Multiplications', w - 1]], [`$${k} = ${b}_2$: ${b.length} bits, ${w} of them 1`, `One squaring for each bit after the first: ${b.length - 1}`, `One multiplication for each 1 after the first: ${w - 1}`, `About $\\log_2 k$ squarings, against $k - 1 = ${k - 1}$ multiplications the slow way`]);
    }],
    [1500, 70, (r) => {
      const k = int(r, 300, 4000), b = bits(k), j = int(r, 3, b.length - 2), e = parseInt(b.slice(0, j), 2);
      return num(`Square-and-multiply starts with $r = 1$ and, for each bit of the exponent from the top, squares $r$ and then multiplies by $a$ if the bit is 1. The exponent is ${k}. After ${j} bits have been processed, $r = a^e \\bmod n$. What is $e$?`, e, [`$${k} = ${b}_2$. The first ${j} bits are ${b.slice(0, j)}`, `Squaring doubles the exponent held so far and a multiplication adds 1, which is exactly how a binary number is read from the left`, `So $e = ${b.slice(0, j)}_2 = ${e}$`, `The accumulator always holds $a$ to the power of the bits seen so far`]);
    }],
    [1700, 100, (r) => {
      const b = int(r, 6, 12), w = int(r, 2, b - 1), s = int(r, 1, 9), m = int(r, 1, 9), T = b * s + w * m;
      return nums(`A device runs square-and-multiply from $r = 1$: every exponent bit costs a squaring (${s} µs), and a 1 bit costs a multiplication too (${m} µs). The secret exponent has exactly ${b} bits, the top one being 1. One run takes ${T} µs. How many 1 bits has the exponent, and how many exponents fit that?`, [['1 bits', w], ['Exponents that fit', choose(b - 1, w - 1)]], [`Squarings: $${b} \\times ${s} = ${b * s}$ µs. That leaves $${T} - ${b * s} = ${w * m}$ µs, which is ${w} multiplications`, `The top bit is 1, so the other ${w - 1} ones sit among ${b - 1} places: $\\binom{${b - 1}}{${w - 1}} = ${choose(b - 1, w - 1)}$`, `Total time leaks the number of 1 bits. Timing each step separately would leak every bit, which is why real code does a square and a multiply on every bit`]);
    }],
  ]),
  skill('balanced-residues', 'Negative representatives', 3, [
    [1200, 40, (r) => {
      const c = int(r, 1, 3), k = c === 1 ? int(r, 50, 999) : int(r, 2, 5), n = int(r, Math.max(12, c ** k + 2), 400), v = mod((-c) ** k, n); if (c ** k >= n) return null;
      return num(`Find $${n - c}^{${k}} \\bmod ${n}$, as a number from 0 to ${n - 1}.`, v, [`$${n - c} \\equiv -${c} \\pmod{${n}}$`, `$(-${c})^{${k}} = ${k % 2 ? '-' : ''}${c ** k}$${k % 2 ? `, and $-${c ** k} + ${n} = ${v}$` : ''}`, `A residue just below the modulus is a small negative number, and small numbers have small powers`]);
    }],
    [1450, 60, (r) => {
      const digs = range(int(r, 6, 9), (i) => int(r, i ? 0 : 1, 9)), N = Number(digs.join('')), rev = [...digs].reverse(), alt = rev.reduce((t, d, i) => t + (i % 2 ? -d : d), 0);
      return num(`Find $${N} \\bmod 11$ without long division.`, mod(alt, 11), [`$10 \\equiv -1 \\pmod{11}$, so $10^i \\equiv (-1)^i$ and a decimal number is congruent to the alternating sum of its digits, starting with a plus at the units`, `$${rev.map((d, i) => `${i ? (i % 2 ? '- ' : '+ ') : ''}${d}`).join(' ')} = ${alt}$`, `$${alt} \\equiv ${mod(alt, 11)} \\pmod{11}$`]);
    }],
  ]),
  skill('affine', null, 3, [
    [1750, 110, (r) => {
      const [x1, x2] = sample(r, range(26), 2), y1 = int(r, 0, 25), y2 = int(r, 0, 25), dx = mod(x2 - x1, 26), dy = mod(y2 - y1, 26), as = range(26).filter((a) => gcd(a, 26) === 1 && mod(a * dx, 26) === dy), n = as.length; if (y1 === y2 || n === 0 && r() < 0.85) return null;
      const g = gcd(dx, 26), all = range(26).filter((a) => mod(a * dx, 26) === dy);
      return nums(`An affine cipher is $y = ax + b \\bmod 26$ with $\\gcd(a, 26) = 1$ and A = 0. From letter counts you guess that ${LET[x1]} (${x1}) encrypts to ${LET[y1]} (${y1}) and ${LET[x2]} (${x2}) to ${LET[y2]} (${y2}). How many valid keys $(a, b)$ fit both guesses, and what is the smallest $a$ among them (0 if there is none)?`, [['Keys', n], ['Smallest $a$', n ? as[0] : 0]], [`Subtract to remove $b$: $${dx}a \\equiv ${dy} \\pmod{26}$`, `$\\gcd(${dx}, 26) = ${g}$${dy % g ? `, which does not divide ${dy}: no $a$ at all` : `, so ${g > 1 ? `${g} values of $a$ solve it` : 'one value of $a$ solves it'}: ${all.slice(0, 5).join(', ')}${all.length > 5 ? ', ...' : ''}`}`, `A key also needs $\\gcd(a, 26) = 1$: ${n ? `that keeps ${n > 4 ? `the ${n} odd ones other than 13` : as.join(', ')}` : 'none survive'}`, `Each $a$ fixes $b = y - ax$, so ${n} key${n === 1 ? '' : 's'}. A count of 0 tells Eve her guess was wrong before she decrypts anything`]);
    }],
  ]),
  skill('congruence-proofs', 'Why congruences multiply and cancel', 3, [
    [1500, 90, (r) => {
      const n = int(r, 5, 19), a2 = int(r, 1, n - 1), b2 = int(r, 1, n - 1), k = int(r, 1, 6), l = int(r, 1, 6), a = a2 + k * n, b = b2 + l * n;
      return Or(`$${a} \\times ${b} \\equiv ${a2} \\times ${b2} \\pmod{${n}}$, without multiplying out.`, [
        `$${a} - ${a2} = ${k} \\times ${n}$ and $${b} - ${b2} = ${l} \\times ${n}$: each pair differs by a multiple of ${n}.`,
        `Subtract and add a middle term: $${a} \\cdot ${b} - ${a2} \\cdot ${b2} = (${a} \\cdot ${b} - ${a2} \\cdot ${b}) + (${a2} \\cdot ${b} - ${a2} \\cdot ${b2})$.`,
        `Factor each bracket: this equals $(${a} - ${a2}) \\cdot ${b} + ${a2} \\cdot (${b} - ${b2})$.`,
        `Put in the two multiples of ${n}: it equals $${n} \\cdot (${k} \\cdot ${b} + ${a2} \\cdot ${l}) = ${n} \\times ${k * b + a2 * l}$.`,
        `A difference that is a multiple of ${n} is what congruence modulo ${n} means, so the two products are congruent.`,
      ], [`Start from what is given: both differences are multiples of ${n}`, `The middle term $${a2} \\cdot ${b}$ lets each bracket change one factor at a time`, `Each bracket then contains a multiple of ${n}`, `This is why one may reduce before multiplying: the remainder of a product depends only on the remainders of its factors`], { needs: [[], [], [1], [0, 2], [3]] });
    }],
    [1650, 90, (r) => {
      const n = int(r, 8, 60), c = int(r, 2, n - 1), g = gcd(c, n), kind = g > 1 ? 0 : pick(r, [-1, -1, 1, 2, 3]), a = int(r, 1, n - 1), t = int(r, 1, 3), b = g > 1 ? mod(a + n / g, n) : a + n * t, ci = g > 1 ? 0 : inv(c, n), cw = kind === 1 ? mod(ci + pick(r, [1, 2, n - 1]), n) : ci; if (g > 1 && r() < 0.75 || c === 1 || kind === 1 && mod(c * cw, n) === 1 || kind === 2 && mod(a - c * b, n) === 0 || kind === 3 && t % c === 0) return null;
      const lines = [
        `$${c} \\times ${a} = ${c * a}$ and $${c} \\times ${b} = ${c * b}$ differ by $${Math.abs(c * a - c * b)} = ${Math.abs(c * a - c * b) / n} \\times ${n}$, so $${c} \\cdot ${a} \\equiv ${c} \\cdot ${b} \\pmod{${n}}$.`,
        g > 1 ? `${c} is not $0$ modulo ${n}, so it has an inverse $${c}^{-1}$ modulo ${n}.` : `$\\gcd(${c}, ${n}) = 1$, so ${c} has an inverse: $${c} \\times ${cw} = ${c * cw} \\equiv 1 \\pmod{${n}}$.`,
        kind === 2 ? `Multiply the left side by that inverse: $${c}^{-1} \\cdot ${c} \\cdot ${a} \\equiv ${c} \\cdot ${b} \\pmod{${n}}$.` : `Multiply both sides by that inverse: $${c}^{-1} \\cdot ${c} \\cdot ${a} \\equiv ${c}^{-1} \\cdot ${c} \\cdot ${b} \\pmod{${n}}$.`,
        `Since $${c}^{-1} \\cdot ${c} \\equiv 1$, this is $${a} \\equiv ${b} \\pmod{${kind === 3 ? c * n : n}}$.`,
      ];
      const bad = { [-1]: -1, 0: 1, 1: 1, 2: 2, 3: 3 }[kind], why = g > 1 ? [`only residues coprime to ${n} have inverses, and $\\gcd(${c}, ${n}) = ${g}$`, 'both sides of a congruence may not be multiplied by the same number', 'the two products in line 1 are not congruent'] : {
        1: [`that product is not 1 modulo ${n}`, `${c} shares a factor with ${n}`, 'an inverse exists only for a prime modulus'],
        2: ['only the left side was multiplied, so the two sides no longer agree', `${c} has no inverse modulo ${n}`, 'the inverse in line 2 is computed wrongly'],
        3: [`everything here is modulo ${n}, so nothing about modulo ${c * n} follows`, `the inverse of ${c} is not ${cw}`, `the two products in line 1 are not congruent`],
      }[kind];
      return Fl(r, `From $${c} \\cdot ${a} \\equiv ${c} \\cdot ${b} \\pmod{${n}}$ it follows that $${a} \\equiv ${b} \\pmod{${n}}$.`, lines, bad, bad < 0 ? ['the two products are not congruent', `${c} has no inverse modulo ${n}`, 'multiplying both sides is not allowed'] : why, [bad < 0 ? `Every line holds: ${c} is a unit modulo ${n}, so it cancels` : `Line ${bad + 1} fails: ${why[0]}`, g > 1 ? `Indeed $${a} \\not\\equiv ${b} \\pmod{${n}}$: they differ by $${n / g}$. Only $a \\equiv b \\pmod{${n / g}}$ follows` : `Cancellation is multiplication by an inverse, and an inverse exists exactly when $\\gcd(c, n) = 1$`], { data: { c, a, b, n, cw } });
    }],
  ]),
];
