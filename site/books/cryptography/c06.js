// Chapter 6, the deeper pass: irreducible polynomials, fields against rings, subfields and the Frobenius map.
import { Fl, S, bn, factor, gcd, gmul, hx, int, inv, isPrime, mod, num, nums, phi, pick, pol, primes, range, sample, shuffle, skill, text, tick } from './lib.js';

// Polynomials over F_2 are bit masks. Carry-less product, and irreducibility by trial division.
const cl = (a, b) => { let p = 0; for (; b; b >>= 1, a <<= 1) if (b & 1) p ^= a; return p; };
const deg = (a) => a.toString(2).length - 1;
const pmod = (a, m) => { while (a && deg(a) >= deg(m)) a ^= m << (deg(a) - deg(m)); return a; };
const irr2 = (f) => { for (let g = 2; deg(g) * 2 <= deg(f); g++) if (pmod(f, g) === 0) return false; return true; };
const IRR = range(62, (i) => i + 2).filter((g) => deg(g) >= 2 && deg(g) <= 4 && irr2(g));
const NOROOT = range(60, (i) => i + 4).filter((f) => (f & 1) && bn(f, 1).replace(/0/g, '').length % 2 === 1);
// Polynomials over F_p as coefficient lists, lowest power first.
const evalP = (f, x, p) => f.reduceRight((t, c) => (t * x + c) % p, 0);
const mulP = (f, g, p) => { const h = Array(f.length + g.length - 1).fill(0); f.forEach((a, i) => g.forEach((b, j) => { h[i + j] = (h[i + j] + a * b) % p; })); return h; };
const texP = (f) => { const t = []; for (let i = f.length - 1; i >= 0; i--) if (f[i]) t.push(`${f[i] === 1 && i ? '' : f[i]}${i === 0 ? '' : i === 1 ? 'x' : `x^{${i}}`}`); return t.join(' + '); };
const PRIM = { 4: 0x13, 6: 0x43, 8: 0x11d, 9: 0x211, 10: 0x409, 12: 0x1053 };
const divisors = (n) => range(n, (i) => i + 1).filter((d) => n % d === 0);
const QS = []; for (const p of primes(2, 173)) for (let q = p * p; q < 30000; q *= p) QS.push(q); for (const p of primes(31, 30000)) QS.push(p);
const IRRW = range(252, (i) => i + 4).filter((g) => deg(g) >= 4 && irr2(g)), POLY = (lo, hi) => range(2 ** (hi + 1) - 2 ** lo, (i) => i + 2 ** lo);

export default [
  skill('irreducibles', 'Irreducible polynomials', 6, [
    [1350, 80, (r) => {
      const fs = sample(r, NOROOT.concat(range(28, (i) => i + 4).filter((f) => !NOROOT.includes(f))), 4), st = fs.map((f) => { const ok = irr2(f), g = range(30, (i) => i + 2).find((x) => deg(x) < deg(f) && pmod(f, x) === 0); return S(`$${pol(f)}$`, ok, ok ? `No root, and ${deg(f) < 4 ? 'a quadratic or cubic with no root cannot factor' : 'it is not a product of two irreducible quadratics or a quadratic and a cubic'}.` : !(f & 1) ? `No constant term, so $x$ divides it.` : pmod(f, 3) === 0 ? `An even number of terms, so 1 is a root and $x + 1$ divides it.` : `No root, but it is $(${pol(g)})(${pol(range(64).find((h) => cl(g, h) === f))})$.`, f); });
      if (st.every((x) => x.ok) || st.every((x) => !x.ok)) return null;
      return tick(r, 'Which of these polynomials are irreducible over $\\mathbb{F}_2$, where coefficients are bits and $1 + 1 = 0$?', st, { keep: true, head: 'Polynomial', words: ['is irreducible', 'factors'], lead: ['Over $\\mathbb{F}_2$: 0 is a root when the constant term is missing, and 1 is a root when the number of terms is even. From degree 4 up, also try the irreducible quadratic $x^2 + x + 1$ as a factor'] });
    }],
    [1650, 100, (r) => {
      const p = pick(r, [3, 5, 5, 7, 7]), kind = pick(r, ['valid', 'split', 'slip', 'slip', 'quartic', 'quartic', 'size', 'size']), rnd = (d, top = 1) => [...range(d, () => int(r, 0, p - 1)), top];
      // does the monic g divide f over F_p? Used to keep 'quartic' to a quartic with no quadratic factor either
      const divides = (f, g) => { const h = [...f]; for (let i = h.length - 1; i >= g.length - 1; i--) { const c = h[i]; if (c) for (let j = 0; j < g.length; j++) h[i - g.length + 1 + j] = mod(h[i - g.length + 1 + j] - c * g[j], p); } return h.slice(0, g.length - 1).every((x) => x === 0); };
      let f; if (kind === 'split') f = mulP(rnd(2, int(r, 1, p - 1)), rnd(2), p); else if (kind === 'quartic') f = rnd(4); else f = rnd(pick(r, [2, 3, 3]), int(r, 1, p - 1));
      const vals = range(p, (x) => evalP(f, x, p)), roots = vals.filter((v) => v === 0).length;
      if (kind === 'slip' ? roots !== 1 : roots !== 0) return null;
      if (kind === 'quartic' && range(p * p).some((i) => divides(f, [i % p, Math.floor(i / p), 1]))) return null;
      const z = vals.indexOf(0), shown = vals.map((v, x) => (kind === 'slip' && x === z ? pick(r, range(p - 1, (i) => i + 1)) : v)), d = f.length - 1, size = kind === 'size' ? pick(r, [p * d, p ** d - 1, d ** p]) : p ** d; if (kind === 'size' && size === p ** d) return null;
      const lines = [`Evaluating modulo ${p}: ${shown.map((v, x) => `$f(${x}) = ${v}$`).join(', ')}.`, `None of these is 0, so $f$ has no root in $\\mathbb{F}_{${p}}$ and no factor of degree 1.`, `A polynomial of degree ${d} with no factor of degree 1 cannot be written as a product of polynomials of lower degree.`, `So $f$ is irreducible, and $\\mathbb{F}_{${p}}[x]/(f)$ is a field with ${size} elements.`];
      const bad = { valid: -1, split: 2, slip: 0, quartic: 2, size: 3 }[kind], why = { split: ['degree 4 can split as $2 + 2$: two quadratics, neither of which has a root', 'having no root says nothing about factors of degree 1', `a field cannot have ${p ** d} elements`], slip: [`$f(${z}) \\equiv 0 \\pmod{${p}}$, so $x - ${z}$ divides $f$`, 'a cubic can split into two quadratics', `evaluation must be done over the integers, not modulo ${p}`],
        quartic: ['degree 4 can split as $2 + 2$. This $f$ does not, but no line here shows it', 'having no root says nothing about factors of degree 1', `a field cannot have ${p ** d} elements`],
        size: [`the quotient has one element per remainder of degree below ${d}: $${p}^{${d}} = ${p ** d}$`, `a root was missed in line 1`, 'a cubic can split into two quadratics'] }[kind];
      return Fl(r, `$f(x) = ${texP(f)}$ is irreducible over $\\mathbb{F}_{${p}}$.`, lines, bad, why ?? ['one of the values is wrong', 'a product of two quadratics is possible', 'no root does not rule out a linear factor'], [bad < 0 ? `Every line holds: in degree 2 or 3, any factorisation has a factor of degree 1, which is a root` : `Line ${bad + 1} fails: ${why[0]}`, kind === 'split' ? `Here $f$ is a product of two quadratics without roots, so the quotient ring has zero divisors and is no field` : `The root test settles degrees 2 and 3 only. From degree 4, every irreducible of degree up to half the degree must be tried`], { data: { p, f, kind } });
    }],
  ]),
  skill('fields-vs-rings', 'A field is not the integers mod its size', 6, [
    [1150, 40, (r) => {
      const p = pick(r, primes(7, 97)), a = int(r, 2, p - 1), b = int(r, 2, p - 1), i = inv(b, p); if (a === b) return null;
      return num(`In the field $\\mathbb{F}_{${p}}$, division means multiplying by an inverse. What is $${a}/${b}$?`, (a * i) % p, [`$${b}^{-1} = ${i}$, since $${b} \\times ${i} = ${b * i} = ${Math.floor(b * i / p)} \\times ${p} + 1$`, `$${a} \\times ${i} = ${a * i} \\equiv ${(a * i) % p} \\pmod{${p}}$`, `Check: $${b} \\times ${(a * i) % p} \\equiv ${a}$. In a field $by = a$ always has exactly one solution when $b \\ne 0$`]);
    }],
    [1400, 70, (r) => {
      const b = int(r, 1, 255), c = int(r, 1, 255), e = int(r, 1, 7), odd = b % 2 === 1, st = [];
      st.push(S(`{${hx(b)}} has a multiplicative inverse among the integers mod 256.`, odd, odd ? 'It is odd, so coprime to 256.' : 'It is even, so it shares the factor 2 with 256.', ['zinv', b]));
      st.push(S(`{${hx(b)}} has a multiplicative inverse in $\\mathbb{F}_{2^8}$.`, 1, 'Every non-zero element of a field has one.', ['finv', b]));
      st.push(S(`In $\\mathbb{F}_{2^8}$, {${hx(b)}} + {${hx(b)}} = {00}.`, 1, 'Addition is XOR, and anything XOR itself is zero.', ['fdouble', b]));
      st.push(S(`Among the integers mod 256, {${hx(b)}} + {${hx(b)}} = {00}.`, b === 128, b === 128 ? '128 + 128 = 256.' : `$2 \\times ${b} = ${2 * b}$ is not a multiple of 256.`, ['zdouble', b]));
      st.push(S(`In $\\mathbb{F}_{2^8}$ with the AES polynomial, {02} × {${hx(c)}} is the byte $2 \\times ${c} \\bmod 256$.`, c < 128, c < 128 ? 'The top bit is 0, so the shift needs no reduction.' : 'The top bit is 1, so after the shift {1B} is XORed in.', ['xtime', c]));
      st.push(S(`Among the integers mod 256, {${hx(2 ** e)}} times some non-zero byte is {00}.`, 1, `$${2 ** e} \\times ${2 ** (8 - e)} = 256$.`, ['zzero', 2 ** e]));
      st.push(S(`In $\\mathbb{F}_{2^8}$, {${hx(c)}} times some non-zero byte is {00}.`, 0, 'A field has no zero divisors: that is what an irreducible modulus buys.', ['fzero', c]));
      st.push(S(`In $\\mathbb{F}_{2^8}$, subtracting {${hx(c)}} is the same as adding it.`, 1, '$-1 = 1$ in characteristic 2.', ['fsub', c]));
      st.push(S(`In $\\mathbb{F}_{2^8}$, {${hx(b)}} + {${hx(c)}} = {${hx((b + c) % 256)}}.`, (b ^ c) === (b + c) % 256, (b ^ c) === (b + c) % 256 ? 'The two bytes share no 1 bits, so XOR and integer addition agree.' : `Addition is XOR, giving {${hx(b ^ c)}}. Integer addition carries.`, ['fadd', b, c]));
      return tick(r, 'Bytes are written in hex. Which statements are true?', st, { head: 'Statement', words: ['is true', 'is false'] });
    }],
    [1600, 90, (r) => {
      const g = pick(r, POLY(2, 5)), h = pick(r, POLY(2, 5)), m = cl(g, h), w = deg(m);
      return text(`A cipher reduces polynomials over $\\mathbb{F}_2$ modulo $m(x) = ${pol(m)}$, which is not irreducible: $${pol(g)}$ divides it. Give the non-zero element of lowest degree whose product with $${pol(g)}$ is 0, as ${w} bits.`, bn(h, w), `${w} bits, highest power first`, [`Divide: $m(x) = (${pol(g)})(${pol(h)})$`, `So $(${pol(g)}) \\cdot (${pol(h)}) = m(x) \\equiv 0$, though neither factor is 0`, `Anything of lower degree times $${pol(g)}$ has degree below ${w} and is not reduced, so it stays non-zero`, `A reducible modulus gives zero divisors, and a zero divisor has no inverse: the S-box and MixColumns could not be undone`], { data: { g, h, m } });
    }],
  ]),
  skill('subfields-frobenius', 'Subfields and the Frobenius map', 6, [
    [1450, 70, (r) => {
      const m = pick(r, IRRW), w = deg(m), a = int(r, 2, 2 ** w - 1), spread = [...bn(a, w)].join('0'), v = gmul(a, a, m);
      return text(`In $\\mathbb{F}_{${2 ** w}}$, bits are coefficients, highest power first, reduced modulo $${pol(m)}$. Compute the square of ${bn(a, w)}.`, bn(v, w), `${w} bits, like ${'01101001'.slice(0, w)}`, [`In characteristic 2 the cross terms vanish: $(a + b)^2 = a^2 + b^2$. So squaring just doubles every exponent`, `${bn(a, w)} becomes ${spread}: the same bits with zeros slipped between them`, `Reduce modulo $${pol(m)}$: ${bn(v, w)}`, `Squaring is linear over XOR, which is why it is nearly free in hardware`]);
    }],
    [1500, 50, (r) => {
      const p = pick(r, primes(2, 97)), n = int(r, 2, 120), d = int(r, 1, n), ds = divisors(n), ok = n % d === 0, asks = r() < 0.5;
      if (asks) return num(`How many subfields does the field with $${p}^{${n}}$ elements have, counting itself?`, ds.length, [`A subfield has $${p}^d$ elements, and the big field is a vector space over it, so $${p}^{${n}}$ is a power of $${p}^d$: $d$ divides ${n}`, `Each divisor gives exactly one subfield: the roots of $t^{${p}^d} = t$`, `${n} has the divisors ${ds.join(', ')}: ${ds.length} subfields`]);
      if (!ok && r() < 0.4) return null;
      return num(`The field with $${p}^{${n}}$ elements either contains a subfield with $${p}^{${d}}$ elements or it does not. Over that subfield, what would its dimension as a vector space be? Enter 0 if there is no such subfield.`, ok ? n / d : 0, [`If the subfield has $q = ${p}^{${d}}$ elements and the dimension is $k$, the big field has $q^k = ${p}^{${d}k}$ elements`, ok ? `$${d}k = ${n}$ gives $k = ${n / d}$` : `$${d}k = ${n}$ has no whole solution, so there is no such subfield`, `$\\mathbb{F}_{p^d}$ sits inside $\\mathbb{F}_{p^n}$ exactly when $d$ divides $n$. That is why $\\mathbb{F}_{2^8}$ contains $\\mathbb{F}_{16}$ but not $\\mathbb{F}_8$`]);
    }],
    [1700, 70, (r) => {
      const p = pick(r, [2, 2, 3, 5, 7]), n = int(r, 4, 60), d = int(r, 2, 60), g = gcd(n, d); if (p ** g > 100000 || d === n || (g === 1 && r() < 0.7)) return null;
      return num(`In the field with $${p}^{${n}}$ elements, how many elements $a$ satisfy $a^{${p}^{${d}}} = a$?`, p ** g, [`Raising to the power ${p} is the Frobenius map $\\phi$, and it has order ${n} on this field: $\\phi^{${n}}$ is the identity`, `So $\\phi^{${d}}(a) = a$ exactly when $\\phi^{g}(a) = a$ for $g = \\gcd(${d}, ${n}) = ${g}$`, `The elements fixed by $\\phi^{${g}}$ are the roots of $t^{${p}^{${g}}} = t$: the subfield with $${p}^{${g}} = ${p ** g}$ elements`]);
    }],
    [1800, 100, (r) => {
      const n = pick(r, [6, 8, 10, 12, 12, 14, 15, 16, 16, 18, 18, 20, 20]), N = 2 ** n - 1, ds = divisors(n).filter((d) => d < n), k = r() < 0.6 ? int(r, 1, N - 1) : mod((N / (2 ** pick(r, ds) - 1)) * int(r, 1, N), N); if (!k) return null;
      let m = 1, t = (2 * k) % N; while (t !== k) { t = (2 * t) % N; m++; }
      return num(`$g$ generates the multiplicative group of $\\mathbb{F}_{2^{${n}}}$, which has ${N} elements. Squaring $a = g^{${k}}$ again and again gives $a, a^2, a^4, \\dots$ How many different elements appear before $a$ returns?`, m, [`After $j$ squarings the exponent is $${k} \\cdot 2^j$ modulo ${N}`, `The least $j > 0$ with $${k} \\cdot 2^j \\equiv ${k} \\pmod{${N}}$ is ${m}${m < n ? `: $${k}(2^{${m}} - 1) = ${k * (2 ** m - 1)}$ is a multiple of ${N}` : ''}`, m < n ? `So $a^{2^{${m}}} = a$: the element lies in the subfield with $2^{${m}}$ elements` : `It is the full ${n}: $a$ lies in no smaller subfield`, `The orbit length always divides $n$. It is the degree of the smallest polynomial over $\\mathbb{F}_2$ having $a$ as a root`], { data: { n, k, poly: PRIM[n] } });
    }],
  ]),
  skill('primitive-elements', 'Generators of a finite field', 6, [
    [1600, 80, (r) => {
      const q = pick(r, QS.filter((x) => x > 30)), N = q - 1, f = factor(N), [[p, n]] = factor(q); if (f.length < 2) return null;
      const big = f.at(-1)[0];
      return nums(`To prove that $g$ generates the multiplicative group of the field with ${n > 1 ? `$${p}^{${n}}$` : q} elements, it is enough to check $g^e \\ne 1$ for a few exponents $e$. With $${N} = ${f.map(([x, e]) => (e > 1 ? `${x}^{${e}}` : x)).join(' \\times ')}$, how many exponents are needed, and what is the smallest of them?`, [['Exponents', f.length], ['Smallest', N / big]], [`The order of $g$ divides ${N}. If it is a proper divisor, it divides $${N}/r$ for some prime $r$ of ${N}`, `So test $e = ${N}/r$ for each prime: ${f.map(([x]) => N / x).join(', ')}`, `${f.length} exponents, the smallest being $${N}/${big} = ${N / big}$`, `Checking every divisor is wasted work: the maximal proper divisors cover all the others`]);
    }],
  ]),
  skill('field-inverses', null, 6, [
    [1300, 70, (r) => {
      const p = pick(r, [3, 7, 11, 19, 23, 31, 43, 47]), [a, b, c, d] = range(4, (i) => int(r, i % 2 ? 2 : 1, p - 1)), re = mod(a * c - b * d, p), im = (a * d + b * c) % p; if (im < 2) return null;
      return nums(`$x^2 + 1$ has no root mod ${p}, so the $c + dx$ with $c, d$ mod ${p} and $x^2 = -1$ form a field with ${p * p} elements. Compute $(${a} + ${b}x)(${c} + ${d}x) = c + dx$.`, [['c', re], ['d', im]], [`Expand: $${a * c} + ${a * d + b * c}x + ${b * d}x^2$`, `Replace $x^2$ by $-1$: $${a * c - b * d} + ${a * d + b * c}x$`, `Reduce the coefficients modulo ${p}: $${re} + ${im}x$`, `This is how every extension field works: multiply as polynomials, then use the modulus as a rewriting rule`]);
    }],
  ]),
];
