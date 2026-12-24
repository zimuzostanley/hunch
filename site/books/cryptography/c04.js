// Chapter 4, the deeper pass: Euclid and Bézout, Euclid's lemma, why RSA decrypts, the Fermat test, primitive roots.
import { Fl, Or, S, euclid, factor, gcd, int, inv, isPrime, lcm, mod, num, nums, ord, phi, pick, primes, pw, range, sample, shuffle, skill, tick } from './lib.js';

const P1 = primes(5, 47), P2 = primes(11, 199), P3 = primes(11, 1999), SMALL = primes(3, 127);
// Composite n that pass the Fermat test to base a, and pairs that fail it.
const PSEUDO = []; for (let n = 9; n < 1000; n += 2) { if (isPrime(n)) continue; for (let a = 2; a < Math.min(n - 1, 60); a++) if (gcd(a, n) === 1 && pw(a, n - 1, n) === 1) PSEUDO.push([n, a]); }
const CARMICHAEL = [[3, 11, 17], [5, 13, 17], [7, 13, 19], [5, 17, 29], [7, 13, 31], [7, 23, 41], [7, 19, 67]];
const korselt = (ps) => { const n = ps.reduce((a, b) => a * b, 1); return ps.every((p) => (n - 1) % (p - 1) === 0); };
const egcdRows = (a, b) => { const rows = [[a, 1, 0], [b, 0, 1]]; while (rows.at(-1)[0] !== 0) { const [r0, s0, t0] = rows.at(-2), [r1, s1, t1] = rows.at(-1), q = Math.floor(r0 / r1); rows.push([r0 - q * r1, s0 - q * s1, t0 - q * t1]); } return rows; };
const EGCD = ['def egcd(a, b):', '    old_r, r = a, b', '    old_s, s = 1, 0', '    old_t, t = 0, 1', '    while r != 0:', '        q = old_r // r', '        old_r, r = r, old_r - q * r', '        old_s, s = s, old_s - q * s', '        old_t, t = t, old_t - q * t', '    return old_r, old_s, old_t'].join('\n');
const sgn = (x) => (x < 0 ? `(${x})` : `${x}`);

export default [
  skill('euclid-algorithm', 'Euclid, Bézout and remainders', 4, [
    [1050, 35, (r) => {
      const b = int(r, 3, 40), a = -int(r, b + 1, 600), q = Math.floor(a / b), rem = a - b * q; if (rem === 0) return null;
      return nums(`Division with remainder writes $${a} = ${b}q + r$ with $0 \\le r < ${b}$. Find $q$ and $r$.`, [['q', q], ['r', rem]], [`The remainder is never negative, so step down to the multiple of ${b} at or below $${a}$: $${b} \\times (${q}) = ${b * q}$`, `$r = ${a} - (${b * q}) = ${rem}$`, `Rounding the quotient towards zero would give $q = ${q + 1}$ and $r = ${rem - b}$, which is what the % operator does in C and Java`]);
    }],
    [1250, 90, (r) => {
      const g = pick(r, [1, 1, 2, 3, 4, 5, 6, 7]), a1 = int(r, 5, 60), b1 = int(r, 5, 60), a = g * a1, b = g * b1; if (gcd(a1, b1) !== 1 || a1 === b1 || a1 % b1 === 0 || b1 % a1 === 0 || b1 === 1) return null;
      const x = inv(a1, b1), y = (g - a * x) / b;
      return nums(`There are integers $x, y$ with $${a}x + ${b}y = \\gcd(${a}, ${b})$. Find the gcd, and the one such $x$ with $0 \\le x < ${b1}$.`, [['gcd', g], ['x', x]], [`Euclid: ${euclid(Math.max(a, b), Math.min(a, b))}`, `The last non-zero remainder is ${g}. Working back up the chain, or inverting $${a1}$ modulo $${b1}$, gives $x = ${x}$`, `Check: $${a} \\times ${x} + ${b} \\times (${y}) = ${a * x} ${y < 0 ? '-' : '+'} ${Math.abs(b * y)} = ${g}$`, `$x$ is fixed only modulo $${b}/${g} = ${b1}$: adding ${b1} to $x$ and taking ${a1} from $y$ changes nothing`]);
    }],
    [1400, 60, (r) => {
      const g = pick(r, [2, 3, 4, 5, 6, 7, 9, 10, 12, 15]), a = g * int(r, 3, 40), b = g * int(r, 3, 40), G = gcd(a, b), cs = range(4, () => (r() < 0.5 ? G * int(r, 1, 30) : int(r, 1, 300))), st = cs.map((c) => S(`$${a}x + ${b}y = ${c}$`, c % G === 0, c % G === 0 ? `${c} is $${c / G} \\times ${G}$: scale a Bézout pair by ${c / G}.` : `Every value of $${a}x + ${b}y$ is a multiple of ${G}, and ${c} is not.`, c)); if (a === b || new Set(cs).size < 4 || st.every((x) => x.ok) || st.every((x) => !x.ok)) return null;
      return tick(r, `Which of these equations have a solution in integers $x$ and $y$?`, st, { keep: true, head: 'Equation', words: ['has one', 'has none'], lead: [`$\\gcd(${a}, ${b}) = ${G}$, and the values of $ax + by$ are exactly the multiples of the gcd`] });
    }],
    [1550, 110, (r) => {
      const a = int(r, 40, 400), b = int(r, 15, a - 1), rows = egcdRows(a, b), j = pick(r, [2, 3]); if (rows.length < j + 3 || a % b === 0) return null;
      const [R, s, t] = rows[j];
      return nums(`The loop below is run as egcd(${a}, ${b}). What are old_r, old_s and old_t after the loop body has run ${j} times?`, [['old_r', R], ['old_s', s], ['old_t', t]], [...range(j, (i) => `Pass ${i + 1}: $q = ${Math.floor(rows[i][0] / rows[i + 1][0])}$, and the new triple is $(${rows[i + 2].join(', ')})$, which becomes old on the next pass`).slice(0, 3), `After ${j} passes old holds $(${R}, ${s}, ${t})$`, `Every row keeps $a \\cdot s + b \\cdot t = r$: here $${a} \\times ${sgn(s)} + ${b} \\times ${sgn(t)} = ${R}$. When $r$ reaches 0, the old row is a Bézout pair for the gcd`], { show: { code: EGCD } });
    }],
  ]),
  skill('euclid-lemma', 'Euclid\'s lemma and why it needs a prime', 4, [
    [1550, 90, (r) => {
      const p = pick(r, P1), a = int(r, 2, 200); if (a % p === 0) return null;
      const y = inv(a, p), x = (1 - a * y) / p;
      return Or(`If ${p} divides $${a}b$ for an integer $b$, then ${p} divides $b$.`, [
        `${p} is prime and does not divide ${a}, so their only common divisor is 1.`,
        `Bézout's identity then gives integers with $${p}x + ${a}y = 1$; for instance $${p} \\times (${x}) + ${a} \\times ${y} = 1$.`,
        `Multiply that equation by $b$: $${p} \\cdot (${x}b) + (${a}b) \\cdot ${y} = b$.`,
        `${p} divides the first term on the left outright, and the second because ${p} divides $${a}b$.`,
        `A number that divides both terms divides their sum, so ${p} divides $b$.`,
      ], [`Primality is used once, at the start: a prime that does not divide ${a} is coprime to it`, `Coprime means 1 is a combination, and multiplying by $b$ makes $b$ a combination`, `Both terms of that combination are multiples of ${p}`, `This lemma is what makes prime factorisation unique`]);
    }],
    [1700, 90, (r) => {
      const kind = pick(r, ['prime', 'prime', 'composite', 'composite', 'slip', 'bezout', 'multa']);
      if (kind === 'composite') {
        const m = pick(r, range(60, (i) => i + 6).filter((x) => !isPrime(x))), a = int(r, 2, 3 * m), g = gcd(a, m), b = (m / g) * pick(r, [1, 1, 2, 3].filter((u) => gcd(u, g) === 1)); if (g === 1 || g === m || b % m === 0) return null;
        const why = [`not dividing ${a} is weaker than being coprime to it: $\\gcd(${m}, ${a}) = ${g}$, and ${m} is not prime`, `$${a} \\times ${b} = ${a * b}$ is not a multiple of ${m}, so the starting point is wrong`, `Bézout's identity holds only for a prime modulus, and ${m} is composite`];
        return Fl(r, `${m} divides $${a} \\times ${b}$ and does not divide ${a}, so ${m} divides ${b}.`, [`$${a} \\times ${b} = ${a * b} = ${m} \\times ${a * b / m}$, so ${m} divides the product.`, `${m} does not divide ${a}, so $\\gcd(${m}, ${a}) = 1$.`, `Bézout's identity gives integers with $${m}x + ${a}y = 1$.`, `Multiply by ${b}: $${m} \\cdot (${b}x) + (${a} \\cdot ${b})y = ${b}$, and ${m} divides both terms on the left.`, `So ${m} divides ${b}.`], 1, why, [`Line 2 fails: ${why[0]}`, `The conclusion is false too: ${m} does not divide ${b}`, `Euclid's lemma is a statement about primes. For a composite modulus the factors of ${m} can be shared out between ${a} and ${b}`]);
      }
      const p = pick(r, P1), a = int(r, 2, 150), t = int(r, 1, 9), b = p * t + (kind === 'slip' ? int(r, 1, p - 1) : 0), prod = a * b; if (a % p === 0 || kind === 'slip' && prod % p === 0) return null;
      // Bezout coefficients by the extended algorithm; the 'bezout' kind prints a wrong pair, the 'multa' kind multiplies by a instead of b
      let [r0, r1, s0, s1, t0, t1] = [p, a, 1, 0, 0, 1]; while (r1) { const q = Math.floor(r0 / r1); [r0, r1, s0, s1, t0, t1] = [r1, r0 - q * r1, s1, s0 - q * s1, t1, t0 - q * t1]; }
      const [X, Y] = kind === 'bezout' ? pick(r, [[-s0, t0], [s0 + 1, t0], [s0, t0 - 1]]) : [s0, t0], k = kind === 'multa' ? a : b, tex = (v) => (v < 0 ? `(${v})` : `${v}`);
      const bad = { slip: 0, bezout: 2, multa: 3 }[kind] ?? -1, why = {
        slip: [`${prod} is not a multiple of ${p}`, `${p} is not prime after all`, `${p} divides ${a} after all`],
        bezout: [`$${p} \\times ${tex(X)} + ${a} \\times ${tex(Y)} = ${p * X + a * Y}$, not 1`, `${p} and ${a} are not coprime`, `${prod} is not a multiple of ${p}`],
        multa: [`${p} does not divide $${a} \\cdot ${a}$`, `the pair in line 3 does not give 1`, `${prod} is not a multiple of ${p}`],
      }[kind];
      return Fl(r, `${p} divides $${a} \\times ${b}$ and does not divide ${a}, so ${p} divides ${b}.`, [`$${a} \\times ${b} = ${prod} = ${p} \\times ${kind === 'slip' ? Math.round(prod / p) : prod / p}$, so ${p} divides the product.`, `${p} is prime and does not divide ${a}, so $\\gcd(${p}, ${a}) = 1$.`, `Bézout's identity gives $${p}x + ${a}y = 1$ with $x = ${X}$ and $y = ${Y}$.`, `Multiply by ${k}: $${p} \\cdot (${k}x) + (${a} \\cdot ${k})y = ${k}$, and ${p} divides both terms on the left.`, `So ${p} divides ${b}.`], bad, why ?? ['the product is not a multiple', 'coprimality does not follow', 'Bézout\'s identity needs a prime'], [bad < 0 ? `Every line holds: ${p} is prime, so not dividing ${a} does mean coprime to it` : `Line ${bad + 1} fails: ${why[0]}${kind === 'slip' ? `. $${p} \\times ${Math.round(prod / p)} = ${p * Math.round(prod / p)}$` : ''}`, `This is Euclid's lemma, proved through Bézout's identity`]);
    }],
  ]),
  skill('euler-in-rsa', 'Why RSA decryption gives the message back', 19, [
    [1600, 100, (r) => {
      const [p, q] = sample(r, P1.filter((x) => x < 32), 2), n = p * q, f = (p - 1) * (q - 1), e = pick(r, [3, 5, 7, 11, 13, 17]), m = int(r, 2, n - 2); if (gcd(e, f) !== 1 || gcd(m, n) !== 1) return null;
      const d = inv(e, f), k = (e * d - 1) / f;
      return Or(`With $n = ${n}$, $e = ${e}$ and $d = ${d}$: $${m}^{ed} \\equiv ${m} \\pmod{${n}}$.`, [
        `$n = ${p} \\times ${q}$ with different primes, so $\\varphi(n) = ${p - 1} \\times ${q - 1} = ${f}$.`,
        `$d$ inverts $e$ modulo that number: $${e} \\times ${d} = ${e * d} = 1 + ${k} \\times ${f}$.`,
        `So $${m}^{ed} = ${m}^{1 + ${k} \\cdot ${f}} = ${m} \\cdot (${m}^{${f}})^{${k}}$.`,
        `The bracket is 1 modulo ${n}: $\\gcd(${m}, ${n}) = 1$, so Euler's theorem gives $${m}^{${f}} \\equiv 1$.`,
        `Hence $${m}^{ed} \\equiv ${m} \\cdot 1^{${k}} = ${m} \\pmod{${n}}$.`,
      ], [`The exponent $ed$ is one more than a multiple of $\\varphi(n)$, which first needs $\\varphi(n)$`, `That splits the power into $m$ times a power of $m^{\\varphi(n)}$`, `Euler's theorem kills that factor, provided $m$ is coprime to $n$`, `When $m$ shares a prime with $n$ the result still holds, but the proof must go through each prime separately and the Chinese Remainder Theorem`]);
    }],
    [1850, 110, (r) => {
      const kind = pick(r, ['good', 'shared', 'square', 'slip']), [p, q0] = sample(r, P1.filter((x) => x < 32), 2), q = kind === 'square' ? p : q0, n = p * q, f = (p - 1) * (q - 1), e = pick(r, [3, 5, 7, 11, 13, 17]); if (gcd(e, f) !== 1 || gcd(e, p * (p - 1)) !== 1) return null;
      const d0 = inv(e, f), d = kind === 'slip' ? d0 + pick(r, [1, 2, -1]) : d0, k = Math.floor((e * d - 1) / f), m = kind === 'shared' ? p * int(r, 1, q - 1) : int(r, 2, n - 2); if (kind !== 'shared' && gcd(m, n) !== 1 || d < 2 || k < 1) return null;
      const lines = [
        `$n = ${p} \\times ${q}$, so $\\varphi(n) = ${p - 1} \\times ${q - 1} = ${f}$.`,
        `$${e} \\times ${d} = ${e * d} = 1 + ${k} \\times ${f}$.`,
        `So $${m}^{ed} = ${m} \\cdot (${m}^{${f}})^{${k}}$.`,
        `$\\gcd(${m}, ${n}) = 1$, so Euler's theorem gives $${m}^{${f}} \\equiv 1 \\pmod{${n}}$.`,
        `Hence $${m}^{ed} \\equiv ${m} \\pmod{${n}}$.`,
      ];
      const bad = { good: -1, shared: 3, square: 0, slip: 1 }[kind], why = { shared: [`${p} divides both ${m} and ${n}, so Euler's theorem does not apply`, `${n} is not prime, and Euler's theorem holds only for a prime modulus`, `the exponent in Euler's theorem should be $\\varphi(n) - 1 = ${f - 1}$, not ${f}`], square: [`the two primes are equal, and $\\varphi(p^2) = p(p - 1) = ${p * (p - 1)}$`, `the totient of a product of primes is the product itself, $${n}$`, `${p} is not prime, so $${p - 1}$ is not its totient`], slip: [`$${e} \\times ${d} = ${e * d}$ is not one more than a multiple of ${f}`, `$d = ${d}$ must be smaller than $e = ${e}$ for this to make sense`, `the totient of ${n} is $${n - 1}$, so this is the wrong modulus`] }[kind];
      return Fl(r, `With $n = ${n}$, $e = ${e}$, $d = ${d}$: $${m}^{ed} \\equiv ${m} \\pmod{${n}}$.`, lines, bad, why ?? ['the totient is wrong', `$ed$ is not 1 modulo the totient`, `${m} is not coprime to ${n}`], [bad < 0 ? 'Every line holds' : `Line ${bad + 1} fails: ${why[0]}`, kind === 'shared' ? `The claim is still true. Modulo ${p} both sides are 0, modulo ${q} Fermat applies, and the Chinese Remainder Theorem joins the two. RSA is correct for every $m$, but not by this argument` : kind === 'square' ? `A key generator that picks $p = q$ uses the wrong totient, and $n$ is a perfect square that anyone can factor` : `The argument needs three things: the right $\\varphi(n)$, $ed \\equiv 1 \\pmod{\\varphi(n)}$, and $\\gcd(m, n) = 1$`], { data: { p, q, e, d, m, kind } });
    }],
  ]),
  skill('fermat-test', 'What the Fermat test proves', 40, [
    [1550, 70, (r) => {
      const kind = pick(r, ['converse', 'reversed', 'reversed', 'valid', 'valid', 'valid', 'factor', 'factor']), one = kind === 'converse' || kind === 'reversed';
      let n, a; if (one) { if (r() < 0.75) [n, a] = pick(r, PSEUDO); else { n = pick(r, P3); a = int(r, 2, 40); } } else { n = 2 * int(r, 10, 600) + 1; a = int(r, 2, 40); if (isPrime(n) || gcd(a, n) !== 1 || pw(a, n - 1, n) === 1) return null; }
      const v = pw(a, n - 1, n); if (kind === 'factor' && gcd(v, n) !== 1 || gcd(a, n) !== 1) return null;
      const F =`Fermat's little theorem: if $n$ is prime and does not divide $a$, then $a^{n-1} \\equiv 1 \\pmod{n}$.`;
      const lines = [`Given: $${a}^{${n - 1}} \\bmod ${n} = ${v}$.`, kind === 'reversed' ? `Fermat's little theorem: if $a^{n-1} \\equiv 1 \\pmod{n}$, then $n$ is prime.` : F, one ? `${n} satisfies that congruence for $a = ${a}$, so ${n} is prime.` : kind === 'valid' ? `If ${n} were prime the power would be 1. It is ${v}, so ${n} is composite.` : `If ${n} were prime the power would be 1. It is ${v}, so ${n} is composite, and ${v} shares a factor with ${n}.`];
      const bad = { converse: 2, reversed: 1, valid: -1, factor: 2 }[kind], why = { converse: ['that uses the converse of the theorem, which is false: composites can pass', 'the theorem applies only when $a$ is a primitive root modulo $n$', `for a prime the given value should have been $${n - 1}$, not 1`], reversed: ['the theorem runs the other way: prime implies the congruence', 'the theorem also needs $n$ to be odd and larger than $a$', 'the exponent in the theorem should be $n$ and not $n - 1$'], factor: ['failing the test proves compositeness without revealing any factor', 'the contrapositive of the theorem is not valid', `a power other than 1 proves that ${n} is prime`] }[kind];
      return Fl(r, one ? `${n} is prime.` : kind === 'valid' ? `${n} is composite.` : `${n} is composite, with a factor in common with ${v}.`, lines, bad, why ?? ['the theorem is misquoted', 'this uses the converse', 'the contrapositive is not valid'], [bad < 0 ? 'Every line holds: this is the contrapositive, and it is a proof of compositeness' : `Line ${bad + 1} fails: ${why[0]}`, one ? (isPrime(n) ? `${n} happens to be prime, but this argument does not show it` : `In fact $${n} = ${factor(n).map(([x, e2]) => (e2 > 1 ? `${x}^{${e2}}` : x)).join(' \\times ')}$, a pseudoprime to base ${a}`) : `Not 1 means certainly composite. Equal to 1 means only "not caught by this base"`], { data: { n, a, v, kind } });
    }],
    [1750, 110, (r) => {
      const st = range(4, () => { const ps = r() < 0.4 ? pick(r, CARMICHAEL) : sample(r, primes(3, 43), 3).sort((x, y) => x - y), n = ps[0] * ps[1] * ps[2], ok = korselt(ps), badp = ps.find((p) => (n - 1) % (p - 1)); return S(`$${n} = ${ps.join(' \\times ')}$`, ok, ok ? `$${n - 1}$ is a multiple of ${ps.map((p) => p - 1).join(', ')}, so $a^{${n - 1}} \\equiv 1$ modulo each prime, and so modulo ${n}.` : `$${n - 1}$ is not a multiple of ${badp - 1}, so a primitive root modulo ${badp} fails the test.`, ps); });
      if (new Set(st.map((x) => x.s)).size < 4) return null;
      return tick(r, 'Which of these composite numbers pass the Fermat test $a^{n-1} \\equiv 1 \\pmod{n}$ for every base $a$ coprime to $n$?', st, { keep: true, head: '$n$', words: ['passes for every base', 'is caught by some base'], lead: ['Work modulo each prime $p$ of $n$: $a^{n-1} \\equiv 1 \\pmod{p}$ for all $a$ exactly when $p - 1$ divides $n - 1$, because some $a$ has order $p - 1$'] });
    }],
  ]),
  skill('primitive-roots', 'Primitive roots and orders', 5, [
    [1400, 50, (r) => {
      const p = pick(r, P2), k = int(r, 2, p - 2), g = gcd(k, p - 1); if (g === 1 && r() < 0.6) return null;
      return num(`$g$ is a primitive root modulo ${p}. What is the order of $g^{${k}}$ modulo ${p}?`, (p - 1) / g, [`$g$ has order $${p - 1}$, so $(g^{${k}})^m = 1$ exactly when ${p - 1} divides $${k}m$`, `$\\gcd(${k}, ${p - 1}) = ${g}$, so that first happens at $m = ${p - 1}/${g} = ${(p - 1) / g}$`, `$g^k$ has order $(p-1)/\\gcd(k, p-1)$: it is another primitive root only when $k$ is coprime to $p - 1$`]);
    }],
    [1500, 60, (r) => {
      const p = pick(r, P3), ds = range(p - 1, (i) => i + 1).filter((d) => (p - 1) % d === 0 && d > 2), d = r() < 0.75 ? pick(r, ds) : int(r, 3, 40), ok = (p - 1) % d === 0;
      return num(`How many of the residues 1 to ${p - 1} have order exactly ${d} modulo the prime ${p}?`, ok ? phi(d) : 0, [ok ? `${d} divides $${p - 1}$, so elements of that order exist` : `Orders divide $${p - 1}$, and ${d} does not: there are none`, ...(ok ? [`With a primitive root $g$, the elements of order ${d} are the $g^k$ with $\\gcd(k, ${p - 1}) = ${(p - 1) / d}$: one for each number below ${d} coprime to it`, `$\\varphi(${d}) = ${phi(d)}$`] : []), `The group is cyclic, so it has exactly $\\varphi(d)$ elements of each order $d$ dividing $p - 1$, and $\\varphi(p - 1)$ primitive roots`]);
    }],
    [1800, 140, (r) => {
      const p = pick(r, [11, 13, 17, 19, 23, 29]), gs = range(p - 3, (i) => i + 2).filter((x) => ord(x, p) === p - 1), g = pick(r, gs.slice(0, 3)), k = int(r, 2, p - 2), c = int(r, 2, p - 1), pows = range(p - 1, (i) => pw(g, i, p)), lg = pows.indexOf(c), d = gcd(k, p - 1), ok = lg % d === 0; if (d === 1 && r() < 0.8) return null;
      const per = { 11: 5, 13: 6, 17: 8, 19: 9, 23: 8, 29: 10 }[p], code = []; for (let i = 0; i < p - 1; i += per) { code.push('i     ' + range(Math.min(per, p - 1 - i), (j) => String(i + j).padStart(3)).join(' ')); code.push(`${g}^i   `.slice(0, 6) + range(Math.min(per, p - 1 - i), (j) => String(pows[i + j]).padStart(3)).join(' ')); }
      return nums(`The table lists the powers of the primitive root ${g} modulo ${p}. Use it to find the $t$ with $${g}^t \\equiv ${c}$, $0 \\le t < ${p - 1}$, and the number of solutions $x$ of $x^{${k}} \\equiv ${c} \\pmod{${p}}$.`, [['t', lg], ['Solutions', ok ? d : 0]], [`From the table, $${g}^{${lg}} \\equiv ${c}$`, `Write $x = ${g}^s$. Then $x^{${k}} = ${g}^{${k}s}$, so the equation is $${k}s \\equiv ${lg} \\pmod{${p - 1}}$`, `$\\gcd(${k}, ${p - 1}) = ${d}$ ${ok ? `divides ${lg}: ${d} value${d > 1 ? 's' : ''} of $s$, so ${d} solution${d > 1 ? 's' : ''}` : `does not divide ${lg}: no solution`}`, `A primitive root turns multiplication modulo $p$ into addition modulo $p - 1$, and a power equation into a linear congruence`], { show: { code: code.join('\n') } });
    }],
  ]),
  skill('totient', null, 4, [
    [1650, 110, (r) => {
      const [p, q] = sample(r, SMALL, 2).sort((x, y) => x - y), n = p * q, s = p + q, kind = pick(r, ['phi', 'sum', 'diff', 'sigma', 'squares']);
      const leak = { phi: `$\\varphi(n) = ${(p - 1) * (q - 1)}$`, sum: `$p + q = ${s}$`, diff: `$q - p = ${q - p}$`, sigma: `$(p + 1)(q + 1) = ${(p + 1) * (q + 1)}$`, squares: `$p^2 + q^2 = ${p * p + q * q}$` }[kind];
      const first = { phi: `$\\varphi(n) = n - (p + q) + 1$, so $p + q = ${n} - ${(p - 1) * (q - 1)} + 1 = ${s}$`, sum: `The sum is given, and the product is $n = ${n}$`, diff: `$(p + q)^2 = (q - p)^2 + 4n = ${(q - p) ** 2} + ${4 * n} = ${s * s}$, so $p + q = ${s}$`, sigma: `$(p + 1)(q + 1) = n + (p + q) + 1$, so $p + q = ${(p + 1) * (q + 1)} - ${n} - 1 = ${s}$`, squares: `$(p + q)^2 = p^2 + q^2 + 2n = ${p * p + q * q} + ${2 * n} = ${s * s}$, so $p + q = ${s}$` }[kind];
      return nums(`An RSA modulus $n = ${n}$ is a product of two primes $p < q$, and ${leak} has leaked. Find the primes.`, [['p', p], ['q', q]], [first, kind === 'diff' ? `$q = (${s} + ${q - p})/2 = ${q}$ and $p = ${p}$` : `$(q - p)^2 = (p + q)^2 - 4n = ${s * s} - ${4 * n} = ${(q - p) ** 2}$, so $q - p = ${q - p}$, giving $q = ${q}$ and $p = ${p}$`, `Sum and product of the primes are the coefficients of $t^2 - ${s}t + ${n} = 0$. Any second relation between $p$ and $q$ factors $n$, which is why computing $\\varphi(n)$ is as hard as factoring`]);
    }],
  ]),
  skill('chinese-remainders', null, 40, [
    [1550, 80, (r) => {
      const g = pick(r, [2, 3, 4, 5, 6]), m = g * int(r, 2, 9), n = g * int(r, 2, 9), G = gcd(m, n), a = int(r, 0, m - 1), b = r() < 0.8 ? mod(a + G * int(r, 0, 20), n) : int(r, 0, n - 1), ok = (a - b) % G === 0, x0 = range(lcm(m, n)).find((t) => t % m === a && t % n === b); if (m === n) return null;
      return nums(`How many $x$ with $0 \\le x < ${m * n}$ satisfy both $x \\equiv ${a} \\pmod{${m}}$ and $x \\equiv ${b} \\pmod{${n}}$, and which is the smallest? Write $-1$ for the smallest if there is none.`, [['Count', ok ? G : 0], ['Smallest $x$', ok ? x0 : -1]], [`The moduli are not coprime: $\\gcd(${m}, ${n}) = ${G}$. Both congruences fix $x$ modulo ${G}, and they must agree there`, ok ? `$${a} - ${b} = ${a - b}$ is a multiple of ${G}, so they agree. The solution is then unique modulo $\\mathrm{lcm}(${m}, ${n}) = ${lcm(m, n)}$` : `$${a} - ${b} = ${a - b}$ is not a multiple of ${G}: no solution`, ...(ok ? [`The range holds $${m * n}/${lcm(m, n)} = ${G}$ full periods, so ${G} solutions`, `Walk $${a}, ${a + m}, ${a + 2 * m}, \\dots$ in steps of ${m} until the remainder mod ${n} is ${b}: the first is $x = ${x0}$`] : []), `The Chinese Remainder Theorem needs coprime moduli. Without that, a pair of remainders is either impossible or leaves $x$ known only modulo the lcm`]);
    }],
    [1650, 80, (r) => {
      const two = pick(r, [0, 0, 1, 2, 3]), ps = sample(r, primes(3, 61), int(r, 1, 3)).sort((x, y) => x - y), es = ps.map(() => (r() < 0.2 ? 2 : 1)), n = 2 ** two * ps.reduce((t, p, i) => t * p ** es[i], 1), kind = pick(r, ['root', 'idem']); if (n > 200000) return null;
      const f2 = kind === 'root' ? [1, 1, 2, 4][two] : (two ? 2 : 1), ans = f2 * 2 ** ps.length, parts = [...(two ? [`2${two > 1 ? `^{${two}}` : ''}`] : []), ...ps.map((p, i) => (es[i] > 1 ? `${p}^{2}` : `${p}`))];
      return num(`How many $x$ with $0 \\le x < ${n}$ satisfy $${kind === 'root' ? 'x^2 \\equiv 1' : 'x^2 \\equiv x'} \\pmod{${n}}$? Here $${n} = ${parts.join(' \\times ')}$.`, ans, [`By the Chinese Remainder Theorem, $x$ is a tuple of residues, one for each prime power, and the equation must hold in each coordinate separately`, kind === 'root' ? `Modulo an odd prime power, $x^2 \\equiv 1$ has the 2 solutions $\\pm 1$${two ? `. Modulo $2^{${two}}$ it has ${f2}` : ''}` : `Modulo a prime power, $x(x - 1) \\equiv 0$ forces $x \\equiv 0$ or $1$, since $x$ and $x - 1$ share no factor: 2 solutions each`, `Choices multiply: $${[...(two ? [f2] : []), ...ps.map(() => 2)].join(' \\times ')} = ${ans}$`, kind === 'root' ? `A square root of 1 other than $\\pm 1$ exists as soon as $n$ has two odd prime factors, and finding one factors $n$` : `The solutions other than 0 and 1 are the CRT tuples made of 0s and 1s`]);
    }],
  ]),
];
