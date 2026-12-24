// Chapter 11, the deeper pass: a cipher as a permutation that must look random, why Feistel rounds invert, what two and three rounds leak, linearity, and the cost of key search.
import { Fl, Or, S, bn, h1, hx, int, num, nums, pick, range, sample, shuffle, skill, text, tick } from './lib.js';

const S1 = [[14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7], [0, 15, 7, 4, 14, 2, 13, 1, 10, 6, 12, 11, 9, 5, 3, 8], [4, 1, 14, 8, 13, 6, 2, 11, 15, 12, 9, 7, 3, 10, 5, 0], [15, 12, 8, 2, 4, 9, 1, 7, 5, 11, 3, 14, 10, 0, 6, 13]];
const fact = (m) => (m < 2 ? 1 : m * fact(m - 1));
const weight = (v) => bn(v, 16).split('').filter((c) => c === '1').length;
const rank8 = (cols) => { const a = [...cols]; let rk = 0; for (let bit = 7; bit >= 0; bit--) { const i = a.findIndex((v, j) => j >= rk && (v >> bit) & 1); if (i < 0) continue; [a[rk], a[i]] = [a[i], a[rk]]; for (let j = 0; j < 8; j++) if (j !== rk && (a[j] >> bit) & 1) a[j] ^= a[rk]; rk++; } return rk; };

export default [
  skill('prp-distinguish', 'A cipher against a random permutation', 11, [
    [1150, 50, (r) => {
      const m = int(r, 3, 8), K = int(r, 2, 2000), all = fact(m);
      return nums(`A toy cipher scrambles the ${m} symbols 0 to ${m - 1} and has ${K} keys. How many permutations of the symbols exist, and at least how many of them does no key produce?`, [['Permutations', all], ['Never produced', Math.max(0, all - K)]], [`There are $${m}! = ${all}$ ways to rearrange ${m} symbols`, `Each key picks one permutation, so at most ${K} are ever used${K >= all ? ', which here could be all of them' : `: at least $${all} - ${K} = ${all - K}$ are never produced`}`, `For real sizes the gap is unimaginable: $2^{128}$ keys against $(2^{128})!$ permutations. That is no flaw. Security asks only that the few permutations a cipher has cannot be told from a random one`]);
    }],
    [1500, 90, (r) => {
      const st = [
        S('$E_k(x) = x \\oplus k$', 1, '$E_k(x) \\oplus E_k(x\') = x \\oplus x\'$ for every key: two queries expose it.', 'xor'),
        S('$E_k(x) = x + k \\bmod 2^{128}$', 1, 'The difference $E_k(x) - E_k(x\')$ always equals $x - x\'$.', 'add'),
        S('$E_k(x) = k \\cdot x$ in the field of $2^{128}$ elements, with $k \\ne 0$', 1, 'It is linear: $E_k(x \\oplus x\') = E_k(x) \\oplus E_k(x\')$, which three queries check.', 'mul'),
        S('$E_k$ moves the 128 bit positions of $x$ around in an order chosen by the key', 1, 'The number of 1 bits never changes. A single query on a block with one 1 bit shows it.', 'bitperm'),
        S('One Feistel round whose round function is a secure pseudorandom function', 1, 'The left half of the output is the right half of the input, in the clear.', 'f1'),
        S('Two Feistel rounds with independent secure pseudorandom round functions', 1, 'Encrypt $(L, R)$ and $(L\', R)$: the left halves of the outputs differ by exactly $L \\oplus L\'$.', 'f2'),
        S('Three Feistel rounds with independent secure pseudorandom round functions', 0, 'Luby and Rackoff proved three rounds secure against chosen plaintexts.', 'f3'),
        S('$E_k(x) = \\text{AES}_k(x) \\oplus c$ for a fixed public block $c$', 0, 'XOR the constant away and any test for this cipher becomes a test for AES.', 'const'),
        S('$E_k(x) = \\text{AES}_k(x \\oplus c)$ for a fixed public block $c$', 0, 'A public change of the input does not help: the attacker could have made it herself.', 'inconst'),
        S('AES, except that the outputs for inputs 0 and 1 are swapped', 0, 'It is AES with a public relabelling of two inputs, so it is exactly as hard to distinguish.', 'swap'),
        S('A cipher with $E_k(0) = 0$ for every key', 1, 'A random permutation sends 0 to 0 with probability $2^{-128}$. One query settles it.', 'fixed'),
        S('AES with all but 20 bits of the key set to zero', 1, 'Try all $2^{20}$ keys against two known blocks. Efficient attackers can afford that.', 'short'),
      ];
      return tick(r, 'Take AES to be a secure pseudorandom permutation on 128-bit blocks. Which of these ciphers can an efficient attacker tell from a random permutation with a few chosen plaintexts?', shuffle(r, st), { head: 'Cipher', words: ['can be told apart', 'cannot'] });
    }],
    [1650, 100, (r) => {
      const kind = pick(r, ['valid', 'sum', 'small']), n = kind === 'small' ? int(r, 32, 256) : int(r, 100, 256), a = kind === 'small' ? Math.ceil(n / 2) - int(r, 0, 1) : Math.max(8, Math.floor(n / 2) - int(r, 20, 36)), e = 2 * a - n - 1; if (kind !== 'small' && (n < 44 || e > -40)) return null;
      const lines = [`A random permutation and a random function behave identically until the function gives the same output for two different inputs, which a permutation never does.`, `Among $q$ outputs of a random function there are about $q^2/2$ pairs, each equal with probability $2^{-${n}}$, so a repeat appears with probability at most about $q^2/2^{${n + 1}}$.`, `Here $q = 2^{${a}}$, so that bound is $2^{${kind === 'sum' ? a - n - 1 : e}}$.`, `That is far too small to matter, so the cipher may stand in for a random function.`];
      const bad = { valid: -1, sum: 2, small: 3 }[kind], why = { sum: [`$q^2 = 2^{${2 * a}}$, not $2^{${a}}$: the bound is $2^{${e}}$`, 'the number of pairs is $q$, not $q^2/2$', 'a permutation can repeat outputs too'], small: [`$2^{${e}}$ is not small: among this many blocks a repeat is a real possibility, and its absence gives the cipher away`, 'the bound should have $2^{n}$ in place of $2^{n+1}$, which makes it negligible', 'a secure cipher never repeats an output'], valid: ['the bound counts pairs twice', 'a random function cannot repeat outputs', 'the exponent is computed wrongly'] }[kind];
      return Fl(r, `A secure cipher with ${n}-bit blocks can be treated as a random function while $2^{${a}}$ blocks are processed under one key.`, lines, bad, why, [bad < 0 ? `Every line holds: $2 \\times ${a} - ${n} - 1 = ${e}$, a negligible chance` : `Line ${bad + 1} fails: ${why[0]}`, `This is the switching lemma. A permutation differs from a function only by never colliding, and collisions need about $2^{n/2}$ blocks`, `It is why 64-bit blocks are retired: $2^{32}$ blocks is only 32 GB`], { data: { kind, n, a } });
    }],
  ]),
  skill('feistel-rounds', null, 11, [
    [1650, 100, (r) => {
      const rounds = int(r, 2, 32), w = int(r, 4, 128);
      return Or(`A Feistel cipher with ${rounds} rounds on ${2 * w}-bit blocks can be decrypted using its round function $f$ only in the forward direction.`, [
        `One round sends $(L, R)$ to $(R,\\ L \\oplus f(k, R))$. Define a candidate inverse $\\sigma_k(A, B) = (B \\oplus f(k, A),\\ A)$ on pairs of ${w}-bit halves.`,
        `Feed the round's output to $\\sigma_k$. Its first argument is $A = R$, so it computes $f(k, R)$, the very value the round used.`,
        `Its first output is therefore $(L \\oplus f(k, R)) \\oplus f(k, R) = L$, because any value XORed with itself is zero, and its second output is $R$.`,
        `So $\\sigma_k$ undoes one round, whatever function $f$ is.`,
        `Apply $\\sigma$ with the keys $k_{${rounds}}, \\ldots, k_1$ in that order: each step strips the outermost remaining round, and after ${rounds} steps the plaintext is left.`,
      ], [`The right half passes through untouched, so the receiver can recompute the mask and XOR it away`, `Nothing in the argument inverts $f$. It may lose information, as the 6-to-4-bit S-boxes of DES do`, `Decryption is the same circuit with the round keys reversed`]);
    }],
    [1700, 100, (r) => {
      const w = int(r, 4, 128), i = int(r, 1, 16), kind = pick(r, ['valid', 'circular', 'over']), circ = kind === 'circular';
      const lines = [`Suppose the round outputs $(A, B)$, so $A = R$ and $B = L \\oplus f(k_{${i}}, ${circ ? 'L' : 'R'})$.`, `The first equation gives $R = A$ outright.`, circ ? `With the output known, $f(k_{${i}}, L)$ can be computed forwards, and then $L = B \\oplus f(k_{${i}}, L)$.` : `With $R$ known, $f(k_{${i}}, R)$ can be computed forwards, and then $L = B \\oplus f(k_{${i}}, A)$.`, `So every output comes from exactly one input, which makes the round a bijection on ${2 * w}-bit blocks.`, kind === 'over' ? `So without $k_{${i}}$ the output of this one round reveals neither half of its input.` : `The argument never inverted $f$, so $f$ may be many-to-one.`];
      const bad = { valid: -1, circular: 2, over: 4 }[kind], why = { circular: ['computing $f(k, L)$ needs $L$, the value being solved for. With $f(k, L) = L$ every input gives $B = 0$', 'the XOR can only cancel when $f$ itself can be inverted, and nobody assumed that here', 'the receiver does not know the round key, so $f$ cannot be computed forwards at all'], over: ['$A = R$: the right half of the input is copied to the output in the clear', 'a bijection keeps every input apart, so no bijection can ever hide its input', '$f$ was never assumed to be invertible, so its output may repeat for two inputs'], valid: ['$f$ must be invertible for the XOR to cancel', 'the equation for $B$ cannot be solved for $L$', 'a bijection needs halves of different widths'] }[kind];
      return Fl(r, `Round ${i} of a cipher, which sends ${w}-bit halves $(L, R)$ to $(R,\\ L \\oplus f(k_{${i}}, ${circ ? 'L' : 'R'}))$, ${kind === 'over' ? 'is a bijection that hides its input' : 'is a bijection whatever the function $f$ is'}.`, lines, bad, why, [bad < 0 ? 'Every line holds: this is why a Feistel round always inverts' : `Line ${bad + 1} fails: ${why[0]}`, circ ? `The Feistel trick depends on feeding $f$ the half that survives untouched. Feed it the half being masked and the round is a bijection only if $x \\mapsto x \\oplus f(k, x)$ happens to be one` : `Invertible and secure are separate questions: the wiring gives the first for free and says nothing about the second`], { data: { kind } });
    }],
    [1900, 150, (r) => {
      const R = int(r, 0, 15), [L, L2] = sample(r, range(16), 2), d = L ^ L2, st = [];
      for (let b = 0; b < 6; b++) {
        const mode = pick(r, ['feistel', 'feistel', 'random', 'right']); let o1, o2;
        if (mode === 'feistel') { const f1 = int(r, 0, 15), f2 = range(16, () => int(r, 0, 15)); o1 = [L ^ f1, R ^ f2[L ^ f1]]; o2 = [L2 ^ f1, R ^ f2[L2 ^ f1]]; } else { o1 = [int(r, 0, 15), int(r, 0, 15)]; o2 = mode === 'right' ? [int(r, 0, 15), o1[1] ^ d] : [int(r, 0, 15), int(r, 0, 15)]; }
        if (o1[0] === o2[0] && o1[1] === o2[1]) return null;
        const ok = (o1[0] ^ o2[0]) === d, x = h1(o1[0] ^ o2[0]);
        st.push(S(`${h1(L)}${h1(R)} → ${h1(o1[0])}${h1(o1[1])} and ${h1(L2)}${h1(R)} → ${h1(o2[0])}${h1(o2[1])}`, ok, ok ? `Left digits: ${h1(o1[0])} ⊕ ${h1(o2[0])} = ${x}, as two rounds force.` : `Left digits: ${h1(o1[0])} ⊕ ${h1(o2[0])} = ${x}, not ${h1(d)}.`, 'box'));
      }
      return tick(r, `Each box encrypts a byte, split into hex digits $L$ and $R$. It is either two Feistel rounds $(L, R) \\mapsto (R,\\ L \\oplus f_i(R))$ with unknown $f_1, f_2$, or a random permutation. Each encrypted ${h1(L)}${h1(R)} and ${h1(L2)}${h1(R)}. Which boxes could be Feistel?`, st, { head: 'Answers', words: ['could be Feistel', 'cannot be'], lead: [`The two inputs share $R$, so $f_1(R)$ is the same in both. After round 1 the right halves are $L \\oplus f_1(R)$ and $L' \\oplus f_1(R)$, which differ by $L \\oplus L' = ${h1(d)}$`, `Round 2 moves that right half to the left of the output unchanged. So the left output digits must XOR to ${h1(d)}`] });
    }],
    [2000, 150, (r) => {
      const [L, L2] = sample(r, range(256), 2), R = int(r, 0, 255), d = L ^ L2;
      return Or(`Three Feistel rounds $(L, R) \\mapsto (R,\\ L \\oplus f_i(R))$ on byte halves, whatever $f_1, f_2, f_3$ are, can be told from a random permutation by an attacker who may also ask for decryptions.`, [
        `Encrypt $(\\text{${hx(L)}}, \\text{${hx(R)}})$ and $(\\text{${hx(L2)}}, \\text{${hx(R)}})$, getting $(S, T)$ and $(S', T')$. The right halves agree, so the values $X, X'$ entering round 2 on the right differ by exactly ${hx(L)} ⊕ ${hx(L2)} = ${hx(d)}.`,
        `Round 3 computed $T' = X' \\oplus f_3(S')$. So in a request to decrypt $(S',\\ T' \\oplus \\text{${hx(d)}})$, undoing round 3 gives $X' \\oplus \\text{${hx(d)}} = X$, the middle value of the first encryption.`,
        `Undoing round 2 then gives the right half $S' \\oplus f_2(X)$. The first encryption had $S = \\text{${hx(R)}} \\oplus f_2(X)$, so this right half equals $\\text{${hx(R)}} \\oplus S \\oplus S'$.`,
        `The attacker checks whether the decryption's right half is $\\text{${hx(R)}} \\oplus S \\oplus S'$. The Feistel cipher always passes, and a random permutation passes with probability about $1/256$.`,
      ], [`Two encryptions set up a known difference in the middle. One decryption steers the second computation back onto the first one's middle value`, `Then the same unknown $f_2(X)$ appears twice and cancels`, `This is why three rounds give only a pseudorandom permutation, and four are needed once the attacker has a decryption oracle`]);
    }],
  ]),
  skill('diffusion-linearity', 'Diffusion and the price of linearity', 11, [
    [1150, 40, (r) => {
      const a = int(r, 0, 65535), b = int(r, 0, 65535), x = a ^ b; if (!x) return null;
      return num(`Flipping one plaintext bit changes a 16-bit ciphertext from ${hx(a, 4)} to ${hx(b, 4)}, in hex. How many of the 16 bits changed?`, weight(x), [`XOR the two: ${hx(a, 4)} ⊕ ${hx(b, 4)} = ${hx(x, 4)}`, `In binary that is ${bn(x, 16).replace(/(.{4})/g, '$1 ').trim()}, with ${weight(x)} ones`, `Good diffusion flips each bit with probability one half, so 8 on average. One trial varies a lot: only the average over many pairs is a fair test`]);
    }],
    [1750, 150, (r) => {
      let M; do M = range(8, () => int(r, 1, 255)); while (rank8(M) < 8);
      const c = int(r, 0, 255), E = (x) => range(8).reduce((t, i) => ((x >> i) & 1 ? t ^ M[i] : t), c), wt = pick(r, [2, 3, 3, 4]), bits = sample(r, range(8), wt).sort((p, q) => p - q), x = bits.reduce((t, i) => t | (1 << i), 0), even = wt % 2 === 0;
      return text(`A cipher on bytes is built only from XORs with key bits, bit permutations and linear maps: its S-boxes were replaced by XOR circuits. An attacker has the ciphertexts below, in hex. What is the ciphertext of ${hx(x)}?`, hx(E(x)), 'two hex digits', [`Every part is linear over bits or adds a constant, so the whole cipher is $E(x) = Mx \\oplus c$ for some fixed matrix $M$ and constant $c$`, `${hx(x)} is the XOR of ${bits.map((i) => hx(1 << i)).join(', ')}. XOR their ciphertexts: ${bits.map((i) => hx(E(1 << i))).join(' ⊕ ')} = ${hx(bits.reduce((t, i) => t ^ E(1 << i), 0))}`, even ? `That XOR of ${wt} ciphertexts cancels the constant $c$. Put it back by XORing in $E(00)$ = ${hx(c)}: the answer is ${hx(E(x))}` : `An odd number of ciphertexts keeps exactly one copy of $c$, so that is the answer: ${hx(E(x))}`, `Nine known blocks give the whole cipher without the key. Only a non-linear part stops this, and in DES the S-boxes are the only one`], { show: { table: { head: ['Plaintext', 'Ciphertext'], rows: [0, 1, 2, 4, 8, 16, 32, 64, 128].map((v) => [hx(v), hx(E(v))]) } } });
    }],
  ]),
  skill('des-design', 'How DES is put together', 11, [
    [1250, 70, (r) => {
      const [a, b] = sample(r, range(64), 2), look = (v) => { const row = ((v >> 5) << 1) | (v & 1), col = (v >> 1) & 15; return [row, col, S1[row][col]]; }, [ra, ca, oa] = look(a), [rb, cb, ob] = look(b);
      return nums(`The DES S-box $S_1$ is below. The outer two bits of a 6-bit input choose the row, 0 to 3, and the middle four choose the column, 0 to 15. What does it output for ${bn(a, 6)} and for ${bn(b, 6)}? Answer in decimal.`, [[bn(a, 6), oa], [bn(b, 6), ob]], [`${bn(a, 6)}: outer bits ${bn(ra, 2)} give row ${ra}, middle bits ${bn(ca, 4)} give column ${ca}, where the table holds ${oa}`, `${bn(b, 6)}: outer bits ${bn(rb, 2)} give row ${rb}, middle bits ${bn(cb, 4)} give column ${cb}, where the table holds ${ob}`, `Six bits in, four out: the box loses information and has no inverse. The Feistel structure never needs one`], { show: { table: { head: ['Row', ...range(16, (i) => `${i}`)], rows: S1.map((row, i) => [`${i}`, ...row.map((v) => `${v}`)]) } } });
    }],
    [1500, 80, (r) => {
      const v = () => r() < 0.5, st = []; let x;
      x = v(); st.push(S(`The initial permutation ${x ? 'adds to' : 'adds nothing to'} the strength of DES.`, !x, 'It is a fixed public wiring that anyone can undo. It was there for 1970s hardware.', ['ip', x]));
      x = v(); st.push(S(`The S-boxes are ${x ? 'one of several non-linear parts' : 'the only non-linear part'} of a DES round.`, !x, 'Expansion, key XOR and the permutation $P$ are all linear over bits.', ['nonlinear', x]));
      x = v(); st.push(S(`DES decryption ${x ? 'needs' : 'never needs'} the inverse of an S-box.`, !x, 'The boxes map 6 bits to 4 and have no inverse. A Feistel round is undone by recomputing $f$ forwards.', ['inverse', x]));
      x = v(); st.push(S(`In practice DES fell to ${x ? 'differential cryptanalysis' : 'exhaustive search of its 56-bit key'}.`, !x, 'The differential attack needs $2^{47}$ chosen plaintexts, which nobody can collect. Trying all keys takes hours.', ['fell', x]));
      x = v(); st.push(S(`Decryption runs the same rounds with the subkeys in ${x ? 'the same' : 'reverse'} order.`, !x, 'Each round is undone by the same structure, outermost first.', ['order', x]));
      x = v(); st.push(S(`The theorem of Luby and Rackoff ${x ? 'proves' : 'does not prove'} that 16-round DES is a secure permutation.`, !x, 'The theorem assumes each round function is an independent secure pseudorandom function. A DES round is a small public circuit, and all its subkeys come from one key.', ['luby', x]));
      x = v(); st.push(S(`XORing in the subkey ${x ? 'changes' : 'leaves unchanged'} the XOR difference between two inputs.`, !x, '$(x \\oplus k) \\oplus (x\' \\oplus k) = x \\oplus x\'$. Differences are disturbed only inside the S-boxes.', ['diff', x]));
      x = v(); st.push(S(`Triple DES was retired mainly because of its ${x ? 'key length' : '64-bit block'}.`, !x, 'Its 112 bits of strength are enough. With 64-bit blocks, ciphertext blocks start to repeat after about $2^{32}$ blocks.', ['block', x]));
      x = v(); st.push(S(`The 8 parity bits of a DES key ${x ? 'add to' : 'add nothing to'} the work of a key search.`, !x, 'They are determined by the other 56 bits.', ['parity', x]));
      x = v(); st.push(S(`With every S-box replaced by a linear map, DES would ${x ? 'still take about $2^{55}$ trials to break' : 'fall to linear algebra from a few known blocks'}.`, !x, 'The whole cipher would be an affine map of plaintext and key bits.', ['linear', x]));
      x = v(); st.push(S(`The permutation $P$ sends the four output bits of one S-box to ${x ? 'the same S-box' : 'different S-boxes'} in the next round.`, !x, 'That is how a change in one box spreads to several in the next round, and to the whole block within a few rounds.', ['spread', x]));
      return tick(r, 'Which of these statements about DES are true?', shuffle(r, st), { head: 'Statement', words: ['is true', 'is false'] });
    }],
  ]),
  skill('des-attacks', null, 11, [
    [1200, 60, (r) => {
      const k = int(r, 40, 128), s = int(r, 20, 50), n = pick(r, [64, 128]);
      return nums(`A cipher has a ${k}-bit key and ${n}-bit blocks. A machine tries $2^{${s}}$ keys a second against one known plaintext block and its ciphertext. On average the right key turns up after $2^x$ seconds, and about $2^y$ wrong keys also fit the pair. Give $x$ and $y$.`, [['x', k - 1 - s], ['y', k - n]], [`On average half the keys are tried: $2^{${k - 1}}$ trials, at $2^{${s}}$ a second, is $2^{${k - 1 - s}}$ seconds`, `A wrong key sends the plaintext to the right ciphertext with probability $2^{-${n}}$, and there are about $2^{${k}}$ wrong keys: $2^{${k - n}}$ of them fit`, k > n ? `With more keys than blocks, one pair cannot single out the key. A second pair cuts the survivors to about $2^{${k - 2 * n}}$` : `That is ${k === n ? 'about one' : 'far less than one'}, so ${k === n ? 'a second pair is needed to be sure' : 'a key that fits is almost surely the right one'}`, `Each extra key bit doubles the time. That, and nothing cleverer, is what retired 56-bit DES`]);
    }],
    [1450, 70, (r) => {
      const n = int(r, 40, 256), x = Math.floor(n / 2) - int(r, 0, 19), t = n + 1 - 2 * x;
      return num(`Two equal ciphertext blocks under one key leak the XOR of two plaintext blocks in common modes. Among $q$ blocks this happens with probability about $q^2/2^{n+1}$. For a cipher with ${n}-bit blocks, a protocol wants that chance to stay at or below $2^{-${t}}$. It may encrypt at most $2^x$ blocks per key. What is $x$?`, x, [`Set $q = 2^x$: the chance is $2^{2x - ${n + 1}}$`, `$2x - ${n + 1} \\le -${t}$ gives $x \\le ${x}$`, `The limit is set by the block size alone, however long the key is. For 64-bit blocks a repeat is likely by $2^{32}$ blocks, which is 32 GB: the reason Triple DES was withdrawn`]);
    }],
    [1700, 90, (r) => {
      const k = int(r, 40, 128), n = int(r, 32, 128); if (2 * k <= n) return null;
      const t = Math.floor((2 * k) / n) + 1;
      return nums(`Double encryption uses two independent ${k}-bit keys on ${n}-bit blocks. A meet-in-the-middle attack with one known pair keeps every pair of keys that agree in the middle. About $2^x$ wrong key pairs survive. How many known pairs in total are needed before the expected number of wrong survivors is below 1?`, [['x', 2 * k - n], ['Known pairs', t]], [`There are $2^{${2 * k}}$ key pairs, and a wrong one agrees on a ${n}-bit middle value with probability $2^{-${n}}$: $2^{${2 * k - n}}$ survive`, `Each further known pair cuts the survivors by another factor $2^{${n}}$: after $t$ pairs, $2^{${2 * k} - ${n}t}$`, `That is below 1 once $${n}t > ${2 * k}$, so $t = ${t}$`, `The table finds matches cheaply, but a match is only a candidate. Counting false matches is part of every key-recovery attack`]);
    }],
    [1850, 100, (r) => {
      const rr = int(r, 2, 9), k = int(r, 40, 256), n = pick(r, [64, 128]), hi = Math.ceil(rr / 2), lo = Math.floor(rr / 2), t = Math.floor((rr * k) / n) + 1;
      return nums(`A design encrypts ${rr} times in a row with ${rr} independent ${k}-bit keys, on ${n}-bit blocks. The best meet-in-the-middle attack tabulates one side and searches the other, taking the smaller side for the table. It needs $2^x$ cipher runs for its search, $2^y$ table entries, and how many known pairs to leave under one wrong candidate on average?`, [['x', hi * k], ['y', lo * k], ['Known pairs', t]], [`Cut the chain into ${lo} stage${lo > 1 ? 's' : ''} and ${hi}. Tabulate the middle value for every key choice on the short side: $2^{${lo * k}}$ entries`, `Search the long side: $2^{${hi * k}}$ key choices, each looked up in the table`, `All $2^{${rr * k}}$ combinations are tested implicitly, each fitting a pair by chance with probability $2^{-${n}}$: $${n}t > ${rr * k}$ needs $t = ${t}$`, `Stacking ${rr} encryptions buys about ${hi * k} bits of work, not ${rr * k}. ${rr === 3 ? 'This is Triple DES: 112 bits from 168' : 'An attacker can always split a chain in the middle'}`]);
    }],
  ]),
];
