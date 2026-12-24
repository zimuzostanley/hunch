// Chapter 5 of the full subject: counting elements of an order through the Chinese remainders, and the cofactor that closes a small subgroup.
import { crt2, factor, gcd, int, inv, isPrime, mod, num, nums, ord, pick, primes, pw, range, sample, skill, text } from './lib.js';

const divs = (n) => range(n, (i) => i + 1).filter((d) => n % d === 0);
const tex = (n) => factor(n).map(([p, e]) => (e > 1 ? `${p}^{${e}}` : p)).join(' \\times ');

export const skills = [
  skill('cyclic-or-not', null, '5.1', [
    [1950, 170, (r) => {
      const [p, q] = sample(r, primes(5, 139), 2).sort((a, b) => a - b), s = pick(r, [2, 3, 4, 5, 6, 8, 9, 10, 12]), a = p - 1, b = q - 1, k = (d) => gcd(d, a) * gcd(d, b), ps = factor(s).map((x) => x[0]); if (gcd(s, a) === 1 || gcd(s, b) === 1) return null;
      let c = 0; const terms = []; for (let m = 0; m < 2 ** ps.length; m++) { const w = ps.filter((_, i) => (m >> i) & 1), d = s / w.reduce((x, y) => x * y, 1), sign = w.length % 2 ? -1 : 1; c += sign * k(d); terms.push([sign, d, k(d)]); } if (c < 1) return null;
      return num(`$\\mathbb{Z}_{${p * q}}^*$, with $${p * q} = ${p} \\times ${q}$, is the group of units modulo ${p * q}. How many of its elements have order exactly ${s}?`, c, [
        `A unit is a pair: one from a cycle of ${a} (modulo ${p}), one from a cycle of ${b} (modulo ${q}), chosen independently`,
        `First count $x^d = 1$, which holds when it holds in both places: $\\gcd(d, ${a}) \\times \\gcd(d, ${b})$ elements`,
        `${terms.map(([, d, n]) => `$d = ${d}$: ${n}`).join('; ')}`,
        `Order exactly ${s} means $x^{${s}} = 1$ but not $x^{${s}/\\ell} = 1$ for a prime $\\ell$ of ${s}: $${terms.sort((x, y) => y[0] - x[0]).map(([g, , n], i) => `${i ? (g > 0 ? ' + ' : ' - ') : ''}${n}`).join('')} = ${c}$`,
        `A cyclic group would have only $\\varphi(${s})$ of them. ${c > divs(s).filter((x) => gcd(x, s) === 1).length ? 'Finding more is a proof that' : 'More than that, for any order at all, would prove that'} no single element generates the group`]);
    }],
  ]),
  skill('small-subgroups', null, '5.2', [
    [1750, 110, (r) => {
      const p = pick(r, primes(23, 199)), n = p - 1, fs = factor(n), q = fs[fs.length - 1][0]; if (fs[fs.length - 1][1] > 1 || q < 5) return null; const h = n / q, y = int(r, 2, p - 1), z = pw(y, h, p); if (h > 30 || h < 2) return null; const small = z === 1 ? 1 : 0;
      const o = ord(y, p); if (!small && r() < 0.35) return null;
      return nums(`A protocol works in the subgroup of prime order ${q} modulo ${p}, where $${n} = ${h} \\times ${q}$. Bob receives $Y = ${y}$ and first raises it to the cofactor ${h}. What does he get, and what is the order of $Y$ itself?`, [['Result', z], ['Order of Y', o]], [
        `$${y}^{${h}} \\equiv ${z} \\pmod{${p}}$`,
        `The order of ${y} is ${o}, a divisor of ${n}`,
        small ? `The result is 1, so the order of $Y$ divides ${h}: it lies in a small subgroup. Bob must reject it, because $Y^b$ would reveal $b \\bmod ${o}$` : `The result is not 1, and its order is $${o}/\\gcd(${h}, ${o}) = ${q}$. Any part of $Y$ from a small subgroup has been raised to 1`,
        `By Lagrange every order divides ${n}. Raising to the cofactor sends each small subgroup to 1 and keeps the part of order ${q}: one power removes the whole attack`]);
    }],
  ]),
  skill('cosets', null, '5', [
    [1900, 150, (r) => {
      const p = pick(r, primes(29, 199)), n = p - 1, ks = divs(n).filter((k) => k > 2 && k < n / 2), k = pick(r, ks.length ? ks : [0]); if (!k) return null; const a = int(r, 2, p - 2), b = int(r, 2, p - 2), t = pw(mod(a * inv(b, p), p), n / k, p), same = t === 1; if (a === b || (!same && r() < 0.5 * (1 - 1 / k))) return null; const o = ord(t, p);
      return nums(`Modulo the prime ${p}, let $H$ be the set of all $${k}$th powers $x^{${k}}$ with $x \\ne 0$. How many cosets has $H$, and what is the smallest $j \\ge 1$ for which $${a}^j$ and $${b}^j$ lie in the same coset?`, [['Cosets', k], ['j', o]], [
        `The units form a cycle of ${n} and ${k} divides ${n}, so the $${k}$th powers are a subgroup with $${n}/${k} = ${n / k}$ elements. That leaves ${k} cosets`,
        `$${a}^j$ and $${b}^j$ share a coset exactly when $(${a}/${b})^j$ is in $H$`,
        `Something is in $H$ exactly when its power ${n / k} is 1. Here $${a}/${b} \\equiv ${mod(a * inv(b, p), p)}$, and its power ${n / k} is ${t}`,
        o === 1 ? 'That is 1 already, so $j = 1$' : `${t} has order ${o}, so the ratio enters $H$ first at $j = ${o}$`,
        `The test "raise to $(p - 1)/k$" reads off the coset without any discrete logarithm. With $k = 2$ it is Euler's test for squares, the leak that breaks careless ElGamal`]);
    }],
  ]),
];
export const lessons = { 'element-orders': '5', 'small-subgroups': '5.2', 'group-axioms': '5', 'cyclic-or-not': '5.1', cosets: '5', 'rings-and-fields': '5.3' };
