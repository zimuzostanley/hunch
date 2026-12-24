// Chapter 30: remainders, combinations, dividing on a clock, the Chinese remainder theorem, powers, RSA and prime tests.
import { PUT, S, bin, comma, fixed, flawed, gcd, int, isPrime, neg, num, nums, oneOf, pick, pickOf, powmod, proof, range, round, sample, shuffle, table, tc } from './b-lib.js';

const PR = range(3, 97).filter(isPrime), P2 = range(7, 330).filter(isPrime), md = (a, n) => ((a % n) + n) % n, inv = (a, n) => range(1, n - 1).find((x) => (a * x) % n === 1) ?? 1, pm = (x) => (x < 0 ? `(${neg(x)})` : `${x}`);
const factors = (n) => { const out = []; for (let p = 2; p * p <= n; p++) { let k = 0; while (n % p === 0) { n /= p; k++; } if (k) out.push([p, k]); } if (n > 1) out.push([n, 1]); return out; };

// ---------- Remainders
const below = (r) => { const n = int(r, 3, 40), a = int(r, 5, 600), q = Math.floor(-a / n), m = md(-a, n); if (!m) return null;
  return nums(`Write −${a} as $q \\cdot ${n} + r$ with a whole number q and $0 \\le r < ${n}$. What are q and r?`, [['q', q], ['r', m]], [`The remainder must not be negative. So go down to the nearest multiple of ${n} below −${a}.`, `That is ${neg(q)} · ${n} = ${neg(q * n)}, and −${a} lies ${m} above it.`, `So q = ${neg(q)} and r = ${m}. Rounding q towards 0 would give the remainder ${neg(m - n)}, as some programming languages do.`]); };
const FIB = [0, 1]; for (let i = 2; i < 40; i++) FIB.push(FIB[i - 1] + FIB[i - 2]);
const worst = (r) => { const k = int(r, 3, 14), g = int(r, 1, 250), a = g * FIB[k + 2], b = g * FIB[k + 1];
  return nums(`Euclid(a, b) with a > b > 0 needs ${k} divisions with remainder, and its result is ${g}. How small can a be? And which b goes with it?`, [['a', a], ['b', b]], [`Go backwards from the end, (${g}, 0). To stay small, each quotient should be as small as possible.`, `The last quotient must be at least 2, since the larger number comes first. All others can be 1. So from (x, y) we go back to (x + y, x).`, `This gives ${range(1, Math.min(k + 1, 6)).map((i) => comma(g * FIB[i + 1])).join(', ')}, and so on: each number is the sum of the two before it.`, `After ${k} divisions we are at (${comma(a)}, ${comma(b)}), ${g === 1 ? 'two' : `${g} times two`} neighbouring Fibonacci numbers. They grow by a factor of about 1.6, so Euclid needs few steps even for huge numbers.`]); };
const sameDivisors = (r) => { const b = int(r, 12, 300), q = int(r, 1, 9), rest = int(r, 1, b - 1), a = q * b + rest;
  return proof(PUT, `${comma(a)} = ${q} · ${b} + ${rest}. So gcd(${comma(a)}, ${b}) = gcd(${b}, ${rest}).`, [
    [`If d divides ${comma(a)} and ${b}, then d divides ${comma(a)} − ${q} · ${b} = ${rest}.`, []],
    [`So each common divisor of the first pair is one of the second pair.`, [0]],
    [`If d divides ${b} and ${rest}, then d divides ${q} · ${b} + ${rest} = ${comma(a)}.`, []],
    [`So each common divisor of the second pair is one of the first pair.`, [2]],
    ['The two pairs have the same common divisors, so also the same greatest one.', [1, 3]],
  ], ['Show that nothing is lost and nothing is added when the pair is exchanged.', 'Nobody has to know the divisors. That is why Euclid gets by without factoring.'], { data: { a, b } }); };
const smallest = (r) => { const g = int(r, 2, 30), a = g * int(r, 3, 40), b = g * int(r, 3, 40); if (a === b) return null; const G = gcd(a, b);
  return proof(PUT, `Of all positive numbers of the form ${a}x + ${b}y, with whole x and y, let d be the smallest. Then d = gcd(${a}, ${b}) = ${G}.`, [
    [`Divide with remainder: ${a} = qd + r with 0 ≤ r < d.`, []],
    [`Then r = ${a} − qd is of the form ${a}x + ${b}y as well.`, [0]],
    ['As d was the smallest positive one, r must be 0. So d divides ' + a + '.', [1]],
    [`In the same way d divides ${b}. So d is a common divisor, and d ≤ ${G}.`, [2]],
    [`${G} divides ${a} and ${b}, so it divides every number of this form, d too. So ${G} ≤ d.`, []],
    [`So d = ${G}.`, [3, 4]],
  ], ['Show that d is a common divisor, and that no common divisor is larger.', 'So the greatest common divisor can always be put together from the two numbers. That is Bézout’s identity.'], { data: { a, b } }); };

// ---------- Combinations
const nextLine = (r) => { const a = int(r, 60, 900), b = int(r, 20, a - 5); let R = [[a, 1, 0], [b, 0, 1]]; while (R.at(-1)[0]) { const [p, q] = R.slice(-2), k = Math.floor(p[0] / q[0]); R.push(p.map((x, i) => x - k * q[i])); } R = R.slice(0, -1); if (R.length < 5) return null; const n = int(r, 3, R.length - 2), [p, q, t] = [R[n - 1], R[n], R[n + 1]], k = Math.floor(p[0] / q[0]);
  return nums(`Extended Euclid for a = ${a} and b = ${b}. Each row holds a number and says how to get it: number = x · a + y · b. Find the next row.`, [['Number', t[0]], ['x', t[1]], ['y', t[2]]], [`${p[0]} = ${k} · ${q[0]} + ${t[0]}. So the next row is the last but one less ${k === 1 ? '' : `${k} times `}the last.`, `Number: ${p[0]} − ${k} · ${q[0]} = ${t[0]}.`, `x: ${neg(p[1])} − ${k} · ${pm(q[1])} = ${neg(t[1])}. y: ${neg(p[2])} − ${k} · ${pm(q[2])} = ${neg(t[2])}.`, `Check: ${neg(t[1])} · ${a} + ${pm(t[2])} · ${b} = ${t[0]}.`], table(['number', 'x', 'y'], R.slice(0, n + 1).map((x) => x.map(neg)))); };
const paying = (r) => { const g = int(r, 2, 12), p = int(r, 2, 15), q = int(r, 2, 15), a = g * p, b = g * q, N = int(r, 50, 990); if (p === q || gcd(p, q) !== 1) return null;
  return nums(`There are only notes of ${a} and of ${b}, as many as you like, and both sides can give change with them. What is the smallest amount that can be paid? And how many of the amounts from 1 to ${N} can be paid?`, [['Smallest', g], ['How many', Math.floor(N / g)]], [`Every payment is ${a}x + ${b}y with whole x and y, also negative ones. So it is a multiple of gcd(${a}, ${b}) = ${g}.`, `And ${g} itself can be paid: extended Euclid finds x and y for it. So every multiple of ${g} can be paid.`, `Up to ${N} there are ${N} / ${g}, rounded down: ${Math.floor(N / g)}.`]); };
const family = (r) => { const g = int(r, 1, 9), p = int(r, 5, 40), q = int(r, 5, 40); if (gcd(p, q) !== 1 || p === q) return null; const a = g * p, b = g * q, x = md(inv(md(p, q), q), q), y = (1 - p * x) / q, t = nz(r, -3, 3), X0 = x + t * q, Y0 = y - t * p; if (!Number.isInteger(y) || X0 === x) return null;
  return nums(`$${a}x + ${b}y = ${g}$ has the solution x = ${neg(X0)}, y = ${neg(Y0)}. There are more solutions in whole numbers. Find the one with the smallest positive x.`, [['x', x], ['y', y]], [`If x grows by s and y falls by t, the sum stays the same as long as ${a}s = ${b}t.`, `Divided by ${g}: ${p}s = ${q}t. The smallest step is s = ${q}, t = ${p}.`, `So x can be changed by multiples of ${q}: from ${neg(X0)} to ${x}. Then y goes from ${neg(Y0)} to ${neg(y)}.`, `Check: ${a} · ${x} ${y < 0 ? '−' : '+'} ${b} · ${Math.abs(y)} = ${g}.`]); };
function nz(r, lo, hi) { let x = 0; while (!x) x = int(r, lo, hi); return x; }

// ---------- Dividing
const cancelIt = (r) => { const g = int(r, 1, 15), n = g * int(r, 3, 30), k = g * int(r, 2, 20), G = gcd(n, k); if (k >= n || (G === 1 && r() < 0.7)) return null;
  return nums(`x and y are whole numbers with $${k}x \\equiv ${k}y \\pmod{${n}}$. What is the largest m for which $x \\equiv y \\pmod{m}$ is then certain? And if x is given, how many y from 0 to ${n - 1} are possible?`, [['m', n / G], ['How many y', G]], [`The equation says that ${n} divides ${k}(x − y). ${G > 1 ? `Both ${n} and ${k} contain the factor ${G}.` : `${n} and ${k} have no common factor.`}`, G > 1 ? `Take it out: ${n / G} divides ${k / G}(x − y). Now there is no common factor left, so ${n / G} divides x − y.` : `So ${n} divides x − y itself, and we may cancel.`, `So m = ${n / G}. On the clock with ${n} hours these are ${G} ${G === 1 ? 'place' : 'places'}, ${n / G} apart.`, 'Only a factor that has nothing in common with n may be cancelled freely.']); };
const units = (r) => { const n = int(r, 12, 1500), F = factors(n); if (F.length < 2 && !(F[0][1] > 1)) return null; let c = n; F.forEach(([p]) => { c = (c / p) * (p - 1); });
  return num(`How many of the numbers from 1 to ${comma(n)} have an inverse modulo ${comma(n)}?`, c, [`A number has an inverse just if it has no factor in common with ${comma(n)}.`, `$${tc(n)} = ${F.map(([p, k]) => (k > 1 ? `${p}^{${k}}` : p)).join(' \\cdot ')}$. So multiples of ${F.map(([p]) => p).join(', ')} are out.`, `Of every ${F[0][0]} numbers one is a multiple of ${F[0][0]}${F.length > 1 ? ', and in the same way for the others, independently' : ''}: ${comma(n)}${F.map(([p]) => ` · ${p - 1}/${p}`).join('')} = ${comma(c)}.`, 'This number is written φ(n). For a prime p it is p − 1.']); };
const hitsAll = (r) => { const n = int(r, 8, 200), a = int(r, 2, n - 1); if (gcd(a, n) !== 1 || isPrime(n)) return null;
  return flawed(r, `gcd(${a}, ${n}) = 1. So one of the numbers 1 · ${a}, 2 · ${a}, …, ${n - 1} · ${a} leaves the remainder 1 when divided by ${n}.`, [
    [`Take 0 ≤ i < j < ${n}, and suppose i · ${a} and j · ${a} leave the same remainder. Then ${n} divides (j − i) · ${a}.`],
    [`${n} has no factor in common with ${a}. So ${n} divides j − i.`, `${n} is larger than ${a}, so it can’t divide ${a}. So ${n} divides j − i.`, `Not dividing ${a} is not enough: ${n} is not prime, and part of it could be in each factor.`],
    [`But j − i lies between 1 and ${n - 1}, so that can’t be. All ${n} remainders are different.`],
    [`${n} different remainders and only ${n} possible ones: each occurs exactly once.`, `${n} different remainders and only ${n} possible ones: some occur, others don’t.`, 'If no two are equal, there are as many remainders as places, and none is left out.'],
    [`So 1 occurs, for some i · ${a}. As 0 · ${a} leaves 0, this i is not 0.`, `So 1 occurs, and it comes at i = 1, since 1 · ${a} is the first product.`, `1 · ${a} leaves ${a}, not 1. All one knows is that some i gives 1.`],
  ], ['The remainders come in increasing order.', `The number ${n} would have to be prime.`], { data: { n, a }, moral: 'So the inverse exists. To find it one uses extended Euclid, not this search.' }); };
const always = (r) => { if (r() < 0.5) { const bad = pick(r, range(30, 900).filter((x) => x % 2 && x % 3 && x % 5 && !isPrime(x))), good = sample(r, range(Math.max(7, bad - 50), bad + 50).filter(isPrime), 3), f = factors(bad), q = f[0][0];
    return pickOf(r, `Someone works out inverses modulo n by the formula $a^{n-2} \\bmod n$. ${pick(r, ['For which of these n does that go wrong for some a from 1 to n − 1?', 'For three of these n it is right for every a from 1 to n − 1. Which one is the exception?', 'Only one of these n makes it fail for some a from 1 to n − 1. Which?'])} (${shuffle(r, [bad, ...good]).join(', ')})`, `${bad}`, good.map(String), [`$a \\cdot a^{n-2} = a^{n-1}$. Fermat says that this leaves 1 if n is prime and does not divide a.`, `${good.slice(0, 2).join(', ')} and ${good[2]} are prime, so there the formula is safe.`, `${bad} = ${f.map(([x, k]) => Array(k).fill(x).join(' · ')).join(' · ')}. Take a = ${q}: it shares the factor ${q} with ${bad} and has no inverse at all.`, 'For other n the right exponent is φ(n) − 1, and only for a without a common factor. Extended Euclid always knows.']); }
  const p = pick(r, range(30, 900).filter(isPrime)), near = range(p - 40, p + 60).filter((x) => x > 8 && x % 2 && x % 3 && x % 5 && !isPrime(x)), more = range(p - 20, p + 20).filter((x) => x > 8 && x % 2 && !isPrime(x) && !near.includes(x)), w = [...sample(r, near, Math.min(2, near.length)), ...shuffle(r, more)].slice(0, 3);
  return pickOf(r, `Someone works out inverses modulo n by the formula $a^{n-2} \\bmod n$. ${pick(r, ['For which of these n is that right for every a from 1 to n − 1?', 'It gives the inverse of every a from 1 to n − 1 for just one of these n. Which one?', 'Only one of these n makes it right for all a from 1 to n − 1. Which?'])} (${shuffle(r, [p, ...w]).join(', ')})`, `${p}`, w.map(String), [`$a \\cdot a^{n-2} = a^{n-1}$. Fermat says that this leaves 1 if n is prime and does not divide a.`, `If n is not prime, take a prime factor of n as a: it has no inverse at all.`, `${w.map((x) => `${x} = ${factors(x).map(([q, k]) => Array(k).fill(q).join(' · ')).join(' · ')}`).join(', ')}. ${p} is prime.`, 'For other n the right exponent is φ(n) − 1, and only for a without a common factor. Extended Euclid always knows.']); };

// ---------- Addresses
const COP = (r, lo, hi) => { for (let t = 0; t < 50; t++) { const [a, b] = sample(r, range(lo, hi), 2); if (gcd(a, b) === 1) return [a, b]; } return [7, 9]; };
const switches = (r) => { const [m, n] = COP(r, 3, 16), N = m * n, e = range(1, N - 1).find((x) => x % m === 1 && x % n === 0), f = range(1, N - 1).find((x) => x % n === 1 && x % m === 0), a = int(r, 2, m - 1), b = int(r, 2, n - 1), x = (a * e + b * f) % N;
  return nums(`Find the number u from 0 to ${N - 1} that leaves 1 when divided by ${m} and 0 when divided by ${n}, and the number v that leaves 0 for ${m} and 1 for ${n}. Which x in the same range leaves ${a} for ${m} and ${b} for ${n}?`, [['u', e], ['v', f], ['x', x]], [`u is a multiple of ${n}: ${e / n} · ${n} = ${e} leaves 1 when divided by ${m}.`, `v is a multiple of ${m}: ${f / m} · ${m} = ${f} leaves 1 when divided by ${n}.`, `Then ${a}u + ${b}v leaves ${a} for ${m} and ${b} for ${n}: ${a} · ${e} + ${b} · ${f} = ${a * e + b * f}.`, `Drop multiples of ${N}: ${x}. Once u and v are known, every pair of remainders costs just this one line.`]); };
const address = (r) => { const [m, n] = COP(r, 5, 60), N = m * n;
  return proof(PUT, `${m} and ${n} have no common factor. Then every pair of remainders (for ${m} and for ${n}) belongs to exactly one number from 0 to ${comma(N - 1)}.`, [
    [`Suppose two of these numbers have the same pair of remainders. Then ${m} and ${n} both divide their difference.`, []],
    [`As ${m} and ${n} have no common factor, ${comma(N)} divides the difference too.`, [0]],
    [`But the difference is below ${comma(N)}, so it is 0. No two numbers share a pair.`, [1]],
    [`There are ${m} · ${n} = ${comma(N)} pairs, and ${comma(N)} numbers.`, []],
    ['So the numbers use up all the pairs, each exactly once.', [2, 3]],
  ], ['First show that no pair is used twice. Then count.', 'So a number and its pair of remainders say the same. One may calculate with whichever is easier.'], { data: { m, n } }); };
const bothDivide = (r) => { const [m, n] = COP(r, 5, 60); let x = inv(m % n, n), y = (1 - m * x) / n; if ((m * x) % n !== 1 || y === 0) return null; y = -y;
  return proof(PUT, `If D is a multiple of ${m} and of ${n}, then D is a multiple of ${m} · ${n} = ${comma(m * n)}.`, [
    [`${m} and ${n} have no common factor, and extended Euclid finds ${x} · ${m} − ${y} · ${n} = 1.`, []],
    [`Multiply by D: ${x} · ${m} · D − ${y} · ${n} · D = D.`, [0]],
    [`${n} divides D, so ${comma(m * n)} divides ${m} · D.`, []],
    [`${m} divides D, so ${comma(m * n)} divides ${n} · D.`, []],
    [`So ${comma(m * n)} divides both terms on the left, and so it divides D.`, [1, 2, 3]],
  ], ['Write 1 with the two numbers, then multiply by D.', 'With a common factor this fails: 12 is a multiple of 4 and of 6, but not of 24.'], { data: { m, n } }); };
const oneRoots = (r) => { const k = int(r, 2, 5), P = sample(r, PR.filter((p) => p < [60, 60, 40, 24][k - 2]), k).sort((a, b) => a - b), n = P.reduce((a, b) => a * b, 1), c = r() < 0.6, res = int(r, 2, 12), sq = res * res, t = c ? sq : 1, Z = P.filter((p) => t % p === 0), two = k - Z.length; if (t >= n || (two === 3 && r() < 0.2)) return null;
  return num(`$${tc(n)} = ${P.join(' \\cdot ')}$. How many numbers x from 0 to ${comma(n - 1)} satisfy $x^2 \\equiv ${t} \\pmod{${tc(n)}}$?`, 2 ** two, [`By the Chinese remainder theorem x is known once its remainder for each of the ${k} primes is known. And the equation holds if it holds for each prime.`, `Modulo a prime p: p divides (x − ${c ? res : 1})(x + ${c ? res : 1}), so it divides one of the two. That gives 2 remainders${Z.length ? `, but only if p doesn’t divide ${res}. Modulo ${Z.join(' and ')} both are 0, so there is just 1.` : ', and never more.'}`, `Choose one of 2 for each of ${two} ${two === 1 ? 'prime' : 'primes'}: $2^{${two}} = ${2 ** two}$.`, 'A prime has only two square roots of 1. A number with several prime factors has more, and prime tests look out for them.'], { data: { P } }); };

// ---------- Powers
const midway = (r) => { const t = int(r, 7, 12), b = int(r, 2 ** (t - 1), 2 ** t - 1), B = bin(b), k = int(r, 3, t - 2), so = parseInt(B.slice(0, k), 2), rest = B.slice(k), left = rest.length + [...rest].filter((x) => x === '1').length;
  return nums(`$a^{${b}} \\bmod n$ is worked out by reading the bits of ${comma(b)} = ${B} (binary) from the left: for every bit square r, and if the bit is 1, multiply by a as well. After ${k} bits, r is a power of a (modulo n). Which exponent? And how many multiplications are still to come, with the squarings?`, [['Exponent', so], ['Still to come', left]], [`The bits read so far, ${B.slice(0, k)}, make the number ${so}. And r is always a to the power of the number read so far.`, `Squaring doubles the exponent: it adds a 0 at the end. Multiplying by a turns it into a 1.`, `Left are ${rest}: ${rest.length} squarings and ${left - rest.length} ${left - rest.length === 1 ? 'multiplication' : 'multiplications'} by a, together ${left}.`]); };
const cubes = (r) => { const t = int(r, 2, 90), k = int(r, 2, 6), parts = int(r, 2, 4);
  return nums(`A power modulo n, with an exponent as long as n, takes time in proportion to the cube of n’s length. Here it is ${comma(t * parts * parts)} ms. How long with numbers ${k} times as long? And how long here if n is the product of ${parts} equally long primes, and we work modulo each of them in turn? (Joining the results takes no time.)`, [[`${k} times as long (ms)`, t * parts * parts * k ** 3], ['Prime by prime (ms)', t]], [`Why the cube? With schoolbook multiplication, there are about as many multiplications as digits in the exponent, and each costs the square of the length.`, `${k} times as long: $${k}^3 = ${k ** 3}$ times the time, ${comma(t * parts * parts * k ** 3)} ms.`, `Each prime has 1/${parts} of the length, and the exponent can be cut to that length by Fermat. So one power takes $1/${parts ** 3}$ of the time.`, `${parts} of them take ${parts}/${parts ** 3} = 1/${parts * parts} of ${comma(t * parts * parts)} ms: ${t} ms. The Chinese remainder theorem joins them.`]); };
const fermat = (r) => { const p = pick(r, range(7, 400).filter(isPrime)), a = int(r, 2, p - 1);
  return proof(PUT, `${p} is prime and doesn’t divide ${a}. Then ${a} to the power ${p - 1} leaves 1 when divided by ${p}.`, [
    [`No two of the numbers 1 · ${a}, 2 · ${a}, …, ${p - 1} · ${a} leave the same remainder, and none leaves 0.`, []],
    [`So their remainders are the numbers 1, 2, …, ${p - 1} in some order.`, [0]],
    [`Multiply them all. On the left stands ${a} to the power ${p - 1} times 1 · 2 · … · ${p - 1}, on the right just 1 · 2 · … · ${p - 1}.`, [1]],
    [`${p} is prime, so it doesn’t divide 1 · 2 · … · ${p - 1}. This factor may be cancelled.`, []],
    [`What is left says that ${a} to the power ${p - 1} leaves 1.`, [2, 3]],
  ], ['Multiplying by a only shuffles the remainders. What does that say about their product?', 'This is Fermat’s little theorem.'], { data: { p, a } }); };
const cycle = (r) => { const p = pick(r, range(11, 200).filter(isPrime)), a = int(r, 2, p - 2); let k = 1, x = a; while (x !== 1) { x = (x * a) % p; k++; } if (k > p - 2) return null;
  return proof(PUT, `Modulo ${p}, the powers of ${a} reach 1 for the first time at the exponent ${k}. If the exponent m gives 1 as well, then ${k} divides m.`, [
    [`Divide with remainder: m = ${k}q + r with 0 ≤ r < ${k}.`, []],
    [`So the power with exponent m is the q-th power of the one with ${k}, times the one with r.`, [0]],
    ['The first factor is 1 and the whole is 1. So the exponent r gives 1 too.', [1]],
    [`${k} was the first positive exponent to give 1, and r is smaller. So r = 0, and ${k} divides m.`, [2]],
    [`By Fermat the exponent ${p - 1} gives 1 as well. So ${k} divides ${p - 1}: ${p - 1} = ${(p - 1) / k} · ${k}.`, [3]],
  ], ['Take away whole rounds, and look at what is left.', 'The powers go round in a circle, and p − 1 is always a whole number of rounds.'], { data: { p, a } }); };

// ---------- RSA
const crack = (r) => { const [p, q] = sample(r, P2, 2).sort((a, b) => a - b), n = p * q, f = (p - 1) * (q - 1), s = p + q;
  return nums(`For an RSA key with $n = ${tc(n)}$ somebody has let slip that $\\varphi(n) = ${tc(f)}$. Which two primes, smaller one first, multiply to n?`, [['Smaller', p], ['Larger', q]], [`$\\varphi(n) = (p-1)(q-1) = n - (p + q) + 1$.`, `So $p + q = ${tc(n)} - ${tc(f)} + 1 = ${s}$.`, `$(q - p)^2 = (p+q)^2 - 4n = ${tc(s * s)} - ${tc(4 * n)} = ${tc((q - p) ** 2)}$, so $q - p = ${q - p}$.`, `Half of ${s} ± ${q - p} gives ${p} and ${q}. So whoever knows φ(n) knows everything.`]); };
const disguise = (r) => { const [p, q] = sample(r, PR.filter((x) => x > 4 && x < 40), 2), n = p * q, f = (p - 1) * (q - 1), e = pick(r, [3, 5, 7, 11, 13]), s = int(r, 2, 9), m = int(r, 11, n - 2); if (gcd(e, f) !== 1 || gcd(s, n) !== 1 || n < 60) return null; const x = (m * s) % n; if (x === m) return null;
  return num(`Eve has caught an RSA message $c = m^{${e}} \\bmod ${n}$, but doesn’t know m. She sends the owner of the key $${s}^{${e}} \\cdot c \\bmod ${n}$ in its place. He decrypts it, finds the number ${x}, takes it for nonsense and shows it to her. What is m?`, m, [`$${s}^{${e}} \\cdot m^{${e}} = (${s}m)^{${e}}$. So he has decrypted ${s}m, and $${s}m \\equiv ${x} \\pmod{${n}}$.`, `The inverse of ${s} modulo ${n} is ${inv(s, n)}, since ${s} · ${inv(s, n)} = ${s * inv(s, n)}.`, `$m \\equiv ${inv(s, n)} \\cdot ${x} = ${tc(inv(s, n) * x)} \\equiv ${m}$.`, 'This is why real systems add random padding: a changed message must be recognised as one.'], { data: { p, q } }); };
const rsaWorks = (r) => { const [p, q] = sample(r, PR.filter((x) => x > 4), 2), f = (p - 1) * (q - 1), e = pick(r, PR.filter((x) => gcd(x, f) === 1 && x < f)); if (!e) return null; const d = inv(e % f, f); if (e * d % f !== 1) return null; const n = p * q;
  return proof(PUT, `n = ${p} · ${q} = ${comma(n)}, e = ${e} and d = ${comma(d)}, so that e · d leaves 1 when divided by ${p - 1} · ${q - 1}. Then for every m from 0 to ${comma(n - 1)}, m to the power e · d leaves m when divided by n.`, [
    [`e · d is 1 plus a multiple of ${p - 1}, and also 1 plus a multiple of ${q - 1}.`, []],
    [`If ${p} doesn’t divide m, then by Fermat m to the power ${p - 1} leaves 1. So m to the power e · d leaves the same as m.`, [0]],
    [`If ${p} divides m, then m and its power both leave 0.`, []],
    [`So in any case ${p} divides the difference of the two numbers. By the same argument ${q} does.`, [1, 2]],
    [`${p} and ${q} are different primes, so ${comma(n)} divides the difference as well.`, [3]],
  ], ['Work with each prime on its own, then put the two together.', 'No condition on m is needed, though it is often stated. The case in which a prime divides m is easy.'], { data: { p, q, e } }); };
const phiHard = (r) => { const [p, q] = sample(r, P2, 2), n = p * q, f = (p - 1) * (q - 1);
  return proof(PUT, `n = ${comma(n)} is the product of two different primes p and q. Whoever learns that φ(n) = ${comma(f)} can quickly factor n.`, [
    ['φ(n) = (p − 1)(q − 1) = n − (p + q) + 1.', []],
    [`So p + q = ${comma(n)} − ${comma(f)} + 1 = ${p + q} is known.`, [0]],
    [`The square of p − q is the square of p + q, less 4n. So p − q is known up to its sign.`, [1]],
    ['Half the sum plus or minus half the difference gives p and q.', [1, 2]],
    ['So finding φ(n) is no easier than factoring n.', [3]],
  ], ['What does φ(n) say about the sum of the two primes?', 'So keeping φ(n) secret is just as important as keeping the primes secret.'], { data: { p, q } }); };

/** Decrypting with the two primes on their own, then joining. */
const twoHalves = (r) => { const [p, q] = sample(r, PR.filter((x) => x > 6 && x < 32), 2), n = p * q, f = (p - 1) * (q - 1), e = pick(r, [3, 5, 7, 11, 13, 17]); if (gcd(e, f) !== 1) return null; const d = inv(e, f), a = d % (p - 1), b = d % (q - 1), c = int(r, 12, n - 2), m = powmod(c, d, n), x = m % p, y = m % q; if (a < 2 || b < 2 || a > 13 || b > 13 || d < 25 || gcd(c, n) !== 1 || c % p < 2 || c % q < 2 || m < 12 || x < 2 || y < 2) return null; const u = inv(q % p, p), t = md((x - y) * u, p);
  return nums(`An RSA key has n = ${p} · ${q} = ${n} and the secret exponent d = ${d}. The message c = ${c} comes in, and $m = c^{${d}} \\bmod ${n}$ is wanted. Work with each prime on its own. What does m leave when divided by ${p}? By ${q}? And what is m?`, [[`For ${p}`, x], [`For ${q}`, y], ['m', m]], [`By Fermat the exponent only counts modulo ${p - 1} for ${p}, and modulo ${q - 1} for ${q}. So ${d} becomes ${a} and ${b}.`, `${c} leaves ${c % p} for ${p}, and $${c % p}^{${a}}$ leaves ${x}. It leaves ${c % q} for ${q}, and $${c % q}^{${b}}$ leaves ${y}.`, `The inverse of ${q} modulo ${p} is ${u}. So m = ${y} + ${q} · t, where t is ${u} · (${x} − ${y}) modulo ${p}, that is ${t}. This gives ${m}.`, 'The primes are half as long as n, and so are the new exponents. A power takes time like the cube of the length: 1/8 for each prime, 1/4 for both. So real systems decrypt about four times as fast this way.'], { data: { d } }); };

// ---------- Prime tests
const chain = (a, n) => { let u = n - 1, s = 0; while (u % 2 === 0) { u /= 2; s++; } const L = [powmod(a, u, n)]; for (let i = 0; i < s; i++) L.push((L.at(-1) * L.at(-1)) % n); return { u, s, L }; };
const kindOf = (L, n) => (L.at(-1) !== 1 ? 0 : L[0] === 1 || L.includes(n - 1) ? 2 : 1);
const VERDICTS = ['Composite: the last number isn’t 1', 'Composite: 1 has a strange square root', 'n passes this round, no more is known', 'n is prime, and that is now certain'];
/** The first composite that passes with a = 2 is 2,047. When the question says so, passing with a = 2 is a proof; passing with another a is not. */
const verdict = (r) => { const want = pick(r, [0, 0, 1, 1, 2, 2, 3]), told = want === 3 || r() < 0.4, two = want === 3 || (want === 0 && told && r() < 0.5); for (let t = 0; t < 400; t++) { const n = 2 * int(r, 30, 900) + 1; if (n % 3 === 0 && want !== 1) continue; if (want > 1 && r() < 0.85 && !isPrime(n)) continue; const a = two ? 2 : int(r, 3, n - 2), { u, s, L } = chain(a, n); if (s < 2 || s > 6 || kindOf(L, n) !== Math.min(want, 2)) continue; const at = L.indexOf(1);
  return fixed(`Is n = ${n} prime? $n - 1 = ${2 ** s} \\cdot ${u}$. With a = ${a}, start with $a^{${u}} \\bmod n$ and square ${s} times: ${L.join(', ')}. ${told ? 'It is known that no composite number below 2,047 passes with a = 2. ' : ''}What does that show?`, VERDICTS, want, want === 3 ? [`${L[0] === 1 ? 'The list starts with 1, and then only ones follow' : `The 1 comes from ${n - 1}, which is −1`}. So n passes with a = 2.`, `${n} is below 2,047, and no composite number that small passes with a = 2. So n is prime, and that is a proof.`, 'For small numbers such lists of exceptions are known. For large ones a round leaves some doubt.'] : want === 0 ? [`The last number is $a^{n-1}$ modulo n. For a prime it would be 1.`, 'It isn’t, so n is composite, though we have no factor.'] : want === 1 ? [`The square of ${L[at - 1]} leaves 1. But modulo a prime only 1 and −1, that is ${n - 1}, have the square 1.`, `${L[at - 1]} is neither. So n is composite.`, 'The plain Fermat test sees only the last number, a 1, and would be satisfied.'] : [L[0] === 1 ? 'The list starts with 1, and then only ones follow. That happens with primes.' : `The 1 comes from ${n - 1}, which is −1. That is just what happens with a prime.`, `So this a proves nothing against n. A composite n slips through for at most one a in four.${told ? ` What is known about a = 2 says nothing about a = ${a}.` : ''}`, 'So try more numbers a. The doubt gets as small as we like.']); } return null; };
const rounds = (r) => { const k = int(r, 6, 60), d = int(r, 5, 60) * 10, m = Math.ceil(k / Math.log10(4)), t = (d * Math.log(10)) / 2; if (Math.abs(k / Math.log10(4) - Math.round(k / Math.log10(4))) < 1e-6) return null;
  return nums(`One round of Miller and Rabin’s test misses a composite number with chance at most 1/4, whatever the number. How many rounds bring that below $10^{-${k}}$? We look for a prime near $10^{${d}}$, trying random odd numbers. About 1 number in $\\ln 10^{${d}}$ is prime there. How many odd ones must we expect to try?`, [['Rounds', m], ['Odd numbers', t, 1]], [`We need $4^m > 10^{${k}}$, so $m > ${k} / \\log_{10} 4 \\approx ${round(k / Math.log10(4), 2)}$: ${m} rounds.`, `$\\ln 10^{${d}} = ${d} \\cdot 2.3026 \\approx ${round(d * Math.log(10), 1)}$. Among odd numbers primes are twice as frequent, so about 1 in ${round(t, 1)}.`, 'So we try about that many numbers on average. Most fall in the very first round.']); };
const CAR = [[3, 11, 17], [5, 13, 17], [7, 13, 19], [5, 17, 29], [7, 13, 31], [7, 23, 41], [7, 19, 67], [5, 29, 73], [7, 31, 73], [13, 37, 61], [7, 11, 13, 41], [7, 73, 103], [3, 5, 47, 89]].filter((P) => { const n = P.reduce((a, b) => a * b, 1); return P.every((p) => (n - 1) % (p - 1) === 0); });
const carmichael = (r) => { const P = pick(r, CAR), n = P.reduce((a, b) => a * b, 1), a = int(r, 2, 400), N = comma(n), M = comma(n - 1), W = (L) => `${L.slice(0, -1).join(', ')} and ${L.at(-1)}`; if (gcd(a, n) !== 1) return null;
  return flawed(r, `n = ${N} = ${P.join(' · ')} is not prime, and yet a = ${a} to the power n − 1 leaves 1 when divided by n.`, [
    [`Fermat’s theorem, for each of the primes ${W(P)}: the exponents ${W(P.map((p) => p - 1))} give 1.`],
    [`n − 1 = ${M} is a multiple of each of ${W(P.map((p) => p - 1))}.`, `n − 1 = ${M} is a multiple of each of ${W(P)}.`, 'A number and the next one share no factor. What counts is the exponent p − 1.'],
    [`So for each of the primes, a to the power n − 1 leaves 1.`],
    [`The primes are different and divide the difference to 1, so their product n does too.`, `The primes are different and divide the difference to 1, so their sum does too.`, 'Different primes that divide a number can be multiplied together, not added.'],
    [`So with this a the Fermat test doesn’t notice that n is composite.`, `So with this a the Fermat test proves that n is prime.`, 'The test may only say “composite” for certain. A 1 at the end is no proof of anything.'],
  ], [`Fermat’s theorem holds only for a < ${P[0]}.`, 'The test has to use a prime number for a.'], { data: { n, a }, moral: 'Such n are called Carmichael numbers. They are the reason for watching the squares on the way, too.' }); };
const twoRoots = (r) => { const p = pick(r, range(11, 3000).filter(isPrime));
  return proof(PUT, `Modulo the prime ${comma(p)} only 1 and ${comma(p - 1)} have the square 1.`, [
    [`Let x² leave 1 when divided by ${comma(p)}. Then ${comma(p)} divides x² − 1.`, []],
    ['x² − 1 = (x − 1)(x + 1).', []],
    [`${comma(p)} is prime. So if it divides a product, it divides one of the factors.`, []],
    [`So ${comma(p)} divides x − 1 or x + 1.`, [0, 1, 2]],
    [`So x leaves 1 or ${comma(p - 1)}.`, [3]],
  ], ['Write the difference as a product.', 'For a composite number the third line is false. Then there can be other square roots of 1.'], { data: { p } }); };
const splits = (r) => { const [p, q] = sample(r, P2, 2), n = p * q, x = range(2, n - 2).find((z) => (z * z) % n === 1); if (!x) return null; const g = gcd(x - 1, n);
  return proof(PUT, `The square of ${comma(x)} leaves 1 when divided by n = ${comma(n)}, but ${comma(x)} is neither 1 nor n − 1. Then gcd(${comma(x - 1)}, n) is a factor of n, neither 1 nor n.`, [
    [`n divides the square of ${comma(x)}, less 1. That is ${comma(x - 1)} · ${comma(x + 1)}.`, []],
    [`n doesn’t divide ${comma(x - 1)}, for that lies between 0 and n. So the gcd isn’t n.`, []],
    [`If gcd(${comma(x - 1)}, n) were 1, n would have to divide ${comma(x + 1)}.`, [0]],
    [`But ${comma(x + 1)} is smaller than n and not 0. So the gcd isn’t 1.`, [2]],
    [`So the gcd is a true factor of n: it is ${g}.`, [1, 3]],
  ], ['The gcd can go wrong in two ways. Rule out both.', 'So a strange square root of 1 not only shows that n is composite, it even gives a factor.'], { data: { p, q } }); };

export default [30, 'Number-theoretic algorithms',
  S('common-divisors', 'Why Euclid is right and quick', '30.1', [1150, 50, below], [1500, 100, oneOf(sameDivisors, smallest)], [1650, 110, worst]),
  S('combinations', 'Putting numbers together', '30.2', [1350, 90, nextLine], [1450, 70, paying], [1600, 100, family]),
  S('clock-division', 'Dividing on a clock', '30.3', [1400, 80, units], [1550, 90, cancelIt], [1650, 90, always], [1750, 110, hitsAll]),
  S('two-remainders', 'A number and its remainders', '30.4', [1500, 120, switches], [1600, 100, oneOf(address, bothDivide)], [1750, 80, oneRoots]),
  S('squaring-up', 'Powers bit by bit', '30.5', [1350, 80, midway], [1550, 90, cubes]),
  S('round-the-clock', 'Why powers come back to 1', '30.6', [1700, 110, oneOf(fermat, cycle)]),
  S('rsa-reasoning', 'Locks made of primes', '30.7', [1600, 110, crack], [1750, 120, disguise], [1850, 120, oneOf(rsaWorks, phiHard)], [1950, 240, twoHalves]),
  S('prime-tests', 'What a prime test proves', '30.8', [1500, 80, verdict], [1600, 100, rounds], [1750, 110, carmichael], [1850, 110, oneOf(twoRoots, splits)]),
];
