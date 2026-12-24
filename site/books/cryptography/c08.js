// Chapter 8, the deeper pass: negligible functions, advantage, what one-way means, which way a reduction runs.
import { Fl, Or, S, genRoot, int, inv, mod, num, nums, pick, primes, pw, range, round, shuffle, skill, tick } from './lib.js';

const PAIRS = [
  ['Diffie-Hellman key agreement', 'the computational Diffie-Hellman problem', 'a pair $g^a, g^b$'],
  ['Rabin decryption', 'factoring', 'a modulus $N$'],
  ['the signature scheme', 'the discrete logarithm problem', 'a value $g^x$'],
  ['the encryption scheme', 'the decisional Diffie-Hellman problem', 'a triple of group elements'],
  ['the commitment scheme', 'the discrete logarithm problem', 'a value $g^x$'],
  ['the padded RSA scheme', 'the RSA problem', 'a value $x^e \\bmod N$'],
  ['the hash-based signature', 'finding a preimage of the hash', 'a digest'],
  ['the identification protocol', 'factoring', 'a modulus $N$'],
];

export default [
  skill('effort-in-bits', 'Effort is measured in bits of input', 8, [
    [1250, 50, (r) => {
      const b = 2 * int(r, 16, 500), d = 2 * int(r, 1, 60), kind = pick(r, ['trial', 'sqm']);
      if (kind === 'trial') return num(`Trial division factors $N$ by trying every divisor up to $\\sqrt{N}$. If $N$ grows from ${b} bits to ${b + d} bits, the work is multiplied by $2^x$. What is $x$?`, d / 2, [`A ${b}-bit $N$ is about $2^{${b}}$, so $\\sqrt{N} \\approx 2^{${b / 2}}$ trial divisions`, `At ${b + d} bits it is $2^{${(b + d) / 2}}$: a factor of $2^{${d / 2}}$`, `The cost is exponential in the length of the input, which is the yardstick. Writing $N$ down grew by only ${d} bits`]);
      return num(`Square-and-multiply raises to a ${b}-bit exponent with about ${b} squarings. Brute-force search for that exponent tries up to $2^{${b}}$ candidates. If the exponent grows by ${d} bits, the honest work grows by ${d} squarings and the search is multiplied by $2^x$. What is $x$?`, d, [`Each extra bit doubles the number of candidate exponents`, `${d} extra bits: $2^{${d}}$ times the search`, `Polynomial for the user, exponential for the attacker: this gap is the whole bargain`]);
    }],
  ]),
  skill('negligible', 'Negligible or noticeable', 8, [
    [1300, 70, (r) => {
      const c = int(r, 2, 60), k = int(r, 2, 9), d = int(r, 2, 30), t = int(r, 40, 200), st = [];
      st.push(S(`$2^{-n/${k}}$`, 1, `Still exponentially small: it drops below every $1/n^c$.`, 'exp'));
      st.push(S(`$1/n^{${c}}$`, 0, `It is an inverse polynomial, so it never drops below $1/n^{${c + 1}}$.`, 'poly'));
      st.push(S(`$2^{-\\sqrt{n}}$`, 1, `$\\sqrt{n}$ outgrows $c\\log_2 n$ for every $c$.`, 'sqrt'));
      st.push(S(`$n^{-\\log_2 n}$`, 1, `Its logarithm is $-(\\log_2 n)^2$, below $-c\\log_2 n$ once $\\log_2 n > c$.`, 'quasi'));
      st.push(S(`$2^{-n} + 1/n^{${c}}$`, 0, `The polynomial term keeps it above $1/n^{${c}}$ for ever.`, 'sum'));
      st.push(S(`$n^{${d}}/2^{n}$`, 1, `A polynomial times a negligible function is negligible.`, 'ratio'));
      st.push(S(`$2^{-${d}\\log_2 n}$`, 0, `That is just $1/n^{${d}}$ written differently.`, 'log'));
      st.push(S(`$2^{-${t}}$ for every $n$`, 0, `A constant never drops below $1/n^c$ once $n^c > 2^{${t}}$. Negligible is a property of a function of $n$, not of one small number.`, 'const'));
      st.push(S(`$${d}n^{${k}} \\cdot 2^{-n/${k}}$`, 1, `A polynomial times a negligible function is negligible.`, 'polyexp'));
      st.push(S(`$1/(${c}n^{${k}} + ${d}n)$`, 0, `It is at least $1/n^{${k + 1}}$ for large $n$: still an inverse polynomial.`, 'poly2'));
      st.push(S(`$2^{-(\\log_2 n)^2}$`, 1, `This is $n^{-\\log_2 n}$, which beats every fixed power.`, 'quasi2'));
      st.push(S(`$(\\log_2 n)^{-n}$`, 1, `It is $2^{-n\\log_2\\log_2 n}$, smaller even than $2^{-n}$.`, 'logn'));
      return tick(r, 'A function is negligible if it is eventually below $1/n^c$ for every constant $c$. Which of these functions of $n$ are negligible?', shuffle(r, st), { head: 'Function', words: ['is negligible', 'is not'] });
    }],
    [1700, 90, (r) => {
      const d = int(r, 2, 40), c = int(r, 2, 40);
      return Or(`If $\\varepsilon(n)$ is negligible, then $n^{${d}} \\cdot \\varepsilon(n)$ is eventually below $1/n^{${c}}$.`, [
        `The target is a bound of $1/n^{${c}}$ on the product, and the factor $n^{${d}}$ will cost ${d} powers of $n$.`,
        `So ask more of $\\varepsilon$ than the target: apply the definition of negligible with the constant ${c + d}.`,
        `It gives a threshold $n_0$ beyond which $\\varepsilon(n) < 1/n^{${c + d}}$.`,
        `Beyond that threshold, $n^{${d}} \\cdot \\varepsilon(n) < n^{${d}}/n^{${c + d}}$.`,
        `The right-hand side is $1/n^{${c}}$, which is the bound wanted.`,
      ], [`The definition holds for every constant, so it may be used with a larger constant than the one wanted`, `The spare ${d} powers absorb the polynomial`, `This closure is why an attacker running for polynomially many steps, each with a negligible chance of luck, still has only a negligible chance overall`]);
    }],
    [1800, 110, (r) => {
      const kind = pick(r, ['valid', 'valid', 'time', 'time', 'chance', 'chance']), c1 = int(r, 2, 9), d = int(r, 2, 30), k = int(r, 1, 8), k2 = int(r, 2, 9), c = int(r, 2, 30);
      const T = kind === 'time' ? `${c1} \\cdot 2^{n/${k2}}` : `${c1}n^{${d}}`, f = kind === 'chance' ? `1/n^{${c}}` : k === 1 ? '2^{-n}' : `2^{-n/${k}}`;
      const lines = [`By the union bound, the attack succeeds at least once with probability at most $${T} \\cdot ${f}$.`, `The number of tries, $${T}$, is bounded by a polynomial in $n$.`, `The chance per try, $${f}$, is a negligible function of $n$.`, `A polynomial times a negligible function is negligible.`, `So the repeated attack succeeds with negligible probability.`];
      const bad = { valid: -1, time: 1, chance: 2 }[kind], why = { time: [`$2^{n/${k2}}$ outgrows every polynomial, so the closure rule does not apply`, 'the union bound holds only when the tries are independent of each other', `$${f}$ does not fall below every inverse power of $n$, so it is not negligible`], chance: [`$${f}$ is an inverse polynomial, which is noticeable: after $n^{${c}}$ tries success is likely`, 'the union bound holds only when the tries are independent of each other', `$${T}$ grows faster than any polynomial in $n$ can`] }[kind];
      return Fl(r, `An attack that succeeds with probability $${f}$ per try, repeated $${T}$ times, still succeeds only with negligible probability.`, lines, bad, why ?? ['the number of tries is not polynomial', 'the chance per try is not negligible', 'the union bound needs independent tries'], [bad < 0 ? 'Every line holds: polynomially many tries at a negligible chance each' : `Line ${bad + 1} fails: ${why[0]}`, kind === 'time' ? (k2 > k ? `Here the conclusion happens to be true, since $2^{n/${k2}} \\cdot ${f}$ is still exponentially small, but not by this argument` : `Here the bound $${T} \\cdot ${f}$ does not even go to zero`) : `The union bound itself needs nothing: it holds for any events, dependent or not`], { data: { kind, k, k2 } });
    }],
  ]),
  skill('advantage', null, 8, [
    [1350, 50, (r) => {
      const p = int(r, 501, 999) / 1000, a = 2 * int(r, 1, 499) / 1000;
      return nums(`Advantage is $|\\Pr[D = 1 \\mid \\text{Exp}_1] - \\Pr[D = 1 \\mid \\text{Exp}_0]|$, and the experiment is picked by a fair coin. One distinguisher names the experiment correctly with probability ${p}. What is its advantage? Another has advantage ${a}. How often is it correct?`, [['Advantage', round(2 * p - 1, 3)], ['Correct', round(0.5 + a / 2, 4)]], [`$\\Pr[\\text{correct}] = \\frac12 + \\frac12 \\cdot \\text{advantage}$`, `First: $2 \\times ${p} - 1 = ${round(2 * p - 1, 3)}$`, `Second: $\\frac12 + \\frac{${a}}{2} = ${round(0.5 + a / 2, 4)}$`, `Advantage rescales the edge over a coin flip so that 0 is blind guessing and 1 is certainty`]);
    }],
    [1500, 70, (r) => {
      const x = int(r, 1, 99) / 100, y = int(r, 1, 99) / 100, adv = round(Math.abs(y - x), 2), raw = round(0.5 * y + 0.5 * (1 - x), 3); if (x === y) return null;
      return nums(`A distinguisher outputs 1 with probability ${x} in experiment 0 and with probability ${y} in experiment 1. A fair coin picks the experiment. Find its advantage, and the chance that its output equals the experiment's number.`, [['Advantage', adv], ['Chance correct', raw]], [`Advantage: $|${y} - ${x}| = ${adv}$`, `Correct means output 1 in experiment 1 or output 0 in experiment 0: $\\frac12(${y}) + \\frac12(${round(1 - x, 2)}) = ${raw}$`, raw < 0.5 ? `Below one half, so a better distinguisher simply flips the output and is right with probability ${round(1 - raw, 3)}. That is why advantage uses the absolute value` : `That is $\\frac12 + \\frac12(${adv})$`, `A distinguisher that is reliably wrong is as dangerous as one that is reliably right`]);
    }],
  ]),
  skill('one-way-functions', 'What one-way does and does not mean', 8, [
    [1400, 70, (r) => {
      const a = 2 * int(r, 1, 40) + 1, b = int(r, 1, 99), n = pick(r, [64, 128, 256, 512]), h = n / 2, e = pick(r, [2, 3, 5]), st = [];
      st.push(S(`$f(x) = (${a}x + ${b}) \\bmod 2^{${n}}$`, 0, `${a} is odd, so it has an inverse modulo $2^{${n}}$: $x = ${a}^{-1}(y - ${b})$. Linear maps are never one-way.`, 'linear'));
      const big = pick(r, [1024, 1536, 2048]), dp = pick(r, [2048, 3072, 4096]);
      st.push(S(`$f(p, q) = pq$ for random ${big}-bit primes $p, q$`, 1, 'Inverting is factoring, which is conjectured hard at this size.', 'mult'));
      st.push(S(`$f(x) = g^x \\bmod p$ for a ${dp}-bit safe prime $p$ and a generator $g$`, 1, 'Inverting is the discrete logarithm problem, conjectured hard at this size.', 'dlog'));
      st.push(S(`$f(x) =$ the first ${h} bits of the ${n}-bit string $x$`, 0, `Any string starting with $y$ is a preimage: output $y$ followed by zeros. The inverter need not find the original $x$.`, 'trunc'));
      st.push(S(`$f(x) = x^{${e}}$ over the integers, with no modulus`, 0, `Integer ${e === 2 ? 'square' : e === 3 ? 'cube' : 'fifth'} roots are found quickly by bisection.`, 'power'));
      st.push(S(`$f(x) = x \\oplus k$ for a published ${n}-bit constant $k$`, 0, 'XOR with $k$ again undoes it.', 'xor'));
      st.push(S(`$f(x) = \\text{SHA-256}(x)$ on ${2 * n}-bit inputs`, 1, 'Preimage resistance is one-wayness for a hash.', 'hash'));
      st.push(S(`$f(x) = 0$ for every ${n}-bit $x$`, 0, 'Every $x$ is a preimage of 0, so any answer inverts it. Losing all information is not the same as being hard to invert.', 'const'));
      st.push(S(`$f(x) = ${a}x \\bmod p$ for a published ${n}-bit prime $p$`, 0, `Multiply by the inverse of ${a} modulo $p$.`, 'scale'));
      st.push(S(`$f(a, b) = ab$ for arbitrary ${n}-bit integers $a, b$`, 0, 'A noticeable share of random products split easily, as one factor is often small or smooth. One-way means hard on almost all random inputs, so this is at best weakly one-way.', 'anymult'));
      return tick(r, 'Which of these are believed to be one-way functions: easy to compute, and infeasible to invert on a random input?', shuffle(r, st), { head: 'Function', words: ['is believed one-way', 'is not one-way'] });
    }],
    [1600, 100, (r) => {
      const n = pick(r, [6, 7, 8, 8, 9, 10]), M = 2 ** n, a = 2 * int(r, 1, 20) + 1, b = int(r, 1, M - 1), x = int(r, 2, M - 1), y = (a * x + b) % M, ai = inv(a, M);
      return num(`A vendor claims $f(x) = (${a}x + ${b}) \\bmod ${M}$ is one-way on ${n}-bit inputs. Invert it: find the $x$ with $f(x) = ${y}$.`, x, [`Undo the addition: $${a}x \\equiv ${y} - ${b} \\equiv ${mod(y - b, M)} \\pmod{${M}}$`, `${a} is odd, so it is a unit modulo ${M}: $${a}^{-1} = ${ai}$, since $${a} \\times ${ai} = ${a * ai} = ${Math.floor(a * ai / M)} \\times ${M} + 1$`, `$x \\equiv ${ai} \\times ${mod(y - b, M)} \\equiv ${x}$`, `Euclid's algorithm takes a number of steps proportional to the bit length, so the inverter is as cheap as $f$ itself. A one-way function must not be linear`]);
    }],
    [1750, 100, (r) => {
      if (r() < 0.15) { const n = int(r, 1024, 4096);
        return Fl(r, `Multiplying two arbitrary ${n}-bit integers, $f(a, b) = ab$, is a one-way function.`, [`If $y$ is a product of two ${n}-bit primes, recovering $a$ and $b$ from $y$ is factoring, which is believed infeasible.`, `So there are outputs $y$ that no efficient algorithm can invert.`, `A function with outputs that no efficient algorithm can invert is one-way.`, `So $f$ is one-way.`], 2, ['one-way means inversion fails on all but a negligible fraction of random inputs, and here a noticeable share of random products split easily', `factoring a product of two ${n}-bit primes is not believed to be hard, so the first line gives nothing to build on`, 'an inverter must return the pair that was multiplied, and any other factorisation of $y$ does not count as an inverse'], [`Line 3 fails: hardness on some inputs is worst-case hardness. One-wayness is an average-case demand`, `For random $a, b$ a noticeable share of products split easily, since one factor is often smooth, so $f$ is at best weakly one-way. Restricting the inputs to primes of equal size is what makes multiplication a candidate`], { data: { fam: 'mult' } }); }
      const k = int(r, 8, 96), t = int(r, 2, k - 3), kind = pick(r, ['exact', 'valid', 'front', 'xor', 'square', 'squarebad']);
      if (kind === 'xor') return Fl(r, `For a fixed public ${k}-bit string $s$, the function $f(x) = x \\oplus s$ on ${k}-bit strings is one-way.`, [`Each output $y$ comes from exactly one input, $x = y \\oplus s$.`, `For a uniform $x$ the output $y$ is uniform too, so $y$ says nothing about $x$.`, `So an inverter that sees $y$ guesses $x$ with probability $2^{-${k}}$.`, `So $f$ is one-way.`], 1, ['$s$ is public, so $y \\oplus s$ gives $x$ back at once', 'the output of $f$ is not uniform when $x$ is', `$f$ is not one-to-one, so $2^{-${k}}$ is the wrong chance`], ['Line 2 fails: a uniform output hides $x$ only from someone who does not know $s$, and here everyone does', 'One-way is about the work of inverting, not about how the outputs are spread'], { data: { fam: 'xor', k } });
      if (kind === 'square' || kind === 'squarebad') { const n = int(r, 64, 4096), bad = kind === 'squarebad';
        return Fl(r, `Squaring a positive ${n}-bit integer, $f(x) = x^2$, is ${bad ? '' : 'not '}one-way.`, [`Given $y$, Newton's method finds $\\lfloor\\sqrt{y}\\rfloor$ in time polynomial in the ${2 * n} bits of $y$.`, `When $y = f(x)$, that number is exactly $x$, and its square is $y$.`, `So an efficient inverter succeeds on every output.`, bad ? `Squaring forgets the sign of $x$, so $f$ is one-way.` : `So $f$ is not one-way.`], bad ? 3 : -1, bad ? ['the inverter of line 3 already succeeds on every output, and the sign was never part of a positive input', `Newton's method needs time exponential in the ${2 * n} bits`, 'the integer square root of $y$ is not $x$'] : [`Newton's method needs time exponential in the ${2 * n} bits`, 'the integer square root of $y$ is not $x$', 'an inverter must succeed with probability 1'], [bad ? 'Line 4 fails: three true lines have just shown an efficient inverter' : 'Every line holds', `Squaring modulo $n = pq$ is another matter: there taking square roots is as hard as factoring $n$`], { data: { fam: 'square', n, bad } }); }
      if (kind === 'front') return Fl(r, `The function $f$ that drops the last ${t} bits of a ${k}-bit string $x$ is not one-way.`, [`Given $y$, which has ${k - t} bits, let the inverter output $x' = $ ${t} zero bits followed by $y$.`, `$x'$ has ${k} bits and $f(x') = y$, so $x'$ is a preimage of $y$.`, `The definition of one-way asks for some preimage of $f(x)$, and this inverter always finds one, in linear time.`, `So $f$ is not one-way.`], 1, [`$f$ drops the last ${t} bits of $x'$, which belong to $y$, and keeps the zeros in front`, `$x'$ is not the string that was chosen, and an inverter has to return exactly that one`, `$y$ has only ${k - t} bits, so the string $x'$ is too short to be an input of $f$ at all`], [`Line 2 fails: $f(x')$ begins with ${t} zeros, so it is $y$ only by luck`, `The claim is still true. Put the zeros after $y$, and $f$ drops exactly them`, `A wrong proof of a true statement is still wrong: run the inverter through $f$ before trusting it`], { data: { fam: 'trunc', kind } });
      const lines = kind === 'valid' ? [`Given $y$, let the inverter output $x' = y$ followed by ${t} zero bits.`, `$x'$ has ${k} bits and $f(x') = y$, so $x'$ is a preimage of $y$.`, `The definition of one-way asks the inverter for some preimage of $f(x)$, and this inverter always finds one, in linear time.`, `So $f$ is not one-way.`] : [`$f$ discards ${t} bits of $x$, and $2^{${t}}$ different inputs share each output.`, `So from $y = f(x)$ nobody, however powerful, can tell which of those inputs was chosen, except with probability $2^{-${t}}$.`, `To invert $f$ an algorithm must output the $x$ that was chosen.`, `So every inverter succeeds with probability at most $2^{-${t}}$, and $f$ is one-way.`];
      return Fl(r, `The function $f$ that drops the last ${t} bits of a ${k}-bit string $x$ is ${kind === 'valid' ? 'not ' : ''}one-way.`, lines, kind === 'valid' ? -1 : 2, kind === 'valid' ? ['the padded string is not the original $x$', 'the inverter must work for every $y$', 'dropping bits destroys information'] : ['an inverter only has to output some preimage, and $y$ followed by zeros is one', `$2^{-${t}}$ is a fixed number, so some algorithm could beat it by running for longer`, `each output is shared by $2^{${k - t}}$ inputs and not by $2^{${t}}$, so the chance is a different one`], [kind === 'valid' ? 'Every line holds' : 'Line 3 fails: an inverter only has to output some preimage, and $y$ followed by zeros is one', `Demanding the original $x$ would make every lossy function "one-way", even the constant function. Hiding $x$ is not the same as being hard to invert`], { data: { fam: 'trunc', kind } });
    }],
  ]),
  skill('reductions', null, 8, [
    [1500, 80, (r) => {
      const p = pick(r, primes(23, 199)), g = genRoot(r, p), a = int(r, 2, p - 2), b = int(r, 2, p - 2), A = pw(g, a, p), B = pw(g, b, p), K = pw(B, a, p); if (a === b || A === B) return null;
      return Or(`Modulo ${p} with generator ${g}: an oracle for discrete logarithms lets anyone compute the Diffie-Hellman secret of the public values ${A} and ${B}.`, [
        `Ask the oracle for the discrete logarithm of ${A}. It answers $a = ${a}$, since $${g}^{${a}} \\equiv ${A}$.`,
        `Raise the other public value to that exponent: $${B}^{${a}} \\bmod ${p} = ${K}$.`,
        `Since $${B} \\equiv ${g}^{b}$ for the other party's secret $b$, the value just computed is $${g}^{ab}$, the shared secret.`,
        `One oracle call and one exponentiation were enough, so the Diffie-Hellman problem is no harder than the discrete logarithm problem.`,
      ], [`A reduction uses a solver for one problem as a subroutine to solve another`, `Here the solver for discrete logs is the subroutine, so the conclusion is about the other problem: computing the shared secret is at most as hard`, `Nothing is shown in the other direction. Nobody knows how to take discrete logs with a Diffie-Hellman oracle in general`]);
    }],
    [1600, 80, (r) => {
      const st = [
        S('A fast algorithm for discrete logarithms gives a fast algorithm for the computational Diffie-Hellman problem.', 1, 'Take the log of $g^a$, then raise $g^b$ to it.', 'dl>cdh'),
        S('A fast algorithm for computational Diffie-Hellman gives a fast algorithm for the decisional problem.', 1, 'Compute $g^{ab}$ and compare it with the third element.', 'cdh>ddh'),
        S('A fast algorithm for factoring gives a fast algorithm for the RSA problem.', 1, 'Factor $N$, compute $d = e^{-1} \\bmod \\varphi(N)$, and raise to $d$.', 'fac>rsa'),
        S('A fast algorithm for square roots modulo $N = pq$ gives a fast algorithm for factoring $N$.', 1, 'Square a random $r$, ask for a root $s$, and take $\\gcd(s - r, N)$: half the time it is a prime.', 'sqrt>fac'),
        S('It has been proved that a fast algorithm for the RSA problem gives a fast algorithm for factoring.', 0, 'This is open. The RSA problem is no harder than factoring, and might be easier.', 'rsa>fac'),
        S('It has been proved that a fast algorithm for the decisional Diffie-Hellman problem gives one for discrete logarithms.', 0, 'The known reductions run the other way. In some groups the decisional problem is easy while discrete logs still look hard.', 'ddh>dl'),
        S('Assuming the decisional Diffie-Hellman problem is hard is a stronger assumption than assuming discrete logarithms are hard.', 1, 'If the decisional problem is hard then so are the other two, so it claims more and could fail first.', 'strong'),
        S('If discrete logarithms are hard in a group, the decisional Diffie-Hellman problem must be hard there too.', 0, 'Hardness travels up the chain, not down: the easier problem can fall while the harder one stands.', 'dl-hard'),
        S('A proof that scheme X is secure if factoring is hard still says something useful if factoring turns out to be easy.', 0, 'The proof is conditional. If the assumption fails the theorem stays true and guarantees nothing.', 'cond'),
        S('To prove "X is secure if Y is hard", one shows how an attacker on X can be used to solve Y.', 1, 'Breaking X lets you solve Y, so if Y has no efficient solver, X has no efficient attack.', 'dir'),
        S('To prove "X is secure if Y is hard", one shows how a solver for Y can be used to attack X.', 0, 'That shows only that X is no harder to break than Y is to solve: the wrong direction.', 'wrongdir'),
        S('A fast algorithm for factoring $N = pq$ gives a fast algorithm for square roots modulo $N$.', 1, 'Take roots modulo each prime and join them with the Chinese Remainder Theorem.', 'fac>sqrt'),
      ];
      return tick(r, 'Which of these statements are true?', shuffle(r, st), { head: 'Statement', words: ['is true', 'is false'] });
    }],
    [1900, 120, (r) => {
      const [X, Y, inst] = pick(r, PAIRS), a = int(r, 10, 60), e = int(r, 1, 20), kind = pick(r, ['valid', 'valid', 'direction', 'loss', 'half', 'weak']), gs = kind === 'half' ? 1 : a, ex = kind === 'loss' ? a - e : gs + e, bound = kind === 'weak' ? a + e - int(r, 2, 8) : a + e; if (kind === 'loss' && a - e < 2) return null;
      // 'half' guesses the hidden query with probability 1/2; 'weak' assumes a hardness bound that B's success rate does not reach
      const lines = [`Suppose an adversary $A$ breaks ${X} with probability $2^{-${e}}$, making $2^{${a}}$ queries.`, kind === 'direction' ? `Build $B$: handed a target for ${X}, it calls a solver for ${Y} and uses the answers to break the target.` : `Build $B$: handed ${inst}, it hides that instance in one of the $2^{${a}}$ queries of a simulated attack and runs $A$ on it.`, kind === 'direction' ? `$B$ succeeds whenever the solver does.` : `$B$ picked the right query with probability $2^{-${gs}}$, so $B$ solves its instance with probability $2^{-${e}} \\cdot 2^{-${gs}} = 2^{-${ex}}$.`, `$B$ runs $A$ once and does little extra work, so it takes about as long as $A$.`, `With that success rate and running time $B$ beats the bound assumed for ${Y}, so no such $A$ exists.`];
      const bad = { valid: -1, direction: 1, loss: 2, half: 2, weak: 4 }[kind], why = {
        half: [`the guess is right with probability $2^{-${a}}$, one query in $2^{${a}}$`, `$B$ is not allowed to hide an instance among the queries`, `$A$ might behave differently inside a simulated attack`],
        weak: [`$2^{-${a + e}}$ is below the $2^{-${bound}}$ the assumption rules out`, `the two exponents should have been subtracted, not added`, `$B$ runs far longer than $A$ and so is not efficient`], direction: [`nobody supposed a solver for ${Y}: the reduction must use $A$ to solve ${Y}, not the reverse`, `a reduction may not be handed a target, because it has to produce its own`, `no efficient adversary can make as many as $2^{${a}}$ queries, so $A$ cannot exist`], loss: [`the two probabilities multiply, so the exponents add: $2^{-${a + e}}$`, `$B$ has no way to guess which of the queries matters`, `$A$ might behave quite differently inside a simulation`] }[kind];
      return Fl(r, `If no algorithm with about the running time of $A$ solves ${Y} with probability at least $2^{-${bound}}$, then ${X} is secure against such $A$.`, lines, bad, why ?? ['the reduction runs in the wrong direction', 'the probabilities are combined wrongly', '$B$ is not efficient'], [bad < 0 ? 'Every line holds: this is the shape of every security reduction' : `Line ${bad + 1} fails: ${why[0]}`, kind === 'direction' ? `Using a solver for the hard problem to break the scheme proves only that the scheme is no stronger than the problem` : `The loss matters: $B$ succeeds with probability $2^{-${a + e}}$, so the guarantee is only as good as the hardness of ${Y} against that success rate`, `Whenever a scheme is called provably secure, ask under which assumption and with what loss`], { data: { kind, a, e } });
    }],
  ]),
  skill('generic-discrete-logs', 'Baby steps and giant steps', 8, [
    [1650, 140, (r) => {
      const p = pick(r, primes(23, 199)), g = genRoot(r, p), t = Math.ceil(Math.sqrt(p - 1)), x = int(r, t, p - 2), h = pw(g, x, p), f = inv(pw(g, t, p), p), baby = range(t, (j) => pw(g, j, p)), i = Math.floor(x / t), j = x % t; if (i > 5) return null;
      const per = 8, code = []; for (let s = 0; s < t; s += per) { code.push('j     ' + range(Math.min(per, t - s), (u) => String(s + u).padStart(3)).join(' ')); code.push(`${g}^j`.padEnd(6) + range(Math.min(per, t - s), (u) => String(baby[s + u]).padStart(3)).join(' ')); }
      const walk = range(i + 1, (u) => (h * pw(f, u, p)) % p);
      return nums(`Solve $${g}^x \\equiv ${h} \\pmod{${p}}$ by baby steps and giant steps with stride ${t}. The table holds $${g}^j$, and $${g}^{-${t}} \\equiv ${f}$. Multiply ${h} by ${f} again and again until the result is in the table. Give the number of multiplications $i$, the matching $j$, and $x$.`, [['i', i], ['j', j], ['x', x]], [`Write $x = ${t}i + j$. Then $${g}^j \\equiv ${h} \\cdot (${g}^{-${t}})^i$`, `Giant steps: ${walk.join(', ')}`, `${walk[i]} is in the table at $j = ${j}$, after ${i} multiplication${i === 1 ? '' : 's'}`, `$x = ${t} \\times ${i} + ${j} = ${x}$`, `About $\\sqrt{m}$ table entries and $\\sqrt{m}$ steps replace $m$ trials. This works in any group, which is why a group of $2^{256}$ elements gives only 128 bits of security`], { show: { code: code.join('\n') } });
    }],
  ]),
];
