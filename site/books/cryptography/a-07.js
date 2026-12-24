// Chapters 7 to 11 of the full subject: two looks instead of one, what a certain leak costs, hybrids, self-reduction, ciphers that must be uniform, pads built from pads.
import { bn, box, choose, Fl, fmt, genRoot, hx, int, perm, listAnd, mod, num, nums, pick, primes, pw, range, round, sample, shuffle, skill, text } from './lib.js';

// ---------- Chapter 7
const LEAKS = [
  (r, n) => { const a = int(r, 2, n - 2), b = n - a; return [`how many of its first ${a} bits are 1, and how many of the other ${b} are`, (a + 1) * (b + 1), `The two counts take $${a + 1} \\times ${b + 1}$ pairs of values`]; },
  (r, n) => { const m = int(r, 3, 60); return m >= 2 ** n ? null : [`its remainder when divided by ${m}, reading it as a number`, m, `All ${m} remainders occur`]; },
  (r, n) => ['how many of its bits are 1, and its last bit', 2 * n, `With last bit 0 the count runs from 0 to ${n - 1}, with last bit 1 from 1 to ${n}: ${2 * n} pairs`],
  (r, n) => { const a = int(r, 2, n - 1); return [`its first ${a} bits, and whether the remaining bits are all 0`, 2 ** (a + 1), `The first bits take $2^{${a}}$ values, each with a yes or a no`]; },
  (r, n) => { const a = int(r, 2, n - 2), b = n - a; return [`its first ${a} bits, and how many of the other ${b} are 1`, 2 ** a * (b + 1), `The first bits take $2^{${a}}$ values and the count takes ${b + 1}`]; },
  (r, n) => { const a = int(r, 2, Math.min(9, n - 2)), m = int(r, 3, 12); return 2 ** (n - a) < m ? null : [`its first ${a} bits, and the remainder of the other ${n - a}, read as a number, when divided by ${m}`, 2 ** a * m, `The first bits take $2^{${a}}$ values and the remainder takes ${m}`]; },
];
export const ch7 = { skills: [
  skill('statistical-distance', null, '7.1', [
    [2050, 190, (r) => {
      const k = pick(r, [2, 2, 2, 3]), of = k === 2 ? 50 : 20, a = int(r, 1, of - 1), b = int(r, 1, of - 1); if (Math.abs(a - b) < 2 || (k === 3 && (a % 2 || b % 2))) return null; const p = a / of, q = b / of, w = range(k + 1, (i) => [choose(k, i), round(p ** i * (1 - p) ** (k - i), 6), round(q ** i * (1 - q) ** (k - i), 6)]), D = round(w.reduce((t, [c, x, y]) => t + c * Math.abs(x - y), 0) / 2, 6), one = round(Math.abs(p - q), 2);
      return nums(`A biased source outputs 1 with probability ${p}, and an imitation outputs 1 with probability ${q}. A distinguisher sees ${k === 2 ? 'two' : 'three'} independent bits from one of them. Find the statistical distance between what it could see, and its best chance of naming the source when a fair coin chose it. Three decimals are enough.`, [['Distance', D, 0.0006], ['Win chance', 0.5 + D / 2, 0.0006]], [
        `The order of the bits carries nothing, so sort the $2^{${k}}$ outcomes by their number of 1s`,
        `Gaps: ${w.map(([c, x, y], i) => `${i} ones: $${c === 1 ? '' : `${c} \\times `}|${x} - ${y}| = ${round(c * Math.abs(x - y), 6)}$`).join('; ')}`,
        `Half of the sum is ${round(D, 6)}, and the win chance is $\\frac12 + \\frac12 \\times ${round(D, 6)} = ${round(0.5 + D / 2, 6)}$`,
        `One bit alone gives ${one}. ${k === 2 ? 'Two' : 'Three'} give ${D > one + 1e-9 ? 'more' : 'the same, because no outcome changes which source is likelier'}, but never more than ${k} times as much, ${round(k * one, 2)}. That bound is what lets a proof add up small distances`], { data: { p, q, k } });
    }],
  ]),
  skill('bayes-leak', null, '7.2', [
    [1950, 140, (r) => {
      const n = int(r, 6, 18), L = LEAKS[pick(r, [0, 0, 0, 1, 1, 1, 1, 2, 3, 3, 4, 4, 4, 5, 5, 5, 5])](r, n); if (!L) return null; const [say, x, why] = L;
      return num(`${[8, 11, 18].includes(n) ? 'An' : 'A'} ${n}-bit key is uniform. A faulty chip reveals, with certainty, ${say}. Eve then makes her best single guess at the key. Averaged over all keys, she is right with probability $x/2^{${n}}$. What is $x$?`, x, [
        `Fix one leaked value $v$ that fits $N_v$ keys. It turns up with probability $N_v/2^{${n}}$, and then her guess is right with probability $1/N_v$`,
        `The two multiply to $1/2^{${n}}$, whatever $N_v$ is. Every possible leaked value adds exactly one right guess`,
        `So $x$ is the number of values the leak can take. ${why}`,
        `$x = ${x}$, against 1 without the leak`,
        `This is why a leak of $t$ bits costs at most $t$ bits of guessing security on average, however cleverly the bits are chosen`]);
    }],
  ]),
  // restored from the first edition of the book: the exponential form of the birthday bound
  skill('birthday', null, '7', [
    [1800, 90, (r) => { const p = int(r, 1, 18) / 20, N = pick(r, [int(r, 11, 999) * 1000, int(r, 11, 999) * 10000, 2 ** int(r, 12, 24)]), v = Math.sqrt(2 * N * Math.log(1 / (1 - p)));
      return num(`Session tokens are drawn uniformly from ${fmt(N)} values. Using $\\Pr[\\text{collision}] \\approx 1 - e^{-n^2/2N}$, after about how many tokens does the chance of a repeat reach ${round(p * 100, 0)}%? Answer to the nearest whole number; within 1% is accepted.`, Math.round(v), [`Set $e^{-n^2/2N} = ${round(1 - p, 2)}$, so $n^2 = 2N \\ln(1/${round(1 - p, 2)})$`, `$n^2 \\approx 2 \\times ${N} \\times ${round(Math.log(1 / (1 - p)), 4)} \\approx ${Math.round(v * v)}$`, `$n \\approx ${Math.round(v)}$. At 50% this is $1.18\\sqrt{N}$, and at $\\sqrt{2N}$ it is 63%`], { near: Math.max(1, v * 0.01) }); }],
  ]),
], lessons: { entropy: '7.3', birthday: '7', 'bayes-leak': '7.2', 'statistical-distance': '7.1' } };

// ---------- Chapter 8
export const ch8 = { skills: [
  skill('hybrids', 'Hybrid arguments', '8.3', [
    [1600, 110, (r) => {
      const d = int(r, 4, 6), q = int(r, 3, 5), xs = sample(r, range(2 ** d), q).map((v) => bn(v, d)), lv = range(d, (i) => new Set(xs.map((x) => x.slice(0, i))).size), n = lv.reduce((a, b) => a + b, 0), e = int(r, 40, 90);
      return num(`A binary tree has a secret seed at the top. Each node $s$ gives its children the two halves of $G(s)$. $F(x)$ is the leaf at the end of the path $x$, where 0 is left and 1 is right. $F$ is computed on ${listAnd(xs)}. A proof swaps every $G(s)$ that was used for random values, one node at a time. How many swaps?`, n, [
        `A node is used if some path goes through it, and it is replaced once however many paths share it`,
        `Different nodes on levels 0 to ${d - 1}: ${lv.join(' + ')} = ${n}. The leaves are not fed into $G$ again`,
        `Without sharing it would be $${q} \\times ${d} = ${q * d}$`,
        `If one output of $G$ can be told from random with advantage at most $\\varepsilon$, then these ${q} values of $F$ can be told from random with at most $${n}\\varepsilon$`]);
    }],
    [1800, 140, (r) => {
      const q = int(r, 3, 90), [G, A, B] = pick(r, [['G', 'A', 'B'], ['g', 'D', 'R'], ['G', 'T', 'S']]), kind = int(r, 0, 5) - 1;
      const L = [
        `Let world $H_i$ show ${q} values: the first $i$ are truly random, and the others are outputs of $${G}$ on fresh seeds.`,
        `$H_0$ is ${q} outputs of $${G}$, and $H_{${q}}$ is ${q} random values. Suppose $${A}$ tells them apart with advantage $\\delta$.`,
        `The ${q} steps from $H_0$ to $H_{${q}}$ add up to a gap of at least $\\delta$, so some step has a gap of at least $\\delta/${q}$.`,
        `$${B}$ gets one value $v$, picks $i$ at random, puts $v$ in place $i$, random values before it, and outputs of $${G}$ on seeds of its own after it. Then it runs $${A}$.`,
        `If $v$ came from $${G}$ this is $H_{i-1}$, and if $v$ is random it is $H_i$. So $${B}$ has advantage at least $\\delta/${q}$ on average.`,
        `No efficient test of one output has advantage above $\\varepsilon$, so $\\delta \\le ${q}\\varepsilon$.`];
      const bad = [
        [2, `The ${q} steps from $H_0$ to $H_{${q}}$ add up to a gap of at least $\\delta$, so every step has a gap of at least $\\delta/${q}$.`, `A sum of gaps bounds only the largest one, and single steps may be zero`],
        [3, `$${B}$ gets one value $v$, picks $i$ at random, puts $v$ in place $i$, random values before it, and outputs of $${G}$ on the seed behind $v$ after it. Then it runs $${A}$.`, `$${B}$ is given only $v$ and doesn't know the seed that produced it, if any`],
        [4, `If $v$ came from $${G}$ this is $H_{i-1}$, and if $v$ is random it is $H_i$. So $${B}$ has advantage at least $\\delta$.`, `$${B}$ sees only one step of the staircase, not the whole distance from top to bottom`],
        [5, `No efficient test of one output has advantage above $\\varepsilon$, so $\\delta \\le \\varepsilon$.`, `The advantage of $${B}$ is only the share $\\delta/${q}$, so a factor is missing in the bound`]];
      const f = kind < 0 || kind > 3 ? null : bad[kind], lines = f ? L.map((x, i) => (i === f[0] ? f[1] : x)) : L, spare = [`The number of values has to be a power of two for the argument`, `$${A}$ may behave unpredictably when shown a mixture of the two kinds`, `$${B}$ can't produce outputs of $${G}$, because $${G}$ is secret here`, `The seeds in one world have to be equal, or the values are not outputs of $${G}$`];
      const rs = f ? [f[2], ...sample(r, [...bad.filter((x) => x !== f).map((x) => x[2]), ...spare], 2)] : sample(r, [...bad.map((x) => x[2]), ...spare], 3);
      return Fl(r, `One output of $${G}$ is indistinguishable from random up to $\\varepsilon$. So ${q} independent outputs are, up to $${q}\\varepsilon$.`, lines, f ? f[0] : -1, rs, [
        f ? `Line ${f[0] + 1} fails. ${f[2]}` : `Every line holds`,
        `The worlds $H_0, \\ldots, H_{${q}}$ change one value at a time, and $${B}$ can build both neighbours of a step without knowing which kind of value it holds`,
        `$${A}$ was promised to work only between the end worlds. Between two worlds in the middle it still outputs something, and only the frequencies count`,
        `The price is the factor ${q}, which is why the number of values must stay polynomial`], { data: { kind } });
    }],
    [1950, 160, (r) => {
      const q = int(r, 4, 7), v = [int(r, 55, 98)]; while (v.length <= q) v.push(v[v.length - 1] + int(r, -20, 9)); if (Math.min(...v) < 3 || Math.max(...v) > 98) return null; const total = v[0] - v[q], gaps = range(q, (i) => v[i] - v[i + 1]), big = Math.max(...gaps.map(Math.abs)); if (total < 8 || !gaps.some((g) => g < 0)) return null;
      return nums(`$A$ sees ${q} values. In world $H_i$ the first $i$ are random and the rest pseudorandom. The table gives $\\Pr[A = 1]$. $B$ gets one value of unknown kind. It puts it in place $i$, random ones before it and pseudorandom after, and outputs what $A$ does. What is $B$'s advantage if $i$ is picked at random from 1 to ${q}? With the best fixed $i$?`, [["B's advantage", total / (100 * q), 0.0006], ['Best fixed place', big / 100, 0.0006]], [
        `With its value in place $i$, $B$ shows $A$ the world $H_{i-1}$ if the value is pseudorandom and $H_i$ if it is random`,
        `So for that $i$ the gap is $\\Pr[H_{i-1}] - \\Pr[H_i]$: ${gaps.map((g) => round(g / 100, 2)).join(', ')}`,
        `Averaged over $i$ the sum telescopes: $(${v[0] / 100} - ${v[q] / 100})/${q} = ${round(total / (100 * q), 4)}$`,
        `The best fixed place has a gap of ${big / 100}, in absolute value. $B$ could not know which place that is, so a proof relies on the average`,
        `This is a hybrid argument. Attacking ${q} values at once is at most ${q} times as effective as attacking one`], { show: { table: { head: ['World', ...range(q + 1, (i) => `$H_{${i}}$`)], rows: [['$\\Pr[A = 1]$', ...v.map((x) => String(x / 100))]] } } });
    }],
  ]),
  skill('reductions', null, '8.2', [
    [2000, 170, (r) => {
      const p = pick(r, primes(29, 101)), g = genRoot(r, p), n = p - 1, k = pick(r, range(6, (i) => i + 4).filter((d) => n % d === 0)), known = sample(r, range(n - 1, (i) => i + 1), k).map((e) => [pw(g, e, p), e]).sort((a, b) => a[0] - b[0]), x = int(r, 2, n - 1), h = pw(g, x, p); if (!k) return null;
      let t = 0; while (!known.some(([y]) => y === (h * pw(g, t, p)) % p)) t++; if (t < 2 || t > 6) return null; const y = (h * pw(g, t, p)) % p, e = known.find((u) => u[0] === y)[1];
      return nums(`A broken machine finds discrete logarithms to base ${g} modulo ${p}, but only for the ${k} inputs in the table. Use it all the same to find the $x$ from 0 to ${n - 1} with $${g}^x \\equiv ${h}$. If you disguised ${h} by multiplying it with ${g}^t for a fresh random $t$ each time, how many tries would you expect to need?`.replace(`with ${g}^t for`, `by $${g}^t$ for`).replace('multiplying it by', 'multiplying it by'), [['x', x], ['Expected tries', n / k]], [
        `Multiplying by $${g}^t$ adds $t$ to the logarithm, and for random $t$ the product is a uniformly random non-zero residue`,
        `Each try lands on one of the ${k} good inputs with probability $${k}/${n}$, so $${n}/${k} = ${n / k}$ tries on average`,
        `By hand, just multiply by ${g} until an entry appears: ${range(t + 1, (i) => (h * pw(g, i, p)) % p).join(', ')}. That took $t = ${t}$`,
        `${y} has logarithm ${e}, so $x \\equiv ${e} - ${t} \\equiv ${x} \\pmod{${n}}$`,
        `So discrete logarithms are hard for almost every input or for none. A solver for a small share of inputs is a solver for all of them`], { show: { table: { head: ['Input', ...known.map((u) => String(u[0]))], rows: [['Logarithm', ...known.map((u) => String(u[1]))]] } } });
    }],
  ]),
], lessons: { advantage: '8', reductions: '8.2', 'effort-in-bits': '8.1', negligible: '8.1', 'one-way-functions': '8.2', 'generic-discrete-logs': '20' } };

// ---------- Chapter 9
const P6 = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [1, 0, 2], [2, 1, 0]];
export const ch9 = { skills: [
  skill('perfect-secrecy', null, '9.1', [
    [2050, 200, (r) => {
      const o = shuffle(r, range(6)), N = int(r, 5, 40), a = int(r, 1, N - 1), cs = sample(r, [...'PQRSTUVWXYZ'], 3), par = (k) => (o[k] < 3 ? 0 : 1); if (2 * a === N) return null; const g = int(r, 0, 5), same = pick(r, range(6).filter((k) => k !== g && par(k) === par(g))), other = pick(r, range(6).filter((k) => par(k) !== par(g))), sm = Math.min(same, other), lg = Math.max(same, other), val = (k) => (par(k) === par(g) ? a : N - a);
      return nums(`A cipher has three messages, three ciphertexts and the six keys below. Keys are chosen with unequal probabilities, and yet the cipher is perfectly secret. Key ${g + 1} is used ${a} time${a === 1 ? '' : 's'} in ${3 * N}. How many times in ${3 * N} are keys ${sm + 1} and ${lg + 1} used?`, [[`Key ${sm + 1}`, val(sm)], [`Key ${lg + 1}`, val(lg)]], [
        `Perfect secrecy: each ciphertext is equally likely under all three messages. Each key uses each ciphertext once, so every pair of a message and a ciphertext must have probability $1/3$, or ${N} in ${3 * N}`,
        `Any such pair is served by exactly two keys, so those two add up to ${N}`,
        `Two keys that agree in one column form such a pair. Key ${g + 1} agrees somewhere with keys ${range(6).filter((k) => par(k) !== par(g)).map((k) => k + 1).join(', ')}, so each of those is used $${N} - ${a} = ${N - a}$ times`,
        `The other keys, ${range(6).filter((k) => k !== g && par(k) === par(g)).map((k) => k + 1).join(' and ')}, each agree with one of these, so they are used ${a} time${a === 1 ? '' : 's'} like key ${g + 1}`,
        `So a uniform key is not necessary for perfect secrecy when there are more keys than messages. With exactly as many keys as messages and ciphertexts, Shannon's theorem forces it`],
      { show: { table: { head: ['Key', '$m_1$', '$m_2$', '$m_3$'], rows: range(6, (k) => [String(k + 1), ...P6[o[k]].map((c) => cs[c])]) } } });
    }],
  ]),
  skill('pad-reuse', null, '9', [
    [1950, 150, (r) => {
      const pads = sample(r, [1, 2, 3, 4, 5, 6, 7], 4), deps = range(15, (i) => i + 1).filter((m) => pads.reduce((t, p, i) => ((m >> i) & 1 ? t ^ p : t), 0) === 0), K = [0, int(r, 1, 65535), int(r, 1, 65535), 0, int(r, 1, 65535)]; if (deps.length !== 1) return null;
      const pad = (p) => (p & 1 ? K[1] : 0) ^ (p & 2 ? K[2] : 0) ^ (p & 4 ? K[4] : 0), M = range(4, () => int(r, 0, 65535)), C = M.map((m, i) => m ^ pad(pads[i])), on = range(4).filter((i) => (deps[0] >> i) & 1), x = on.reduce((t, i) => t ^ M[i], 0), name = (p) => ['$K_1$', '$K_2$', '$K_3$'].filter((_, i) => (p >> i) & 1).join(' ⊕ ');
      return text(`To save key material, four 16-bit messages are encrypted with pads made from three random ones, $K_1$, $K_2$ and $K_3$. Eve sees the table. Exactly one XOR of messages is exposed to her. What is its value, in hex?`, hx(x, 4), 'four hex digits, like 03AF', [
        `XOR some ciphertexts and the messages and the pads XOR separately. The messages stand alone only when the pads cancel completely`,
        `The pads of ${on.map((i) => i + 1).join(', ')} cancel: ${on.map((i) => `(${name(pads[i])})`).join(' ⊕ ')} = 0`,
        `So $M_${on.join(' \\oplus M_').replace(/\d/g, (d) => Number(d) + 1)}$ = ${on.map((i) => hx(C[i], 4)).join(' ⊕ ')} = ${hx(x, 4)}`,
        `Every other combination still carries a uniformly random pad and tells her nothing`,
        `Three pads hold 48 random bits, and four messages need 64. Mixing pads makes them look different and creates no new randomness`],
      { show: { table: { head: ['Message', 'Pad', 'Ciphertext'], rows: range(4, (i) => [String(i + 1), name(pads[i]), hx(C[i], 4)]) } } });
    }],
  ]),
], lessons: { 'pad-reuse': '9', posteriors: '9.2', 'perfect-secrecy': '9.1', 'otp-limits': '9' } };

// restored from the first edition of the book: toy RC4 output, which the key-schedule levels do not reach
export const ch10 = { skills: [
  skill('rc4', null, '10.4', [
    [1750, 130, (r) => { const S = perm(r, 8), n = 3; let i = 0, j = 0; const T = [...S], out = [], st = []; for (let t = 0; t < n; t++) { i = (i + 1) % 8; j = (j + T[i]) % 8; [T[i], T[j]] = [T[j], T[i]]; const u = (T[i] + T[j]) % 8; out.push(T[u]); st.push(`$i = ${i}$, $j = ${j}$, swap to get ${T.join(' ')}, output S[${u}] = ${T[u]}`); }
      return text('Toy RC4 works mod 8 on the array $S$ below, with $i = j = 0$ at the start. Each step does: add 1 to $i$; add $S[i]$ to $j$; swap $S[i]$ and $S[j]$; output $S[S[i] + S[j]]$. Indices are mod 8. What are the first three outputs?', out.join(' '), 'three digits, like 5 0 2', st, { show: box(S) }); }],
  ]),
], lessons: { lfsr: '10', malleability: '10.3', 'prg-games': '10.1', 'nonce-discipline': '10.3', rc4: '10.4', chacha: '10.2' } };
export const ch11 = { lessons: { 'feistel-rounds': '11', 'des-attacks': '11.2', 'prp-distinguish': '11.3', 'diffusion-linearity': '11.1', 'des-design': '11.1' } };
