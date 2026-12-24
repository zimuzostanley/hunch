// Chapter 5, the deeper pass: what makes a group, which unit groups are cyclic, cosets, rings and fields.
import { Fl, S, factor, gcd, int, isPrime, lcm, mod, num, ord, phi, pick, primes, pw, range, sample, shuffle, skill, text, tick } from './lib.js';

const units = (n) => range(n).filter((a) => gcd(a, n) === 1);
const isGroup = (els, op, n) => { const set = new Set(els); if (!els.every((a) => els.every((b) => set.has(op(a, b, n))))) return false; const e = els.find((x) => els.every((a) => op(x, a, n) === a && op(a, x, n) === a)); return e !== undefined && els.every((a) => els.some((b) => op(a, b, n) === e)); };
const mulN = (a, b, n) => (a * b) % n, addN = (a, b, n) => (a + b) % n;
const cyclic = (n) => { const u = units(n); return u.some((a) => ord(a, n) === u.length); };
const lambda = (n) => factor(n).reduce((l, [p, e]) => lcm(l, p === 2 ? (e < 3 ? 2 ** (e - 1) : 2 ** (e - 2)) : (p - 1) * p ** (e - 1)), 1);
const setTex = (a) => `\\{${a.join(', ')}\\}`;

export default [
  skill('group-axioms', 'Is it a group?', 5, [
    [1250, 70, (r) => {
      const st = [], p = pick(r, primes(5, 23)), c = pick(r, [6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21]), n = int(r, 4, 24), k = int(r, 2, 9);
      st.push(S(`$\\{1, \\dots, ${p - 1}\\}$ under multiplication mod ${p}`, 1, `${p} is prime, so every non-zero residue has an inverse.`, ['nonzero', p]));
      st.push(S(`$\\{1, \\dots, ${c - 1}\\}$ under multiplication mod ${c}`, 0, `Not closed: $${factor(c)[0][0]} \\times ${c / factor(c)[0][0]} \\equiv 0$, which is outside the set.`, ['nonzero', c]));
      st.push(S(`$\\{0, \\dots, ${n - 1}\\}$ under multiplication mod ${n}`, 0, `0 has no inverse.`, ['allmul', n]));
      st.push(S(`$\\{0, \\dots, ${n - 1}\\}$ under addition mod ${n}`, 1, `Identity 0, and the inverse of $a$ is $${n} - a$.`, ['add', n]));
      st.push(S(`the residues coprime to ${c}, under multiplication mod ${c}`, 1, `Products of units are units, and each has an inverse by Bézout.`, ['units', c]));
      st.push(S(`the multiples of ${k} among all integers, under addition`, 1, `Sums and negatives of multiples of ${k} are multiples of ${k}, and 0 is one.`, ['multiples', k]));
      st.push(S(`the odd integers, under addition`, 0, `Not closed: two odd numbers add to an even one, and 0 is missing.`, ['odd']));
      st.push(S(`$\\{1, ${c - 1}\\}$ under multiplication mod ${c}`, 1, `$${c - 1} \\equiv -1$, and $(-1)^2 = 1$.`, ['subset', c, [1, c - 1]]));
      for (let i = 0; i < 3; i++) { const q = pick(r, [7, 11, 13]), g = int(r, 2, q - 2), H = range(ord(g, q), (j) => pw(g, j, q)).sort((x, y) => x - y), T = r() < 0.5 ? H : sample(r, range(q - 1, (j) => j + 1), int(r, 2, 4)).sort((x, y) => x - y), ok = isGroup(T, mulN, q); if (T.length < 2 || T.length > 6) continue; const a = T.find((x) => T.some((y) => !T.includes((x * y) % q))), b = a && T.find((y) => !T.includes((a * y) % q)); st.push(S(`$${setTex(T)}$ under multiplication mod ${q}`, ok, ok ? `These are the powers of one element, so the set is closed and holds every inverse.` : a ? `Not closed: $${a} \\times ${b} \\equiv ${(a * b) % q}$ is missing.` : `It has no identity.`, ['subset', q, T])); }
      for (let i = 0; i < 2; i++) { const m = pick(r, [8, 9, 10, 12, 15]), d = pick(r, range(m - 2, (j) => j + 2)), T = r() < 0.5 ? range(m).filter((x) => x % gcd(d, m) === 0) : [0, ...sample(r, range(m - 1, (j) => j + 1), int(r, 1, 3))].sort((x, y) => x - y), ok = isGroup(T, addN, m); if (T.length < 2 || T.length === m) continue; st.push(S(`$${setTex(T)}$ under addition mod ${m}`, ok, ok ? `It is all the multiples of ${T[1]}, which is closed under adding and negating.` : `Not closed under addition mod ${m}.`, ['addsubset', m, T])); }
      return tick(r, 'A group needs closure, associativity, an identity and inverses. Which of these are groups?', shuffle(r, st), { head: 'Set and operation', words: ['is a group', 'is not'] });
    }],
  ]),
  skill('element-orders', null, 5, [
    [1200, 40, (r) => {
      const n = int(r, 6, 400), k = int(r, 2, n - 1), g = gcd(k, n); if (g === 1 && r() < 0.7) return null;
      return num(`In the additive group $\\mathbb{Z}_{${n}}$, the order of an element is how many copies of it must be added to reach 0. What is the order of ${k}?`, n / g, [`$m \\cdot ${k} \\equiv 0 \\pmod{${n}}$ means ${n} divides $${k}m$`, `$\\gcd(${k}, ${n}) = ${g}$, so the least such $m$ is $${n}/${g} = ${n / g}$`, `In additive notation "power" means multiple. The element generates the whole group exactly when it is coprime to $n$`]);
    }],
  ]),
  skill('cyclic-or-not', 'Which unit groups have a generator', 5.1, [
    [1500, 70, (r) => {
      const ns = sample(r, range(58, (i) => i + 5), 4), st = ns.map((n) => { const ok = cyclic(n), f = factor(n); return S(`${n}`, ok, ok ? `${n} is ${isPrime(n) ? 'prime' : f.length === 1 ? (f[0][0] === 2 ? '4' : 'a power of an odd prime') : 'twice a power of an odd prime'}, and for those the units form one cycle.` : `Not of the form 2, 4, $p^k$ or $2p^k$: the largest order of any unit is only ${lambda(n)}, below $\\varphi(${n}) = ${phi(n)}$.`, n); });
      if (st.every((x) => x.ok) || st.every((x) => !x.ok)) return null;
      return tick(r, 'For which of these $n$ is the group of units $\\mathbb{Z}_n^*$ cyclic, that is, generated by one element?', st, { keep: true, head: '$n$', words: ['is cyclic', 'is not cyclic'], lead: ['$\\mathbb{Z}_n^*$ is cyclic exactly for $n = 2, 4, p^k, 2p^k$ with $p$ an odd prime'] });
    }],
    [1700, 90, (r) => {
      const two = pick(r, [0, 0, 1, 2, 3, 4]), ps = sample(r, primes(3, 61), int(r, two > 1 ? 1 : 2, 3)).sort((a, b) => a - b), n = 2 ** two * ps.reduce((a, b) => a * b, 1), parts = [...(two ? [`${2 ** two}`] : []), ...ps.map(String)], ls = [...(two ? [lambda(2 ** two)] : []), ...ps.map((p) => p - 1)]; if (n > 400000) return null;
      return num(`What is the largest order of any element of $\\mathbb{Z}_{${n}}^*$? Here $${n} = ${parts.join(' \\times ')}$.`, lambda(n), [`By the Chinese Remainder Theorem an element is a tuple of units, one for each factor, and its order is the lcm of the orders of its parts`, `The largest orders in the parts are ${ls.join(', ')}${two >= 3 ? ` (every unit modulo ${2 ** two} has order at most ${lambda(2 ** two)})` : ''}`, `$\\mathrm{lcm}(${ls.join(', ')}) = ${lambda(n)}$, against $\\varphi(${n}) = ${phi(n)}$ elements`, `The group has no generator: no element's powers reach everything`]);
    }],
  ]),
  skill('cosets', 'Cosets and Lagrange\'s theorem', 5, [
    [1450, 80, (r) => {
      const n = int(r, 7, 99), U = units(n), g = pick(r, U.filter((x) => x > 1)), k = ord(g, n), H = range(k, (j) => pw(g, j, n)), a = pick(r, U.filter((x) => !H.includes(x)).concat([0])), C = H.map((h) => (a * h) % n).sort((x, y) => x - y); if (!a || k < 2 || k > 7) return null;
      return text(`In $\\mathbb{Z}_{${n}}^*$, let $H$ be the subgroup of powers of ${g}. List the coset $${a}H$, smallest element first.`, C.join(' '), 'numbers with spaces, like 2 5 8', [`$H = ${setTex(H)}$: the powers of ${g} until they return to 1`, `Multiply each by ${a} mod ${n}: ${H.map((h) => (a * h) % n).join(', ')}`, `$${a}H$ has the same size as $H$ and shares nothing with it. The ${U.length / k} cosets tile the ${U.length} units, which is why ${k} divides ${U.length}`], { data: { n, g, a } });
    }],
    [1600, 70, (r) => {
      const kind = pick(r, ['valid', 'notunit', 'phi', 'reverse', 'half']), n = pick(r, range(90, (i) => i + 10).filter((x) => !isPrime(x))), F = phi(n), a = kind === 'notunit' ? pick(r, range(n - 2, (i) => i + 2).filter((x) => gcd(x, n) > 1)) : pick(r, units(n).filter((x) => x > 1)), Fw = kind === 'phi' ? pick(r, [n - 1, F + 2, 2 * F]) : F, k = gcd(a, n) === 1 ? ord(a, n) : 0, E = kind === 'half' ? F / 2 : Fw;
      // 'reverse' needs an a whose order is short of F; 'half' needs an a with a^(F/2) not 1
      if (kind === 'reverse' && k === F || kind === 'half' && (F / 2) % k === 0) return null;
      const lines = [`The units modulo ${n} form a group under multiplication, with $\\varphi(${n}) = ${Fw}$ elements.`, `${a} is one of them.`, kind === 'reverse' ? `By Lagrange's theorem ${Fw} divides the order of ${a}.` : `By Lagrange's theorem the order of ${a} divides ${Fw}.`, `So $${a}^{${E}}$ is a power of $${a}^{\\mathrm{ord}} = 1$, which is 1.`];
      const bad = { valid: -1, notunit: 1, phi: 0, reverse: 2, half: 3 }[kind], why = { notunit: [`$\\gcd(${a}, ${n}) = ${gcd(a, n)}$, so ${a} is a zero divisor and no power of it is 1`, `${n} is composite, and Lagrange's theorem needs a prime modulus`, `a member of the group must be smaller than its size, $\\varphi(${n}) = ${F}$`], phi: [`only residues coprime to ${n} are units: there are ${F} of them, not ${Fw}`, 'the units are not closed under multiplication', 'a group of units must have prime size'],
        reverse: [`Lagrange runs the other way: the order of an element divides the size of the group, and here it is ${k}`, `${a} is not coprime to ${n}`, `the group of units has more than ${F} elements`],
        half: [`${E} is not a multiple of the order of ${a}, which is ${k}: Lagrange gives ${F}, not half of it`, `${a} is not coprime to ${n}`, `Lagrange's theorem needs a cyclic group`] }[kind];
      return Fl(r, `$${a}^{${E}} \\equiv 1 \\pmod{${n}}$.`, lines, bad, why ?? [`${a} is not a unit`, 'the group size is wrong', 'Lagrange does not apply to units'], [bad < 0 ? `Every line holds: this is Euler's theorem, read off from Lagrange` : `Line ${bad + 1} fails: ${why[0]}`, kind === 'valid' ? `The order of ${a} is ${k}, which divides ${F}` : `Euler's theorem is Lagrange applied to $\\mathbb{Z}_n^*$: it needs the right group size, and an element that belongs to the group`], { data: { n, a, Fw } });
    }],
    [1650, 60, (r) => {
      const p = pick(r, primes(11, 1999)), d = int(r, 2, 60), ok = (p - 1) % d === 0, ds = range(p - 1, (i) => i + 1).filter((x) => (p - 1) % x === 0); if (!ok && r() < 0.5) return null;
      return num(`$\\mathbb{Z}_{${p}}^*$ is cyclic with ${p - 1} elements. How many of them satisfy $x^{${d}} = 1$?`, gcd(d, p - 1), [ok ? `${d} divides ${p - 1}, so there is a subgroup of that size, and in a cyclic group exactly one: the powers of $g^{${(p - 1) / d}}$` : `${d} does not divide ${p - 1}, so by Lagrange no subgroup has that size`, `$x^{${d}} = 1$ means the order of $x$ divides both ${d} and ${p - 1}, so it divides $\\gcd(${d}, ${p - 1}) = ${gcd(d, p - 1)}$`, `Those $x$ are exactly the subgroup of size ${gcd(d, p - 1)}`, `${p - 1} has ${ds.length} divisors, so the group has ${ds.length} subgroups in all. A safe prime $p = 2q + 1$ leaves only 4`]);
    }],
  ]),
  skill('rings-and-fields', 'Rings, fields and their units', 5, [
    [1350, 70, (r) => {
      const st = [], n = int(r, 4, 60), m = int(r, 4, 60), q = pick(r, [4, 6, 8, 9, 10, 12, 15, 16, 25, 27, 32, 49, 14, 18, 20, 21, 121, 125]), p = pick(r, primes(3, 13)), e = int(r, 2, 3), k = int(r, 2, m - 1), c = int(r, 2, n - 1), isPP = factor(q).length === 1;
      st.push(S(`$\\mathbb{Z}_{${n}}$ is a field.`, isPrime(n), isPrime(n) ? `${n} is prime, so every non-zero residue is coprime to it and has an inverse.` : `$${factor(n)[0][0]} \\times ${n / factor(n)[0][0]} \\equiv 0$: a zero divisor has no inverse.`, ['field', n]));
      st.push(S(`There is a field with exactly ${q} elements.`, isPP, isPP ? `${q} is a prime power, and there is one field of each prime-power size.` : `${q} is not a prime power.`, ['exists', q]));
      st.push(S(`$\\mathbb{Z}_{${p ** e}}$ is the field with ${p ** e} elements.`, 0, `$${p} \\times ${p ** (e - 1)} \\equiv 0$ there. The field of that size is built from polynomials, not from residues.`, ['field', p ** e]));
      st.push(S(`In $\\mathbb{Z}_{${n}}$, from $${c}x = ${c}y$ one may conclude $x = y$.`, gcd(c, n) === 1, gcd(c, n) === 1 ? `${c} is a unit modulo ${n}, so it cancels.` : `$\\gcd(${c}, ${n}) = ${gcd(c, n)}$: take $x = 0$ and $y = ${n / gcd(c, n)}$.`, ['cancel', n, c]));
      st.push(S(`${k} generates the additive group $\\mathbb{Z}_{${m}}$.`, gcd(k, m) === 1, gcd(k, m) === 1 ? `It is coprime to ${m}, so its multiples reach every residue.` : `Its multiples are all multiples of ${gcd(k, m)}.`, ['addgen', m, k]));
      st.push(S(`The group of units of $\\mathbb{Z}_{${m}}$ has ${m - 1} elements.`, isPrime(m), isPrime(m) ? `${m} is prime, so all non-zero residues are units.` : `Only the residues coprime to ${m} are units: $\\varphi(${m}) = ${phi(m)}$.`, ['unitcount', m]));
      st.push(S(`Every non-zero element of $\\mathbb{Z}_{${n}}$ is either a unit or a zero divisor.`, 1, `If $\\gcd(a, n) = 1$ it is a unit. Otherwise $a \\cdot (n/\\gcd(a, n)) \\equiv 0$.`, ['dichotomy', n]));
      st.push(S(`In $\\mathbb{Z}_{${n}}$ every element has an additive inverse.`, 1, `$a + (${n} - a) \\equiv 0$. Addition always forms a group. Only multiplication can fail to invert.`, ['addinv', n]));
      return tick(r, 'Which of these statements are true?', st, { head: 'Statement', words: ['is true', 'is false'] });
    }],
  ]),
];
