// Chapter 3 of the full subject: a cipher applied again and again, and what a blinded exponent still gives away.
import { gcd, int, mod, num, nums, inv, ord, pick, range, sample, skill } from './lib.js';

export const skills = [
  skill('affine', null, '3.4', [
    [1950, 160, (r) => {
      const m = int(r, 20, 48), a = int(r, 2, m - 1), b = int(r, 1, m - 1); if (gcd(a, m) !== 1) return null; const s = ord(a, m); let S = 0, p = 1; for (let i = 0; i < s; i++) { S = (S + p) % m; p = (p * a) % m; } const c = mod(b * S, m), t = m / gcd(c, m), n = s * t; if (s > 6 || n > 72 || (t === 1 && r() < 0.65)) return null;
      return num(`An alphabet has ${m} symbols, 0 to ${m - 1}, and a cipher sends $x$ to $${a}x + ${b} \\bmod ${m}$. The ciphertext is encrypted again under the same key, then again, and so on. After how many encryptions, at the earliest, is every message back to itself?`, n, [
        `After $t$ rounds $x$ has become $${a}^t x + ${b}(1 + ${a} + \\dots + ${a}^{t-1})$. Both parts must be right: the multiplier 1 and the shift 0`,
        `The multiplier: ${a} has order ${s} modulo ${m}, so $t$ is a multiple of ${s}`,
        `After ${s} rounds the shift is $${b} \\times ${S} \\equiv ${c} \\pmod{${m}}$${c ? '. So those rounds together are a plain shift cipher' : ', so everything is back already'}`,
        c ? `A shift by ${c} returns to 0 after $${m}/\\gcd(${c}, ${m}) = ${t}$ goes: $${s} \\times ${t} = ${n}$` : `The answer is ${n}`,
        `Encrypting twice with an affine cipher is one affine encryption with another key: piling up layers of the same linear map buys nothing`]);
    }],
  ]),
  skill('square-and-multiply', null, '3.3', [
    [1950, 150, (r) => {
      const [p, q] = sample(r, [11, 13, 17, 19, 23, 29, 31, 37, 41], 2).sort((x, y) => x - y), f = (p - 1) * (q - 1), e = pick(r, [7, 11, 13, 17, 19, 23, 29]); if (gcd(e, f) !== 1) return null; const d = inv(e, f), rs = sample(r, range(14, (i) => i + 2), 3), [x, y, z] = rs; if (gcd(x - y, y - z) !== 1 || Math.abs(x - y) === 1 || Math.abs(y - z) === 1 || Math.abs(x - z) === 1) return null;
      const D = rs.map((k) => d + k * f);
      return nums(`To blur its timing, a chip adds a fresh multiple of a fixed secret number $F$ to its secret exponent $d$ on every run, where $0 < d < F$. It leaks the whole exponent all the same. Three runs used ${D[0]}, ${D[1]} and ${D[2]}. The multiples differ and leave no common factor except $F$ itself. Find $F$ and $d$.`, [['F', f], ['d', d]], [
        `Each exponent is $d + k_i F$, so $d$ drops out of the differences: ${Math.abs(D[0] - D[1])} and ${Math.abs(D[1] - D[2])}`,
        `Both are multiples of $F$. Their gcd is ${f}, so $F = ${f}$`,
        `$${D[0]} \\bmod ${f} = ${d}$, which is $d$`,
        `Here $F = \\varphi(n)$ for an RSA key. Blinding hides which bits belong to $d$ from an attacker who sees an average over many runs. It is no help if one run gives up every bit, since $d + k\\varphi(n)$ decrypts exactly as well as $d$`]);
    }],
  ]),
];
export const lessons = { inverses: '3', 'units-zero-divisors': '3', 'linear-congruences': '3.2', 'modular-powers': '3.3', 'square-and-multiply': '3.3', 'balanced-residues': '3.1', 'congruence-proofs': '3.1', affine: '3.4' };
