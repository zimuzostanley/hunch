// Chapter 7, the deeper pass: what a leak does to a guess, average against worst-case entropy, birthday sizing, statistical distance.
import { Fl, Or, S, dyadic, int, num, nums, pick, range, round, sample, shuffle, skill, text, tick } from './lib.js';

const frac = (a, b) => { const g = ((x, y) => { while (y) [x, y] = [y, x % y]; return x; })(a, b); return b / g === 1 ? `${a / g}` : `${a / g}/${b / g}`; };
// A distribution on four outcomes in twentieths, every part at least 1.
const dist = (r) => { const c = sample(r, range(19, (i) => i + 1), 3).sort((a, b) => a - b); return [c[0], c[1] - c[0], c[2] - c[1], 20 - c[2]]; };
const dec = (x) => `${round(x / 20, 2)}`;
const pq = (P, Q) => ({ table: { head: ['Outcome', 'P', 'Q'], rows: P.map((p, i) => ['ABCD'[i], dec(p), dec(Q[i])]) } });
const delta = (P, Q) => round(P.reduce((t, p, i) => t + Math.abs(p - Q[i]), 0) / 40, 3);

export default [
  skill('bayes-leak', 'What a leak does to a guess', 7, [
    [1200, 50, (r) => {
      const k = int(r, 12, 64), t = int(r, 1, k - 7), what = pick(r, [`the last ${t} bit${t > 1 ? 's' : ''} of the key`, `the first ${t} bit${t > 1 ? 's' : ''} of the key`, `${t} of the key bits, at known positions`]);
      return nums(`A ${k}-bit key is uniform. Eve learns ${what}. Her one guess now succeeds with probability $2^{-x}$, and trying the remaining candidates in random order takes about $2^{y}$ guesses on average. Find $x$ and $y$.`, [['x', k - t], ['y', k - t - 1]], [`Each known bit halves the candidates: $2^{${k}}/2^{${t}} = 2^{${k - t}}$ keys remain, all equally likely`, `One guess succeeds with probability $2^{-${k - t}}$`, `Searching $N$ equally likely candidates takes $(N + 1)/2$ guesses on average, about $2^{${k - t - 1}}$`, `Count and divide: a leak shrinks the sample space, and the uniform rule is applied to what is left`]);
    }],
    [1600, 120, (r) => {
      const N = pick(r, [16, 32, 64, 64, 128, 128, 128, 256, 256, 256, 256]), m = int(r, 1, N - 1), a = pick(r, [0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95]), pi = m / N, pB = a * pi + (1 - a) * (1 - pi), post = a * pi / pB, g1 = post / m, g2 = (1 - post) / (N - m), best = Math.max(g1, g2); if (Math.abs(g1 - g2) < 1e-9) return null;
      return nums(`A key is uniform over ${N} values, and ${m} of them are "light". A probe says light or heavy and is right with probability ${a}. It says light. Give the probability that the key is light, to 2 decimal places, and the success chance of Eve's best single guess, to 3.`, [['Pr[light]', round(post, 2), 0.006], ['Best guess', round(best, 3), 0.0006]], [`Prior: $${m}/${N} = ${round(pi, 4)}$`, `$\\Pr[\\text{says light}] = ${a} \\times ${round(pi, 4)} + ${round(1 - a, 2)} \\times ${round(1 - pi, 4)} = ${round(pB, 4)}$`, `Bayes: $${round(a * pi, 4)}/${round(pB, 4)} \\approx ${round(post, 3)}$`, `The light keys share that equally, ${round(g1, 4)} each. The heavy keys share the rest, ${round(g2, 4)} each`, `Best guess: a ${g1 > g2 ? 'light' : 'heavy'} key, ${round(best, 3)}, against $1/${N} = ${round(1 / N, 4)}$ before the leak${g1 > g2 ? '' : '. The report made light likelier, but a single heavy key is still the better bet'}`]);
    }],
    [1850, 130, (r) => {
      const [name, ratio] = pick(r, [['0.6', 1.5], ['2/3', 2], ['0.75', 3], ['0.8', 4], ['0.9', 9]]), m = int(r, 1, 15), e = int(r, 0, 3), o = int(r, 0, 2), T = pick(r, [90, 95, 99]), odds0 = (m / (16 - m)) * ratio ** (e - o), need = T / (100 - T);
      let k = 0; while (odds0 * ratio ** k <= need + 1e-9) k++; if (k === 0 || k > 9 || e + o === 0 && r() < 0.5) return null;
      return num(`A 4-bit key is uniform, and ${m} of the 16 values are "light". A probe says light or heavy and is right with probability ${name}, independently each time. So far it has said light ${e} time${e === 1 ? '' : 's'} and heavy ${o} time${o === 1 ? '' : 's'}. How many more times in a row must it say light before Eve is more than ${T}% sure the key is light?`, k, [`Work in odds. Prior odds of light: $${m}:${16 - m}$`, `Each "light" report multiplies the odds by $${name}/(1 - ${name}) = ${ratio}$, and each "heavy" divides by it. Net so far: $${ratio}^{${e - o}}$, giving odds ${round(odds0, 3)}`, `${T}% sure means odds above ${need}`, `$${round(odds0, 3)} \\times ${ratio}^{${k}} = ${round(odds0 * ratio ** k, 2)}$ passes it, and $${ratio}^{${k - 1}}$ gives only ${round(odds0 * ratio ** (k - 1), 2)}`, `Independent noisy readings compound multiplicatively. That is how a side channel turns many weak leaks into certainty`]);
    }],
  ]),
  skill('entropy', null, 7, [
    [1550, 70, (r) => {
      const L = pick(r, [64, 128, 192, 256]), e = int(r, 12, 40), j = int(r, 3, 12), a = int(r, 20, 120), b = int(r, 20, 120), n = int(r, 2, 9), t = int(r, 20, 100), v = (x, y) => (r() < 0.5 ? x : y), st = [];
      let x = v(1, L / 2); st.push(S(`A ${L}-bit key that is all zeros with probability 1/2, and uniform otherwise, has min-entropy of about ${x} bit${x > 1 ? 's' : ''}.`, x === 1, `The likeliest value has probability 1/2, so the min-entropy is 1 bit. About ${L / 2} bits is its Shannon entropy.`, ['peak', L, x]));
      x = v(e, 256); st.push(S(`Hashing a password that has ${e} bits of entropy with SHA-256 gives a key with ${x === e ? `at most ${e}` : 256} bits of entropy.`, x === e, 'A deterministic function cannot create entropy: there are no more likely outputs than likely inputs.', ['hash', e, x]));
      x = v(j, j + 1); st.push(S(`A source with $2^{${j}}$ possible outcomes can have Shannon entropy ${x === j ? `at most ${j}` : `as high as ${j + 1}`} bits.`, x === j, `The uniform distribution is the maximum, at $\\log_2 2^{${j}} = ${j}$ bits.`, ['max', j, x]));
      x = v(a + b, Math.max(a, b)); st.push(S(`Two independent sources with min-entropy ${a} and ${b} bits have joint min-entropy ${x} bits.`, x === a + b, 'The largest joint probability is the product of the two largest, so min-entropies add.', ['joint', a, b, x]));
      x = v(0, n); st.push(S(`To someone who knows how it was made, a file holding the first ${n} million decimal digits of $\\pi$ has ${x === 0 ? 'no entropy' : `about ${round(3.32 * n, 1)} million bits of entropy`}.`, x === 0, 'Every digit is fixed in advance. Length is what is stored, entropy is what must be guessed.', ['pi', n, x]));
      x = v(0, 1); st.push(S(`If a key source has ${x ? 'Shannon ' : 'min-'}entropy ${t} bits, no single guess succeeds with probability above $2^{-${t}}$.`, x === 0, 'That is the definition of min-entropy. Shannon entropy is an average and can hide one very likely key.', ['guess', t, x]));
      x = v(0, 1); st.push(S(x ? 'Shannon entropy never exceeds min-entropy.' : 'Min-entropy never exceeds Shannon entropy.', x === 0, 'Min-entropy is the least surprise, Shannon the average surprise. They agree only for a uniform distribution.', ['order', 0, x]));
      x = v(0, 1); st.push(S(`On average, seeing a ciphertext can ${x ? 'raise' : 'never raise'} the uncertainty about the message.`, x === 0, '$H(M \\mid C) \\le H(M)$: on average, conditioning never increases entropy.', ['cond', 0, x]));
      return tick(r, 'Which of these statements about entropy are true?', st, { head: 'Statement', words: ['is true', 'is false'] });
    }],
    [1750, 90, (r) => {
      const s = int(r, 2, 60), k = int(r, 64, 256), odd = (s + k) % 2; if (odd || s > k - 16) return null;
      return nums(`A broken generator outputs a ${k}-bit key. Half the time it picks uniformly from a fixed list of $2^{${s}}$ weak keys, and otherwise uniformly from all $2^{${k}}$. To the nearest bit, find the key's min-entropy and its Shannon entropy.`, [['Min-entropy', s + 1], ['Shannon entropy', 1 + (s + k) / 2]], [`A weak key has probability about $\\frac12 \\cdot 2^{-${s}} = 2^{-${s + 1}}$, far above the $2^{-${k + 1}}$ of the others, so the min-entropy is ${s + 1} bits`, `Shannon: half the mass has surprise ${s + 1}, the other half has surprise ${k + 1}`, `$\\frac12(${s + 1}) + \\frac12(${k + 1}) = ${1 + (s + k) / 2}$ bits`, `An attacker who tries the weak list first wins half the time after $2^{${s}}$ guesses. The average hides the peak, the minimum reports it`]);
    }],
  ]),
  skill('birthday', null, 7, [
    [1350, 60, (r) => {
      const w = int(r, 40, 140), t = int(r, 2, 40);
      return nums(`An attacker can afford $2^{${w}}$ hash evaluations. At what digest length, in bits, does a generic collision search cost exactly that budget? And at what length does it cost that much to find a preimage of any one of $2^{${t}}$ stolen digests?`, [['Collisions', 2 * w], ['Preimages', w + t]], [`A collision needs any two of the inputs to match. Among $n$ inputs there are about $n^2/2$ pairs, so a $b$-bit digest falls after about $2^{b/2}$ hashes: $b = ${2 * w}$`, `Each try hits one of the $2^{${t}}$ targets with probability $2^{${t}}/2^{b}$, so the work is $2^{b - ${t}}$: $b = ${w + t}$`, `"${w + 8} bits is more than ${w}" is the wrong comparison for collisions: it is half the digest length that must exceed the budget. Many targets eat into preimage strength in the same way`]);
    }],
    [1500, 50, (r) => {
      const b = int(r, 16, 128) * 2, d = int(r, 2, 24) * 2, t = int(r, 2, 20);
      if (r() < 0.5) return num(`A digest is lengthened from ${b} to ${b + d} bits. The number of hashes needed for a 50% chance of a collision grows by a factor of $2^x$. What is $x$?`, d / 2, [`The collision threshold is about $1.18\\sqrt{N}$ with $N = 2^b$`, `$N$ grows by $2^{${d}}$, so its square root grows by $2^{${d / 2}}$`, `Every extra bit of collision security costs two bits of digest`]);
      return num(`With $n$ random ${b}-bit values the chance of a collision is tiny, about $n^2/2N$. If $n$ is multiplied by $2^{${t}}$, that chance is multiplied by $2^x$. What is $x$?`, 2 * t, [`The chance is proportional to the number of pairs, which grows as $n^2$`, `$(2^{${t}})^2 = 2^{${2 * t}}$`, `Collisions come from pairs, so they arrive quadratically faster than the data grows`]);
    }],
    [1600, 70, (r) => {
      const b = int(r, 64, 256), t = int(r, 10, 60), x = (b + 1 - t) / 2; if (x % 1 || x < 8) return null;
      return num(`Nonces are ${b} random bits, and a repeat is fatal. The chance of any repeat among $n$ nonces is about $n^2/2N$. To keep it at most $2^{-${t}}$, at most $2^x$ messages may be sent under one key. What is $x$?`, x, [`$n^2/2^{${b + 1}} \\le 2^{-${t}}$`, `$n^2 \\le 2^{${b + 1 - t}}$, so $n \\le 2^{${x}}$`, `Far below the 50% point at about $2^{${b / 2}}$: a real limit is set by the risk one will tolerate, and each halving of the risk costs half a bit of message count`]);
    }],
    [1750, 90, (r) => {
      const n = int(r, 12, 400), N = pick(r, [365, 1000, 1024, 4096, 10000, 65536]), pairs = n * (n - 1) / 2;
      return Or(`When ${n} values are drawn independently and uniformly from ${N}, the expected number of colliding pairs is $${pairs}/${N}$.`, [
        `For each pair of draws $\\{i, j\\}$, let $X_{ij}$ be 1 if the two are equal and 0 otherwise.`,
        `The number of colliding pairs is then the sum of these indicators over all $\\binom{${n}}{2} = ${pairs}$ pairs.`,
        `Each term of that sum has expectation $\\Pr[X_{ij} = 1] = 1/${N}$: whatever draw $i$ is, draw $j$ matches it with that chance.`,
        `Expectation is linear, even for terms that are not independent, so the expected count is the sum of those ${pairs} expectations of $1/${N}$.`,
        `That sum is $${pairs} \\times \\frac{1}{${N}} = ${pairs}/${N} \\approx ${round(pairs / N, 2)}$.`,
      ], [`Name the indicator first, then write the count as a sum of indicators`, `An indicator's expectation is the probability of its event`, `Linearity needs no independence, which is what makes the trick work on overlapping pairs`, `The expectation passes 1 near $n = \\sqrt{2N}$: the birthday threshold again`]);
    }],
  ]),
  skill('statistical-distance', 'Statistical distance', 7, [
    [1300, 80, (r) => {
      const P = dist(r), Q = dist(r), D = delta(P, Q); if (D === 0) return null;
      return nums(`A referee flips a fair coin, draws one outcome from $P$ or from $Q$ accordingly, and shows it to you. Find the statistical distance $\\Delta(P, Q)$ and the best possible chance of naming the right distribution.`, [['Distance', D], ['Best win chance', round(0.5 + D / 2, 3)]], [`Half the sum of the gaps: $\\frac12(${P.map((p, i) => dec(Math.abs(p - Q[i]))).join(' + ')}) = ${D}$`, `The best player says $P$ exactly on the outcomes where $P$ is larger`, `Win chance $= \\frac12 + \\frac12\\Delta = ${round(0.5 + D / 2, 3)}$`, `Distance 0 means a coin flip is the best anyone can do. Distance 1 means certainty`], { show: pq(P, Q) });
    }],
    [1400, 50, (r) => {
      const a = int(r, 30, 128), c = int(r, 8, 40), h = int(r, 4, 40), kind = pick(r, ['rekey', 'grow', 'hybrid']); if (a - c < 4 || a - h < 4) return null;
      if (kind === 'rekey') return num(`One output block of a generator is at statistical distance $2^{-${a}}$ from uniform. The distance of $m$ independent blocks is at most $m$ times that. To keep the total at most $2^{-${c}}$, at most $2^x$ blocks may be produced. What is $x$?`, a - c, [`$m \\cdot 2^{-${a}} \\le 2^{-${c}}$`, `$m \\le 2^{${a - c}}$`, `A tiny distance per sample is not a tiny distance forever, which is why proofs count queries and protocols rekey`]);
      if (kind === 'grow') return num(`One output block of a generator is at statistical distance $2^{-${a}}$ from uniform. After $2^{${h}}$ independent blocks, the distance from uniform is at most $2^{-x}$. What is $x$?`, a - h, [`Distances add at worst: $2^{${h}} \\cdot 2^{-${a}}$`, `$= 2^{-${a - h}}$`, `The bound grows linearly with the number of samples`]);
      return num(`A proof walks from the real protocol to the ideal one through $2^{${h}}$ steps. Each step changes what the attacker sees by a distance of at most $2^{-${a}}$. The real and ideal views are then within $2^{-x}$. What is $x$?`, a - h, [`Triangle inequality: the end-to-end distance is at most the sum of the steps`, `$2^{${h}} \\cdot 2^{-${a}} = 2^{-${a - h}}$`, `This is a hybrid argument: many small indistinguishable changes add up to one`]);
    }],
    [1500, 70, (r) => {
      const P = dist(r), Q = dist(r), D = delta(P, Q), A = 'ABCD'.split('').filter((_, i) => P[i] > Q[i]).join(''); if (P.some((p, i) => p === Q[i])) return null;
      return text(`A distinguisher sees one outcome and must say whether it came from $P$ or from $Q$. On which outcomes should it say $P$ to make its advantage as large as possible?`, A, 'letters in order, like AC', [`Say $P$ exactly where $P$ gives the outcome more probability than $Q$: ${A.split('').join(', ')}`, `Its advantage is $P(A^*) - Q(A^*) = ${dec(A.split('').reduce((t, c) => t + P['ABCD'.indexOf(c)], 0))} - ${dec(A.split('').reduce((t, c) => t + Q['ABCD'.indexOf(c)], 0))} = ${D}$`, `That is the statistical distance: no test of any kind, however slow, does better`], { show: pq(P, Q) });
    }],
    [1700, 100, (r) => {
      const P = dist(r), Q = dist(r), D = delta(P, Q), [g1, g2] = pick(r, [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]], [[0], [1, 2, 3]], [[1], [0, 2, 3]], [[2], [0, 1, 3]], [[3], [0, 1, 2]]]), sum = (X, g) => g.reduce((t, i) => t + X[i], 0), D2 = Math.abs(sum(P, g1) - sum(Q, g1)) / 20; if (D === 0) return null;
      const nm = (g) => g.map((i) => 'ABCD'[i]).join(', ');
      return nums(`Before the attacker sees the outcome, a filter $f$ replaces it by X if it is one of ${nm(g1)} and by Y otherwise. Find the statistical distance between $P$ and $Q$, and between $f(P)$ and $f(Q)$.`, [['Before', D], ['After', round(D2, 3)]], [`Before: $\\frac12(${P.map((p, i) => dec(Math.abs(p - Q[i]))).join(' + ')}) = ${D}$`, `After: $f(P)$ gives X with probability ${dec(sum(P, g1))}, and $f(Q)$ gives X with probability ${dec(sum(Q, g1))}`, `Two outcomes, so the distance is the gap: ${round(D2, 3)}`, D2 < D - 1e-9 ? `The filter merged an outcome where $P$ leads with one where $Q$ leads, and the gaps cancelled` : `Nothing was lost, because $P$ leads on the whole of one group and $Q$ on the whole of the other`, `Processing can hide a difference and never create one: $\\Delta(f(P), f(Q)) \\le \\Delta(P, Q)$`], { show: pq(P, Q) });
    }],
    [1900, 110, (r) => {
      const s = int(r, 16, 128), n = s + int(r, 8, 128), kind = pick(r, ['efficient', 'valid', 'slip']);
      const lines = [`$G$ is a function of its ${s}-bit seed, so it has at most $2^{${s}}$ different outputs among the $2^{${n}}$ strings of ${n} bits.`, `Let $A$ be the set of strings that $G$ can output. An output of $G$ lies in $A$ with probability 1.`, kind === 'slip' ? `A uniform ${n}-bit string lies in $A$ with probability at most $2^{${s}}/2^{${n}} = 2^{-${n + s}}$.` : `A uniform ${n}-bit string lies in $A$ with probability at most $2^{${s}}/2^{${n}} = 2^{-${n - s}}$.`, `So the statistical distance between $G$'s output and uniform is at least $1 - 2^{-${kind === 'slip' ? n + s : n - s}}$.`, kind === 'valid' ? `So some test, possibly a very slow one, tells $G$'s output from uniform almost always.` : `So some efficient algorithm tells $G$'s output from uniform almost always, and $G$ is not a secure generator.`];
      const bad = { efficient: 4, valid: -1, slip: 2 }[kind], why = { efficient: ['statistical distance is the advantage of the best test of any running time, and testing membership of $A$ may take $2^{' + s + '}$ work', 'a distance close to 1 means the two distributions are nearly the same', 'the set $A$ cannot be used as a test, because it depends on $G$ and the test would have to work for every generator at once'], slip: [`$2^{${s}}/2^{${n}} = 2^{-${n - s}}$: the exponents subtract`, 'a uniform string is never in $A$', 'the number of outputs is $2^{' + n + '}$, not $2^{' + s + '}$'] }[kind];
      return Fl(r, kind === 'valid' ? `The output of a generator $G$ stretching ${s} bits to ${n} is statistically far from uniform.` : kind === 'slip' ? `The output of a generator $G$ stretching ${s} bits to ${n} is statistically far from uniform.` : `No generator $G$ stretching ${s} bits to ${n} bits can be secure.`, lines, bad, why ?? ['the count of outputs is wrong', 'the exponents are combined wrongly', 'the best test need not be efficient'], [bad < 0 ? 'Every line holds: a stretching generator is never statistically close to uniform' : `Line ${bad + 1} fails: ${why[0]}`, `The image of $G$ is a vanishing fraction of all strings, so an unbounded test wins. Security of a generator can only be computational: no efficient test wins`, `This gap is why modern definitions bound the attacker's running time`], { data: { s, n, kind } });
    }],
  ]),
];
