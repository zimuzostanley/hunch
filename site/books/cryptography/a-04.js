// Chapter 4 of the full subject: counting the bases that fool a prime test, what d really depends on, factors from two square roots.
import { crt2, gcd, inv, int, isPrime, lcm, mod, num, nums, pick, primes, range, sample, shuffle, skill } from './lib.js';

export const skills = [
  skill('chinese-remainders', null, '4.4', [
    [1950, 140, (r) => {
      const [p, q] = sample(r, primes(11, 97), 2).sort((a, b) => a - b), n = p * q, u = int(r, 1, p - 1), v = int(r, 1, q - 1), x = crt2(u, p, v, q), y = crt2(u, p, q - v, q); if (n > 6000 || x === y || gcd(x, n) !== 1) return null; const s = Math.max(x, y), t = Math.min(x, y), g = gcd(s - t, n); if (g === n || g === 1) return null;
      return nums(`${n} is a product of two primes. The numbers ${s} and ${t} have the same square modulo ${n}. Use this to find the primes, smaller first.`, [['Smaller', p], ['Larger', q]], [
        `Equal squares mean ${n} divides $${s}^2 - ${t}^2 = (${s} - ${t})(${s} + ${t}) = ${s - t} \\times ${s + t}$`,
        `It divides neither factor alone, since $${t} \\not\\equiv \\pm ${s}$. So one prime sits in each factor`,
        `$\\gcd(${s - t}, ${n}) = ${g}$ by Euclid, and $${n} = ${p} \\times ${q}$`,
        `By the Chinese Remainder Theorem a square has four roots: $\\pm$ modulo one prime combined with $\\pm$ modulo the other. Two that mix the signs factor $n$, so finding square roots modulo $n$ is as hard as factoring it`]);
    }],
  ]),
  skill('fermat-test', null, '4.1', [
    [1950, 150, (r) => {
      const [p, q] = sample(r, primes(5, 310), 2).sort((a, b) => a - b), n = p * q, a = gcd(n - 1, p - 1), b = gcd(n - 1, q - 1); if (a * b <= 2) return null; if (a * b === 4 && r() < 0.75) return null;
      return num(`$n = ${n} = ${p} \\times ${q}$ is composite. For how many bases $a$ with $1 \\le a < ${n}$ does $a^{n-1} \\equiv 1 \\pmod{n}$, so that the Fermat test is fooled?`, a * b, [
        `The congruence holds modulo $n$ exactly when it holds modulo ${p} and modulo ${q}, and the two residues of $a$ can be chosen separately`,
        `The units modulo ${p} form a cycle of ${p - 1}, where $a^{${n - 1}} = 1$ has $\\gcd(${n - 1}, ${p - 1}) = ${a}$ solutions`,
        `Modulo ${q} it has $\\gcd(${n - 1}, ${q - 1}) = ${b}$`,
        `Choices multiply: $${a} \\times ${b} = ${a * b}$ out of ${n - 1}`,
        `The liars form a subgroup of the units, so unless it is the whole group they are at most half. That is what makes a random base worth trying`]);
    }],
  ]),
  skill('euler-in-rsa', null, '4.1', [
    [2050, 170, (r) => {
      const [p, q] = sample(r, primes(5, 127), 2).sort((a, b) => a - b), n = p * q, f = (p - 1) * (q - 1), l = lcm(p - 1, q - 1), e = pick(r, [3, 5, 7, 11, 13, 17, 19, 23]); if (gcd(e, f) !== 1 || f / l < 3 && r() < 0.8 || e >= f) return null; const d = inv(e, l);
      return nums(`An RSA key has $n = ${p} \\times ${q}$ and $e = ${e}$. An exponent $d$ works if $m^{ed} \\equiv m \\pmod{n}$ for every $m$. What is the smallest positive $d$ that works, and how many working $d$ are there below $\\varphi(n) = ${f}$?`, [['Smallest d', d], ['How many', f / l]], [
        `$m^{ed} \\equiv m$ for every $m$ modulo ${p} exactly when ${p - 1} divides $ed - 1$, because some $m$ has order ${p - 1}. The same for ${q - 1} modulo ${q}`,
        `Together: $ed \\equiv 1$ modulo $\\mathrm{lcm}(${p - 1}, ${q - 1}) = ${l}$, which is smaller than $\\varphi(n) = ${f}$`,
        `$${e}^{-1} \\equiv ${d} \\pmod{${l}}$`,
        `The others are ${l} apart, so there are $${f}/${l} = ${f / l}$ of them below ${f}`,
        `Euler's theorem shows that $ed \\equiv 1 \\pmod{\\varphi(n)}$ is enough. It is not necessary: $p - 1$ and $q - 1$ always share the factor 2, so at least half the exponent range is redundant`]);
    }],
  ]),
];
export const lessons = { totient: '4.4', 'chinese-remainders': '4.4', 'huge-exponents': '4.1', 'euclid-algorithm': '4', 'euclid-lemma': '4.3', 'euler-in-rsa': '4.1', 'fermat-test': '4.1', 'primitive-roots': '4.2' };
