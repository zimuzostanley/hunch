// Chapters 12 and 13 of the full subject: what each layer of AES is for, the key schedule run backwards, counting active S-boxes, and the modes that turn a block cipher into a cipher.
import { AES, F16, Fl, Or, S, SBOX, T4, bn, box, gmul, h1, hs, hsp, hx, int, listAnd, num, nums, pick, range, sample, shuffle, skill, text, tick } from './lib.js';

const INV = range(256, (y) => SBOX.indexOf(y)), RCON = [1, 2, 4, 8, 16, 32, 64, 128, 0x1b, 0x36], NR = { 128: 10, 192: 12, 256: 14 };
const word = (r) => range(4, () => int(r, 0, 255)), xw = (a, b) => a.map((v, i) => v ^ b[i]), g8 = (v) => hx(v, 8);
const bound = (B, R) => B * B * Math.floor(R / 4) + (R % 4 ? B : 0); // even R: blocks of four rounds, and two left over

// ---------- Chapter 12
export const ch12 = { skills: [
  skill('aes-bytes', null, '12.1', [
    [1350, 50, (r) => {
      const a = int(r, 0x10, 0xff), k = int(r, 1, 3), seq = [a]; for (let i = 0; i < k; i++) seq.push(gmul(seq[i], 2, AES));
      return text(`In the AES field a byte stands for a polynomial, bits as coefficients. Multiplying by {02} is xtime: shift left one place, and if a 1 fell off the top, XOR in {1B}. What is {${hx(a)}} times {${hx(2 ** k)}}?`, hx(seq[k]), 'two hex digits, like 3F', [
        `{${hx(2 ** k)}} is $x^{${k}}$, so this is ${k === 1 ? 'one doubling' : `${k} doublings in a row`}`,
        ...range(k, (i) => { const x = seq[i]; return `${bn(x)} shifted is ${bn((x << 1) & 255)}${x & 128 ? `; a 1 fell off, so XOR 00011011 to get ${bn(seq[i + 1])}` : ', and nothing fell off'}: {${hx(seq[i + 1])}}`; }),
        `The 1 that falls off stands for $x^8$, and $x^8 = x^4 + x^3 + x + 1$ in this field: that is {1B}`]);
    }],
    [1900, 150, (r) => {
      const cols = range(32, (i) => (2 ** i) >>> 0); for (let t = 0; t < 90; t++) { const i = int(r, 0, 31), j = int(r, 0, 31); if (i !== j) cols[i] = (cols[i] ^ cols[j]) >>> 0; }
      const c = (int(r, 0, 65535) * 65536 + int(r, 0, 65535)) >>> 0, E = (x) => (cols.reduce((t, v, i) => ((x >>> i) & 1 ? t ^ v : t), 0) ^ c) >>> 0, w = () => (int(r, 1, 65535) * 65536 + int(r, 0, 65535)) >>> 0;
      const three = r() < 0.5, P = w(), Q = w(), R = w(), X = (three ? P ^ Q ^ R : P ^ Q) >>> 0, ins = three ? [P, Q, R] : [0, P, Q], v = E(X); if (new Set([P, Q, R, X]).size < 4) return null;
      return text(`A variant of AES leaves out SubBytes in every round. Everything else, the key schedule included, is unchanged. Take a 32-bit toy of it. Under one unknown key it encrypted the inputs in the table. What does it give for the input ${g8(X)}?`, g8(v), 'eight hex digits, like 0A1B2C3D', [
        `Without SubBytes each step is linear over bits: ShiftRows moves bits, MixColumns multiplies by constants, and AddRoundKey XORs a fixed key. So $E(x) = L(x) \\oplus c$ with $L$ linear`,
        three ? `${g8(X)} = ${ins.map(g8).join(' ⊕ ')}, and with three terms the constant appears three times, which is once: $E(P \\oplus Q \\oplus R) = E(P) \\oplus E(Q) \\oplus E(R)$` : `${g8(X)} = ${g8(P)} ⊕ ${g8(Q)}, so $E(P \\oplus Q) = L(P) \\oplus L(Q) \\oplus c = E(P) \\oplus E(Q) \\oplus E(0)$`,
        `${ins.map((x) => g8(E(x))).join(' ⊕ ')} = ${g8(v)}`,
        `No key was found and none was needed. With 33 well-chosen inputs Eve could encrypt and decrypt everything. The S-box is the only step that stops this`],
      { show: { table: { head: ['Input', 'Output'], rows: ins.map((x) => [g8(x), g8(E(x))]) } }, data: { cols, c } });
    }],
  ]),
  skill('wide-trail', 'Counting active S-boxes', '12.1', [
    [1700, 120, (r) => {
      const want = int(r, 1, 3); let M, Bn = 0;
      for (let t = 0; t < 200 && Bn !== want; t++) { M = range(2, () => range(2, () => int(r, want === 3 ? 1 : 0, 15))); if (want === 1) { const j = int(r, 0, 1); M[0][j] = M[1][j] = 0; } else if (M.flat().filter((x) => !x).length > 1) continue; Bn = 9; for (let x = 1; x < 256; x++) { const a = x >> 4, b = x & 15, y = [gmul(M[0][0], a, F16) ^ gmul(M[0][1], b, F16), gmul(M[1][0], a, F16) ^ gmul(M[1][1], b, F16)]; Bn = Math.min(Bn, !!a + !!b + !!y[0] + !!y[1]); } }
      if (Bn !== want || M.flat().every((x) => !x)) return null; const det = gmul(M[0][0], M[1][1], F16) ^ gmul(M[0][1], M[1][0], F16), nz = [0, 1].map((j) => !!M[0][j] + !!M[1][j]);
      return num(`A toy cipher keeps two 4-bit cells per column and mixes a column $(a, b)$ by the matrix below, in $\\mathbb{F}_{16}$ modulo $x^4 + x + 1$ with cells as hex digits. Its branch number is the fewest non-zero cells, input and output together, for any non-zero input. What is it?`, want, [
        `A single non-zero input cell gives a multiple of one column. The columns have ${nz[0]} and ${nz[1]} non-zero entries, so such an input gives at least ${1 + Math.min(...nz)}`,
        `Two non-zero inputs can give an output of 0 only if the matrix is singular. Its determinant is ${M[0][0].toString(16).toUpperCase()}·${M[1][1].toString(16).toUpperCase()} ⊕ ${M[0][1].toString(16).toUpperCase()}·${M[1][0].toString(16).toUpperCase()} = ${det.toString(16).toUpperCase()}${det ? ', so it is not' : ', so it is, and some pair of cells is wiped out'}`,
        `The branch number is ${want}. The best possible for two cells is 3, which needs every entry and the determinant non-zero`,
        `It counts active S-boxes: a difference in one round forces at least that many active cells across two rounds`],
      { show: { matrix: M.map((row) => row.map((x) => x.toString(16).toUpperCase())) }, data: { M } });
    }],
    [1900, 160, (r) => {
      const n = pick(r, [2, 3, 4, 5, 6, 8]), B = n + 1, k = int(r, 2, 7), R = 2 * int(r, 1, 8), t = 8 * int(r, 5, 32), need = range(40, (i) => 2 * i + 2).find((x) => k * bound(B, x) >= t);
      return nums(`An AES-style cipher has a mixing step of branch number ${B}: any 2 consecutive rounds have at least ${B} active S-boxes, any 4 at least ${B * B}. An S-box passes a difference with probability at most $2^{-${k}}$. Bound the active S-boxes over ${R} rounds. What even number of rounds first makes every trail at most $2^{-${t}}$?`, [['Active S-boxes', bound(B, R)], ['Rounds needed', need]], [
        `Cut ${R} rounds into ${Math.floor(R / 4)} block${Math.floor(R / 4) === 1 ? '' : 's'} of four${R % 4 ? ' and one pair' : ''}. Bounds of separate blocks add up`,
        `${R % 4 ? `$${Math.floor(R / 4)} \\times ${B * B} + ${B} = ${bound(B, R)}$` : `$${R / 4} \\times ${B * B} = ${bound(B, R)}$`} active S-boxes`,
        `A trail needs every active S-box to pass, so its probability is at most $2^{-${k} \\times \\text{active}}$`,
        `${range(need / 2, (i) => 2 * i + 2).map((x) => `${x} rounds: $${k} \\times ${bound(B, x)} = ${k * bound(B, x)}$`).slice(-3).join('; ')}. So ${need} rounds`,
        `This is the wide-trail strategy: a strong mixing step turns a weak S-box into a provable bound, which is why AES needs no huge tables`]);
    }],
  ]),
  skill('aes-layers', 'What each layer of AES is for', '12.3', [
    [1600, 100, (r) => {
      const N = pick(r, [129, 16, 33]), st = [];
      st.push(S('Without SubBytes, $E(x \\oplus y) = E(x) \\oplus E(y) \\oplus E(0)$ for every $x$ and $y$', 1, 'Every other step is linear over bits, or a fixed XOR, so the whole cipher is affine.', 'affine'));
      st.push(S(`Without SubBytes, ${N} well-chosen known pairs let Eve encrypt and decrypt any block`, N === 129, N === 129 ? 'An affine map on 128 bits is fixed by $E(0)$ and the images of 128 independent inputs.' : `An affine map on 128 bits needs $E(0)$ and 128 independent images, 129 pairs. ${N} leave most of it open.`, ['pairs', N]));
      st.push(S('Without ShiftRows, AES falls apart into four separate 32-bit ciphers', 1, 'MixColumns works inside a column, and nothing else moves a byte to another column.', 'cols'));
      st.push(S('Without ShiftRows, one changed byte still reaches all 16 bytes after two rounds', 0, 'It fills its own column and stays there. ShiftRows is what carries it to the other columns.', 'spread'));
      st.push(S('Without MixColumns, each output byte depends on only one input byte', 1, 'SubBytes, ShiftRows and AddRoundKey treat bytes one at a time; ShiftRows only moves them.', 'bytes'));
      st.push(S('Without MixColumns, AES is still safe because ShiftRows moves every byte', 0, 'Moving bytes mixes nothing: a byte-by-byte cipher falls to 256 chosen plaintexts.', 'moves'));
      st.push(S('Without AddRoundKey, anyone can decrypt', 1, 'The key enters only there. What is left is a fixed public permutation.', 'key'));
      st.push(S('Leaving MixColumns out of the last round causes no known loss for full AES', 1, 'It is linear and keyless at the end, so an attacker could undo it anyway. Some attacks on fewer rounds do use it. Leaving it out makes decryption look like encryption.', 'last'));
      st.push(S('Leaving SubBytes out of the last round causes no known loss for full AES', 0, 'The last round would then be linear, with only a key XORed in, so it merges into round 9: the cipher has one round fewer.', 'lastsub'));
      return tick(r, 'Which of these statements about AES-128 with one part taken out are true?', st, { head: 'Statement', words: ['is true', 'is false'] });
    }],
    [1950, 150, (r) => {
      const drop = r() < 0.4 ? 'MixColumns' : 'ShiftRows', R = int(r, 2, 4), C = int(r, Math.max(R, 3), 8), w = int(r, 4, 8), N = int(r, 6, 16), x = drop === 'MixColumns' ? w : R * w;
      return num(`An AES-style cipher has a state of ${R} rows by ${C} columns of ${w}-bit cells and ${N} rounds of S-boxes, ShiftRows, MixColumns (within columns) and round keys. A faulty build leaves out ${drop}. The key is fixed. Eve chooses plaintexts: how many, $2^x$, show her every entry of tables that decrypt anything? Find $x$.`, x, [
        drop === 'MixColumns' ? `Nothing mixes cells any more: each output cell is a fixed function of one input cell, ShiftRows only deciding which` : `Nothing moves cells between columns any more: each output column is a fixed function of the same input column, on ${R * w} bits`,
        drop === 'MixColumns' ? `Encrypt the plaintexts with every cell equal to $v$, for all $2^{${w}}$ values of $v$. Each gives one entry of every cell's table at once` : `Encrypt the plaintexts with every column equal to $u$, for all $2^{${R * w}}$ values of $u$. Each gives one entry of every column's table`,
        `So $x = ${x}$, against $2^{${R * C * w}}$ for the whole codebook`,
        `Each layer earns its place: S-boxes stop linear algebra, MixColumns mixes within a column, and ShiftRows carries that mixing across the columns`]);
    }],
  ]),
  skill('aes-inverse', 'Running AES backwards', '12.4', [
    [1550, 90, (r) => {
      const s = pick(r, [128, 192, 256]), j = int(r, 1, NR[s] - 1), b = int(r, 0, 255), i = int(r, 1, 3), c = int(r, 0, 3);
      return Or(`Decrypting round ${j} of AES-${s}, a middle round, undoes its four steps.`, [
        `XOR round key ${j}: AddRoundKey undoes itself, since $x \\oplus k \\oplus k = x$.`,
        'Apply InvMixColumns: multiply each column by the inverse matrix, whose first row is 0E 0B 0D 09.',
        `Apply InvShiftRows: row $i$ moves right by $i$, so the byte in row ${i}, column ${c} goes to column ${(c + i) % 4}.`,
        `Apply InvSubBytes: look each byte up in the inverse table, so {${hx(SBOX[b])}} goes back to {${hx(b)}}.`,
      ], [`Encryption ran SubBytes, ShiftRows, MixColumns, AddRoundKey, so decryption must undo the last of them first`, `InvMixColumns has to come straight after the key, because MixColumns came straight before it`, `InvShiftRows and InvSubBytes may come in either order: one moves bytes, the other changes each byte where it stands`], { needs: [[], [0], [1], [1]], data: { b, i, c } });
    }],
    [1850, 140, (r) => {
      const s = pick(r, [128, 192, 256]), Nr = NR[s], j = int(r, 1, Nr - 1), x = int(r, 0, 255), row = int(r, 1, 3), col = int(r, 0, 3), kind = pick(r, [-1, 1, 2, 4, -1, 1, 2, 4]);
      const L = [
        `Decryption undoes a middle round ${j} of AES-${s} by AddRoundKey with $K_{${j}}$, then InvMixColumns, then InvShiftRows and InvSubBytes.`,
        `InvShiftRows and InvSubBytes commute: the byte {${hx(x)}} in row ${row}, column ${col} becomes {${hx(INV[x])}} in column ${(col + row) % 4}, moved first or last.`,
        'InvMixColumns is linear over XOR: $\\mathrm{IMC}(y \\oplus K) = \\mathrm{IMC}(y) \\oplus \\mathrm{IMC}(K)$.',
        'So AddRoundKey with $K$ and then InvMixColumns equals InvMixColumns and then AddRoundKey with $\\mathrm{IMC}(K)$.',
        `Regrouping the steps gives the order used for encryption, with round keys $\\mathrm{IMC}(K_1)$ to $\\mathrm{IMC}(K_{${Nr - 1}})$ in the middle rounds.`];
      const bad = { 1: [`InvShiftRows and InvMixColumns commute: both treat whole columns, so column ${col + 1} of the state can be done in either order.`, 'InvShiftRows moves bytes between columns, so it cannot swap with a step inside columns'], 2: ['InvMixColumns is linear over XOR, so the key passes through it: $\\mathrm{IMC}(y \\oplus K) = \\mathrm{IMC}(y) \\oplus K$.', 'the key is multiplied by the matrix too, so it comes out as $\\mathrm{IMC}(K)$'], 4: [`Regrouping the steps gives the order used for encryption, with the encryption round keys $K_1$ to $K_{${Nr - 1}}$ unchanged, in reverse order.`, 'the middle round keys must first be passed through InvMixColumns'] }[kind];
      const lines = bad ? L.map((y, i) => (i === kind ? bad[0] : y)) : L, spare = ['InvSubBytes is linear over XOR, so no other step may ever be moved past it', 'AddRoundKey can be undone only with keys from a separate inverse key schedule', 'decryption must use the steps in exactly the reverse order, so regrouping is not allowed', 'the first and last rounds of AES use different mixing matrices from the rest'];
      return Fl(r, `AES can be decrypted with its steps in the same order as encryption, provided the middle round keys are changed.`, lines, bad ? kind : -1, bad ? [bad[1], ...sample(r, spare, 2)] : sample(r, spare, 3), [bad ? `Line ${kind + 1} fails: ${bad[1]}` : 'Every line holds', `This is the equivalent inverse cipher. Hardware can then run one pipeline for both directions, at the price of transforming the round keys once`], { data: { kind } });
    }],
  ]),
  skill('key-schedule', 'Running the key schedule backwards', '12.2', [
    [1600, 90, (r) => {
      const j = int(r, 2, 10), w = range(4, () => word(r)), s = int(r, 1, 3), t = 4 * j - s, a = 4 * j + 4 - s, b = a - 1, v = xw(w[a - 4 * j], w[b - 4 * j]);
      return text(`In the AES-128 key schedule $w_i = w_{i-1} \\oplus w_{i-4}$ for every $i$ that is not a multiple of 4. An attacker has recovered round key ${j}, the words $w_{${4 * j}}$ to $w_{${4 * j + 3}}$ below. What is $w_{${t}}$?`, hs(v), 'four hex bytes, like 1F 03 A2 9C', [
        `Solve the rule for the older word: $w_{i-4} = w_i \\oplus w_{i-1}$, which needs no S-box when $i$ is not a multiple of 4`,
        `With $i = ${a}$: $w_{${t}} = w_{${a}} \\oplus w_{${b}}$ = ${hs(w[a - 4 * j])} ⊕ ${hs(w[b - 4 * j])} = ${hs(v)}`,
        `Going on through the $g$ steps as well gives every word down to $w_0$ to $w_3$, the master key. In AES-128 one round key is as good as the key`],
      { show: { code: w.map((x, i) => `w${4 * j + i} = ${hs(x)}`).join('\n') } });
    }],
    [1700, 100, (r) => {
      const s = pick(r, [128, 192, 256]), Nr = NR[s], W = 4 * (Nr + 1), off = pick(r, [0, 4, -4]), st = [];
      st.push(S('Knowing one full round key of AES-128 gives the master key', 1, 'The rule $w_i = w_{i-1} \\oplus w_{i-4}$ can be solved for $w_{i-4}$, and $g$ needs only $w_{i-1}$, so the schedule runs backwards.', 'back128'));
      st.push(S('Knowing one full round key of AES-256 gives the master key', 0, 'AES-256 starts from eight words. A round key is four, half of what the backward rule needs.', 'back256'));
      st.push(S(`AES-${s} expands its key into ${W + off} words`, !off, `${Nr + 1} round keys of four words: ${W}.`, ['words', s, off]));
      st.push(S('RotWord is what makes the key schedule nonlinear', 0, 'RotWord only moves bytes. SubWord is the nonlinear part.', 'rot'));
      st.push(S('The round constants stop the rounds from all being the same function', 1, 'Even for a key of equal bytes the constants make every round key different, which defeats slide attacks.', 'rcon'));
      st.push(S('The AES key schedule is a one-way function of the key', 0, 'It is invertible by design, as the backward rule shows. Its job is spreading and breaking symmetry, not hiding.', 'oneway'));
      st.push(S('The best related-key attack on AES-256 costs about $2^{99.5}$, but needs keys with chosen differences', 1, 'Normal use never gives an attacker such related keys, so this does not threaten AES-256 in practice.', 'related'));
      return tick(r, 'Which of these statements about the AES key schedule are true?', st, { head: 'Statement', words: ['is true', 'is false'] });
    }],
    [1850, 160, (r) => {
      const j = int(r, 2, 10), w = range(4, () => word(r)), p = xw(w[3], w[2]), rot = [...p.slice(1), p[0]], sub = rot.map((v) => SBOX[v]), g = [sub[0] ^ RCON[j - 1], ...sub.slice(1)], old = xw(w[0], g);
      const decoys = sample(r, range(256).filter((v) => !p.includes(v)), 4), look = shuffle(r, [...new Set([...p, ...decoys])]).slice(0, 8), rows = range(Math.ceil(look.length / 2), (i) => look.slice(2 * i, 2 * i + 2).map((v) => `S(${hx(v)}) = ${hx(SBOX[v])}`).join('   '));
      if (look.filter((v) => p.includes(v)).length < new Set(p).size) return null;
      return text(`AES-128 makes $w_i = w_{i-4} \\oplus g(w_{i-1})$ when $i$ is a multiple of 4, where $g$ rotates the word one byte left, applies the S-box to each byte, and XORs {${hx(RCON[j - 1])}} into the first byte for round ${j}. You hold round key ${j}, the words below. What is $w_{${4 * j - 4}}$?`, hs(old), 'four hex bytes, like 1F 03 A2 9C', [
        `First $w_{${4 * j - 1}} = w_{${4 * j + 3}} \\oplus w_{${4 * j + 2}}$ = ${hs(p)}`,
        `Rotate: ${hs(rot)}. S-box: ${hs(sub)}. Round constant: ${hs(g)}`,
        `$w_{${4 * j - 4}} = w_{${4 * j}} \\oplus g(w_{${4 * j - 1}})$ = ${hs(w[0])} ⊕ ${hs(g)} = ${hs(old)}`,
        `The S-box is used forwards even here. The schedule is invertible, so a last-round attack that finds round key 10 has found the key`],
      { show: { code: [...w.map((x, i) => `w${4 * j + i} = ${hs(x)}`), '', ...rows].join('\n') }, data: { w, j } });
    }],
  ]),
  skill('aes-in-practice', 'AES in use', '12', [
    [1350, 50, (r) => {
      const s = pick(r, [128, 192, 256]), L = int(r, 20, 90000), b = Math.ceil(L / 16);
      return nums(`A file of ${L} bytes is encrypted with AES-${s} in CTR mode, one block encryption per 16 bytes. How many block encryptions is that, and how many S-box lookups do they make in SubBytes?`, [['Blocks', b], ['S-box lookups', b * 16 * NR[s]]], [`$\\lceil ${L} / 16 \\rceil = ${b}$ blocks`, `AES-${s} has ${NR[s]} rounds, each running SubBytes on all 16 bytes, the last round included`, `$${b} \\times 16 \\times ${NR[s]} = ${b * 16 * NR[s]}$. A table lookup at an address that depends on the key is what cache timing measures`]);
    }],
    [1500, 70, (r) => {
      const s = pick(r, [128, 192, 256]), off = pick(r, [0, 0, 2, -2]), st = [];
      st.push(S(`AES-${s} runs ${NR[s] + off} rounds`, !off, `AES has 10, 12 and 14 rounds for 128, 192 and 256-bit keys.`, ['rounds', s, off]));
      st.push(S('AES has a 128-bit block whatever the key length', 1, 'Rijndael allowed other block sizes, but the standard fixed 128 bits.', 'block'));
      st.push(S('AES-256 encrypts 256-bit blocks', 0, 'The 256 is the key length. The block is 128 bits.', 'block256'));
      st.push(S('The best known attack on full AES-128 is less than four times faster than trying every key', 1, 'The biclique attack costs about $2^{126.1}$, and $2^{1.9} \\approx 3.7$.', 'biclique'));
      st.push(S('An AES built from lookup tables can leak its key through cache timing', 1, 'Which table lines get loaded depends on key bytes, and an attacker on the same machine can time that.', 'cache'));
      st.push(S('AES-NI runs a round in hardware with no memory lookups that depend on the key', 1, 'That removes the cache-timing channel and is also much faster.', 'ni'));
      st.push(S('Bitslicing computes the S-box with logic operations instead of a table', 1, 'Many blocks are processed in parallel, one bit position per machine word, with no secret-dependent addresses.', 'bitslice'));
      st.push(S('In its rounds, decryption with the equivalent inverse cipher uses the S-box in the forward direction', 0, 'It needs the inverse S-box; only the order of steps matches encryption.', 'inv'));
      return tick(r, 'Which of these statements about AES in use are true?', st, { head: 'Statement', words: ['is true', 'is false'] });
    }],
  ]),
], swap: { 'aes-structure': { 1500: [1350, 70, (r) => {
  const k = pick(r, [1, 2, 2, 3, 3, 4, 4]), cs = sample(r, range(4), k), cells = []; cs.forEach((c) => sample(r, range(4), int(r, 1, 4)).forEach((i) => cells.push(((c + i) % 4) * 4 + i)));
  const before = new Set(cells.map((c) => c >> 2)).size; if (before === k && r() < 0.4) return null; const grid = range(4, (i) => range(4, (j) => (cells.includes(j * 4 + i) ? 1 : 0)));
  return num('Two AES states differ exactly in the bytes marked 1. One round applies SubBytes, ShiftRows (row $i$, counting from 0, moves left by $i$ places), MixColumns and AddRoundKey. If any byte of a column differs going into MixColumns, assume all 4 differ coming out. In how many bytes do the states differ after the round?', 4 * k, [
    'SubBytes and AddRoundKey keep the pattern of differing bytes', `ShiftRows moves the marked bytes into column${k > 1 ? 's' : ''} ${listAnd([...cs].sort().map((c) => c + 1))}, counting from 1`, `MixColumns fills ${k > 1 ? 'those columns' : 'that column'}: $${k} \\times 4 = ${4 * k}$ bytes`, 'A second round spreads every full column over all four columns, so two rounds take any change to all 16 bytes'], { show: { matrix: grid } });
}], 1700: (g) => [1500, g[1], g[2]] } }, lessons: { 'aes-structure': '12' } };

// ---------- Chapter 13
const PROP = { // the properties in the book's table, read as: can this be done?
  'decrypt block $j$ without the blocks before it': { ECB: 1, CBC: 1, CFB: 1, OFB: 0, CTR: 1, why: { 1: 'Block $j$ needs at most $C_{j-1}$ and $C_j$, both in hand.', 0: 'The OFB keystream must be run from the IV through every earlier block.' } },
  'encrypt all blocks in parallel': { ECB: 1, CBC: 0, CFB: 0, OFB: 0, CTR: 1, why: { 1: 'No block waits for another.', 0: 'Each step needs the output of the one before.' } },
  'decrypt all blocks in parallel': { ECB: 1, CBC: 1, CFB: 1, OFB: 0, CTR: 1, why: { 1: 'All ciphertext blocks are known, and each plaintext block needs only them.', 0: 'The keystream is a chain of encryptions starting at the IV.' } },
  'work without padding': { ECB: 0, CBC: 0, CFB: 1, OFB: 1, CTR: 1, why: { 1: 'It XORs a keystream, which can be cut to any length.', 0: 'The block cipher itself must be fed whole blocks.' } },
  'decrypt without the inverse cipher $D_K$': { ECB: 0, CBC: 0, CFB: 1, OFB: 1, CTR: 1, why: { 1: 'Both directions only ever compute $E_K$.', 0: 'Its decryption runs $D_K$ on each ciphertext block.' } },
};
const valid = (x) => { const k = x[x.length - 1]; return k >= 1 && k <= x.length && x.slice(-k).every((v) => v === k); };
export const ch13 = { skills: [
  skill('stream-modes', 'CTR, OFB and the table of modes', '13.1', [
    [1350, 60, (r) => {
      const [E] = T4(r), iv = int(r, 0, 15), n = int(r, 8, 14), C = range(n, () => int(r, 0, 15)), [j1, j2] = sample(r, range(n - 1, (i) => i + 2), 2).sort((a, b) => a - b), P = [j1, j2].map((j) => C[j - 1] ^ E[(iv + j - 1) % 16]);
      return text(`A toy CTR mode on hex digits encrypts block $i$ as $C_i = P_i \\oplus E(\\text{IV} + i - 1)$, adding mod 16, where $E$ is the table S. The IV is ${h1(iv)} and the ${n} ciphertext blocks are ${hsp(C)}. Decrypt blocks ${j1} and ${j2} only.`, hsp(P), 'two hex digits, spaced, like 4 E', [`Block $j$ needs only its own counter, $\\text{IV} + j - 1$`, ...[j1, j2].map((j, i) => `Block ${j}: counter ${h1((iv + j - 1) % 16)}, $E$ = ${h1(E[(iv + j - 1) % 16])}, and ${h1(C[j - 1])} ⊕ ${h1(E[(iv + j - 1) % 16])} = ${h1(P[i])}`), `No other block was touched. That is the random access that disk encryption needs`], { show: box(E) });
    }],
    [1450, 60, (r) => {
      const st = []; for (const [p, row] of Object.entries(PROP)) for (const m of ['ECB', 'CBC', 'CFB', 'OFB', 'CTR']) st.push(S(`${m} can ${p}`, row[m], row.why[row[m]], [m, p]));
      return tick(r, 'Which of these are true of the five classic modes?', st, { head: 'Claim', words: ['is true', 'is false'] });
    }],
    [1750, 110, (r) => {
      const [E] = T4(r), iv = int(r, 0, 15), cyc = [iv]; let x = E[iv]; while (x !== iv) { cyc.push(x); x = E[x]; } const L = cyc.length, N = L + int(r, 1, 8);
      return nums(`A toy OFB mode on hex digits makes its keystream by $O_1 = E(\\text{IV})$ and $O_{i+1} = E(O_i)$, with $E$ the table S. The IV is ${h1(iv)}. After how many blocks does the keystream start over, and in a message of ${N} blocks how many blocks reuse keystream already used?`, [['Period', L], ['Blocks reusing it', N - L]], [
        `Follow the table from ${h1(iv)}: the keystream is ${[...cyc.slice(1), iv].map(h1).join(', ')}`,
        `The IV comes back after ${L} step${L === 1 ? '' : 's'}, so $O_{${L + 1}} = O_1$ and the period is ${L}`,
        `${N - L === 1 ? `Only block ${N} repeats` : `Blocks ${L + 1} to ${N} repeat`} earlier keystream: ${N - L}. Each such pair is a two-time pad`,
        `For a random permutation the cycle through the IV has a length uniform from 1 to the size, so with 128-bit blocks a short one is absurdly unlikely, but nothing in OFB rules it out`], { show: box(E) });
    }],
  ]),
  skill('mode-security', 'Which modes survive chosen plaintexts', '13', [
    [1500, 80, (r) => {
      const st = [];
      st.push(S('ECB is IND-CPA secure if each key encrypts just one message', 0, 'Equal blocks inside one message still show: ask for AAAA against ABCD, one query.', 'ecb1'));
      st.push(S('CBC with a fresh random IV for every message is IND-CPA secure', 1, 'An unpredictable IV randomizes the first block input, and chaining carries that on.', 'cbcr'));
      st.push(S('CBC with a counter as the IV is IND-CPA secure', 0, 'The next IV is known, so Eve can choose a first block that cancels it.', 'cbcc'));
      st.push(S('CTR with a nonce that never repeats is IND-CPA secure', 1, 'Every counter block is new, so the keystream is fresh pseudorandom bits.', 'ctr'));
      st.push(S('OFB with one fixed IV is IND-CPA secure', 0, 'The keystream repeats for every message, a two-time pad.', 'ofb'));
      st.push(S('SP 800-38A requires CFB to use an IV that cannot be predicted, not merely one that is unique', 1, 'If Eve can steer the IV to equal an earlier ciphertext block, she knows $E_K$ of it from the old message and learns her target block.', 'cfb'));
      st.push(S('Any deterministic encryption fails IND-CPA', 1, 'Encrypt $m_0$ yourself and compare with the challenge.', 'det'));
      st.push(S('IND-CPA security also stops an attacker from changing the plaintext', 0, 'It is about secrecy only. CBC and CTR ciphertexts can be altered in predictable ways.', 'int'));
      st.push(S('With random IVs, the same message encrypted twice gives two different ciphertexts', 1, 'A new IV changes the first block, and that changes the rest, except with negligible chance.', 'twice'));
      return tick(r, 'Which of these are true?', st, { head: 'Claim', words: ['is true', 'is false'] });
    }],
    [1700, 100, (r) => {
      const d = int(r, 1, 3), L = int(r, 8, 30), m = int(r, 3, 5), m2 = int(r, 1, m - 1); if ((m - m2) * d >= L) return null; const k = int(r, 1, L - (m - m2) * d), j = (m - m2) * d + k, s = int(r, 100, 900);
      return num(`A system encrypts messages of ${L} blocks in CTR mode under one key. Message 1 uses counters ${s}, ${s + 1}, ..., and each later message starts its counter ${d === 1 ? 'one higher' : `${d} higher`} than the one before. Block ${k} of message ${m} shares its keystream with which block of message ${m2}?`, j, [
        `Block $b$ of message $i$ uses counter $${s} + ${d === 1 ? '' : d}(i - 1) + b - 1$`,
        `Block ${k} of message ${m}: counter ${s + d * (m - 1) + k - 1}`,
        `Message ${m2} reaches it at block ${s + d * (m - 1) + k - 1} - ${s + d * (m2 - 1)} + 1 = ${j}`,
        `The two ciphertext blocks XOR to the XOR of the two plaintext blocks. A counter must advance by at least the length of each message`]);
    }],
  ]),
  skill('predictable-iv', 'Why the IV must be unpredictable', '13.3', [
    [1650, 100, (r) => {
      const v = () => int(r, 0, 65535), IVs = v(), G = v(), mode = pick(r, ['chain', 'count']), IVn = mode === 'chain' ? v() : (IVs + int(r, 1, 9)) & 65535, Q = G ^ IVs ^ IVn, h4 = (x) => hx(x, 4);
      return text(`CBC encrypts 16-bit toy blocks. Earlier, a first block $P^*$ was sent with IV ${h4(IVs)}. ${mode === 'chain' ? `The next IV will be the last ciphertext block just sent, ${h4(IVn)}` : `IVs are a counter, and the next one will be ${h4(IVn)}`}. Eve guesses $P^*$ = ${h4(G)} and may choose the next first block. Which block makes its ciphertext equal the old one exactly when her guess is right?`, h4(Q), 'four hex digits, like 03AF', [
        `The old first block is $E_K(P^* \\oplus ${h4(IVs)})$, and hers will be $E_K(Q \\oplus ${h4(IVn)})$`,
        `They are equal exactly when $Q \\oplus ${h4(IVn)} = P^* \\oplus ${h4(IVs)}$. With the guess for $P^*$: $Q$ = ${h4(G)} ⊕ ${h4(IVs)} ⊕ ${h4(IVn)} = ${h4(Q)}`,
        `One query tests one guess. If she can line up a secret so that only one byte is unknown, that byte falls in at most 256 queries, as in the BEAST attack`]);
    }],
    [1900, 130, (r) => {
      const kind = pick(r, ['chain', 'count', 'unique', 'unique', 'enc', 'fresh']), q = int(r, 2, 999), b = pick(r, [64, 128]), ok = 'CBC is IND-CPA secure whenever each IV is unpredictable at the moment the plaintext is chosen.', end = 'So the scheme is IND-CPA secure.';
      const L = { chain: [`Each IV is the last ciphertext block of the message before, and after ${q} messages Eve has seen ${q} of them.`, `CBC ciphertext blocks look uniformly random on ${b} bits, so each IV is as good as a fresh random IV.`, 'CBC with a fresh random IV for each message is IND-CPA secure.', end],
        count: [`Each IV is a counter: message ${q} gets IV ${q}.`, 'The block cipher scrambles its input, so a counter IV hides the plaintext as well as a random one.', 'CBC with a fresh random IV for each message is IND-CPA secure.', end],
        unique: [`Each IV is a ${b}-bit value from a published list with no repeats, and message ${q} uses entry ${q}.`, 'So no two messages ever share an IV.', 'CBC is IND-CPA secure whenever no IV is ever used twice.', end],
        enc: [`Each IV is $E_{K'}(n)$ for a counter $n$, under a second key $K'$ that Eve never sees; message ${q} uses $n = ${q}$.`, `$E_{K'}$ is a pseudorandom permutation on ${b} bits, so to Eve each IV is unpredictable until it is used.`, ok, end],
        fresh: [`Each IV is ${b} fresh bits from the system's generator, drawn after message ${q} has been handed over.`, 'So Eve cannot know an IV before she chooses the message it will encrypt.', ok, end] }[kind];
      const why = { chain: 'a random IV must be unknown when the plaintext is chosen, and Eve has already seen this one', count: 'the first input to $E_K$ is $P \\oplus IV$, and Eve can choose $P$ to cancel an IV she can predict', unique: 'unique is not enough for CBC: an IV Eve can predict lets her cancel it in $P \\oplus IV$' }[kind], bad = { chain: 1, count: 1, unique: 2 }[kind] ?? -1;
      const spare = [`CBC ciphertext blocks are far from uniform on ${b} bits, because each one depends on the block before`, 'CBC is not IND-CPA secure even with fresh random IVs, since equal blocks inside a message show', `after ${q} messages the ${b}-bit IVs begin to repeat, which ends the security of the scheme`, 'a second key adds nothing here, because it is never used to encrypt the message itself'];
      const claim = { chain: 'chained from the previous ciphertext', count: 'a counter', unique: 'never repeated', enc: 'a counter encrypted under a separate key', fresh: 'drawn fresh at random' }[kind];
      return Fl(r, `CBC with IVs that are ${claim} is IND-CPA secure.`, L, bad, bad < 0 ? sample(r, spare, 3) : [why, ...sample(r, spare.slice(0, 3), 2)], [bad < 0 ? 'Every line holds' : `Line ${bad + 1} fails: ${why}`, { chain: 'This is the TLS 1.0 flaw behind BEAST. Uniform is not enough: it must also be unpredictable in advance', count: 'Unique is enough for CTR, not for CBC', unique: 'Unique is enough for CTR, not for CBC. The two modes put the IV in different places', enc: 'A counter encrypted under a secret key is a standard way to make unpredictable IVs without a random source', fresh: 'What matters is the timing: the IV is chosen after the plaintext, so Eve cannot aim at it' }[kind]], { data: { kind } });
    }],
  ]),
  skill('padding', null, '13.2', [
    [1650, 80, (r) => {
      const make = (t) => { const k = int(r, 1, 5), fill = () => int(r, 0, 255); if (t === 'ok') return [...range(6 - k, fill), ...range(k, () => k)]; if (t === 'short') { const kk = int(r, 2, 5); let y = fill(); while (y === kk) y = fill(); return [...range(6 - kk, fill), y, ...range(kk - 1, () => kk)].slice(-6); } if (t === 'zero') return [...range(5, fill), 0]; return [...range(5, fill), int(r, 17, 255)]; };
      const st = range(6, () => { const t = pick(r, ['ok', 'ok', 'short', 'zero', 'big']), x = make(t), ok = valid(x), k = x[5]; return S(`… ${hs(x)}`, ok, ok ? `The last byte is ${k}, and the last ${k} byte${k === 1 ? ' is' : 's are'} all ${hx(k)}.` : k === 0 ? 'A last byte of 00 is never padding: at least one byte is always added.' : k > 16 ? `${hx(k)} is ${k}, more than a 16-byte block can hold.` : `The last byte asks for ${k} bytes of ${hx(k)}, but byte ${6 - k + 1} of these six is ${hx(x[6 - k])}.`, x); });
      return tick(r, 'These are the last six bytes of decrypted 16-byte CBC blocks. Which end in valid PKCS#7 padding?', st, { head: 'Block ends', words: ['is valid', 'is not valid'], lead: ['The last byte $k$ must be from 1 to 16, and the last $k$ bytes must all equal $k$'] });
    }],
    [1950, 150, (r) => {
      const I = range(4, () => int(r, 0, 255)), pr = range(4, () => int(r, 0, 255)), P = I.map((x, i) => x ^ pr[i]), lure = pick(r, [0, 2, 2, 3]); if (lure === 2) { P[2] = 2; I[2] = 2 ^ pr[2]; } if (lure === 3) { P[1] = P[2] = 3; I[1] = 3 ^ pr[1]; I[2] = 3 ^ pr[2]; }
      const pass = (F) => valid(I.map((x, i) => x ^ F[i])), hits = range(256).filter((f) => pass([...pr.slice(0, 3), f])), good = I[3] ^ 1; if (!lure && hits.length > 1 || lure && hits.length !== 2) return null;
      const keep = hits.filter((f) => pass([pr[0], pr[1], pr[2] ^ 1, f])); if (hits.length > 1 && (keep.length !== 1 || keep[0] !== good)) return null;
      return text(`A padding oracle attack on 4-byte CBC blocks. The attacker keeps bytes 1 to 3 of the true previous block ${hs(pr)} and tries all 256 values of byte 4. ${hits.length > 1 ? `Two values, ${listAnd(hits.map((x) => hx(x)))}, give valid padding. She flips byte 3 of her fake block and tries both again: only ${hx(keep[0])} still passes.` : `Only ${hx(hits[0])} gives valid padding.`} What is plaintext byte 4?`, hx(P[3]), 'two hex digits, like 3F', [
        `A pass almost always means the last decrypted byte is 01, which does not depend on byte 3. ${hits.length > 1 ? `The other hit ended in ${lure === 2 ? '02 02' : '03 03 03'}, and flipping byte 3 broke it` : 'With one hit there is nothing to rule out'}`,
        `So $D(C)$ ends in ${hx(good)} ⊕ 01 = ${hx(I[3])}`,
        `The real plaintext byte is that XOR the true previous byte: ${hx(I[3])} ⊕ ${hx(pr[3])} = ${hx(P[3])}`,
        hits.length > 1 ? `The lure leaks too: the hit ${hx(hits.find((x) => x !== keep[0]))} shows plaintext byte 3${lure === 3 ? ' and byte 2 were 03' : ' was 02'}` : 'Next she sets the last byte to give 02 and works on byte 3 the same way'], { data: { I, pr } });
    }],
  ]),
], lessons: { 'block-modes': '13.1', 'mode-errors': '13.1' } };
