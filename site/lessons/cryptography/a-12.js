// Chapters 12 and 13: MixColumns and its branch number, the key schedule run backwards, what each AES layer is for, the equivalent inverse cipher, CBC's error spread, the padding oracle and the predictable IV.
import { L, R, T, arrow, box, cross, during, film, hex, mix, perm, range, row, seg, slide, tickMark } from './a-lib.js';

// ---------- The AES field, worked out once
const m8 = (a, b) => { let t = 0; while (b) { if (b & 1) t ^= a; b >>= 1; a <<= 1; if (a & 256) a ^= 0x11b; } return t; };
const INV8 = range(256, (a) => (a ? range(256).find((x) => m8(a, x) === 1) : 0)), rl = (b, k) => ((b << k) | (b >> (8 - k))) & 255;
const SB = range(256, (x) => { const b = INV8[x]; return b ^ rl(b, 1) ^ rl(b, 2) ^ rl(b, 3) ^ rl(b, 4) ^ 0x63; }), ISB = range(256, (y) => SB.indexOf(y));
const MC = [[2, 3, 1, 1], [1, 2, 3, 1], [1, 1, 2, 3], [3, 1, 1, 2]], mix4 = (v) => MC.map((rw) => rw.reduce((t, c, j) => t ^ m8(c, v[j]), 0));
const last = (at, n) => { let k = 0; for (let i = 0; i < n; i++) if (at(i) > 0) k = i; return k; };
const fade = (at, i, j = i + 1) => at(i) * (1 - at(j));

// ---------- 12.1 MixColumns: few bytes in, many out
const twoIn = (() => { for (let a = 1; a < 256; a++) for (let b = 1; b < 256; b++) { const o = mix4([a, b, 0, 0]); if (o.filter(Boolean).length === 3) return [a, b, 0, 0]; } return [1, 1, 0, 0]; })();
const draw4 = (seed, d) => { let s = seed * 7919 + d * 131; const nx = () => (s = (s * 1103515245 + 12345) % 2147483648) % 255 + 1, where = perm(4, seed + 3 * d).slice(0, d); return range(4, (i) => (where.includes(i) ? nx() : 0)); };
const branch = film('Few bytes in, many bytes out', [
  'MixColumns takes one column of the state, four bytes, and multiplies it by this fixed matrix in the AES field.',
  ['Change one byte going in. No entry of the matrix is zero, so all four bytes coming out change.', 3],
  ['Change two bytes. One output byte can cancel, as here, but never two: at least three change.', 3],
  'In general the bytes changed in and out add up to at least 5. That is the branch number, and with four bytes a side, 5 is the most possible.',
  ['So one active S-box in a round forces four in the next: two rounds have at least 5 active S-boxes.', 3],
  ['ShiftRows then deals those four out to four columns. Four rounds have at least 25 active S-boxes, and a trail through them has probability at most $2^{-150}$.', 3],
  'Choose how many bytes change and draw another column. Out is never below 5 minus in.',
], [slide('d', 'bytes in', 1, 4, 1), slide('s', 'draw', 1, 30, 1)], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0, cw = 46, ch = 30, X1 = 34, X2 = 314, Y = 44;
  if (k <= 3 || end) {
    const vin = end ? draw4(v.s, v.d) : k >= 2 ? twoIn : k >= 1 ? [0x5C, 0, 0, 0] : [0, 0, 0, 0], out = mix4(vin), grow = end ? at(6) : k === 1 ? at(1) : k === 2 ? at(2) : 1, nIn = vin.filter(Boolean).length, nOut = out.filter(Boolean).length;
    T(g, 'change in', X1 + cw / 2, Y - 14, { size: 12, c: 'soft', o: at(0) }); T(g, 'change out', X2 + cw / 2, Y - 14, { size: 12, c: 'soft', o: at(0) });
    range(4, (i) => { const y = Y + i * (ch + 8); box(g, hex(vin[i], 2), X1, y, cw, ch, { mono: true, c: vin[i] ? 'yellow' : 'soft', fill: vin[i] ? 0.45 : 0.06, o: at(0), texto: vin[i] ? 1 : 0.5 }); const on = out[i] && grow > (i + 0.5) / 4; box(g, k >= 1 || end ? hex(out[i], 2) : '', X2, y, cw, ch, { mono: true, c: on ? 'yellow' : 'soft', fill: on ? 0.45 : 0.06, o: k >= 1 || end ? during(grow, i / 4, (i + 1) / 4) : at(0) * 0.6, texto: out[i] ? 1 : 0.5 }); });
    MC.forEach((rw, i) => T(g, rw.map((x) => hex(x, 2)).join(' '), 197, Y + i * (ch + 8) + ch / 2, { mono: true, size: 14, c: 'blue', o: at(0) })); g.line([[128, Y - 4], [124, Y - 4], [124, Y + 4 * (ch + 8) - 4], [128, Y + 4 * (ch + 8) - 4]], { c: 'blue', w: 1.5, o: at(0) }); g.line([[266, Y - 4], [270, Y - 4], [270, Y + 4 * (ch + 8) - 4], [266, Y + 4 * (ch + 8) - 4]], { c: 'blue', w: 1.5, o: at(0) });
    arrow(g, [86, 102], [118, 102], { o: at(0) }); arrow(g, [276, 102], [308, 102], { o: at(0) });
    if (k >= 1 || end) T(g, `in ${nIn} + out ${nOut} = ${nIn + nOut}${nOut < 4 ? `, ${4 - nOut} cancelled` : ''}`, 200, 222, { size: 17, bold: true, c: nIn + nOut >= 5 ? 'green' : 'red', o: end ? 1 : grow });
    if (k === 3 && !end) range(4, (i) => T(g, `${i + 1} in → at least ${4 - i} out`, i > 1 ? 290 : 110, 252 + (i % 2) * 24, { size: 12, c: 'ink', o: seg(at(3), i, 4) }));
  } else {
    const W = 18, grid = (x0, y0, on, o) => range(16, (i) => { const r = i % 4, c = i >> 2, a = on(r, c); g.rect(x0 + c * W, y0 + r * W, W - 2, W - 2, { c: a ? 'yellow' : 'soft', fill: a ? 0.6 : 0.08, w: 1, o }); if (a) T(g, '×', x0 + c * W + W / 2 - 1, y0 + r * W + W / 2, { size: 12, bold: true, c: 'back', o }); });
    const cols = [[34, 'round 1', (r, c) => r === 0 && c === 0], [126, 'round 2', (r, c) => c === 0], [218, 'round 3', () => true], [310, 'round 4', (r, c) => r === c]], shown = k === 4 ? 2 : 4, t = k === 4 ? at(4) : at(5);
    cols.slice(0, shown).forEach(([x, name, on], i) => { const o = i < 2 && k === 4 ? during(t, i * 0.4, i * 0.4 + 0.4) : i < 2 ? 1 : during(t, (i - 2) * 0.4, (i - 2) * 0.4 + 0.4); grid(x, 70, on, o); T(g, name, x + 35, 56, { size: 12, c: 'soft', o }); T(g, `${[1, 4, 16, 4][i]} active`, x + 35, 160, { size: 12, c: 'ink', o }); if (i) arrow(g, [x - 20, 105], [x - 4, 105], { o }); });
    T(g, k === 4 ? 'rounds 1 and 2: at least 1 + 4 = 5' : 'best trail: 1 + 4 + 16 + 4 = 25', 200, 206, { size: 16, bold: true, c: 'green', o: during(t, 0.5, 1) });
    if (k === 5) T(g, 'each passes with probability at most 2⁻⁶: 25 × 6 = 150', 200, 236, { size: 13, c: 'soft', o: during(t, 0.7, 1) });
  }
});

// ---------- 12.2 The key schedule run backwards
const RC = [1, 2, 4, 8], KEY = [[0x2b, 0x7e, 0x15, 0x16], [0x28, 0xae, 0xd2, 0xa6], [0xab, 0xf7, 0x15, 0x88], [0x09, 0xcf, 0x4f, 0x3c]];
const Wd = (() => { const w = KEY.map((x) => [...x]); for (let i = 4; i < 16; i++) { let t = w[i - 1]; if (i % 4 === 0) { t = [...t.slice(1), t[0]].map((b) => SB[b]); t[0] ^= RC[i / 4 - 1]; } w.push(w[i - 4].map((b, j) => b ^ t[j])); } return w; })();
const wHex = (w) => w.map((b) => hex(b, 2)).join('');
const sched = film('One round key gives them all', [
  'AES-128 stretches its key of 4 words into 44, four words for each round key. Here are round keys 0 to 3; row 0 is the key itself.',
  ['Most words are the word before XOR the word four back: $w_i = w_{i-1} \\oplus w_{i-4}$.', 3],
  ['The first word of each row first sends the word before through $g$: rotate one byte, S-box each byte, XOR a round constant.', 3],
  ['Turn the rule round: $w_{i-4} = w_i \\oplus w_{i-1}$. Holding row 3, the last three words of row 2 come straight out.', 3],
  ['For the first word, $w_{i-4} = w_i \\oplus g(w_{i-1})$, and $g$ only needs a word just found. Row 2 is complete.', 3],
  ['Repeat, row by row, up to the key. One round key, any one, is the whole key. That is why attacks aim for the last round key.', 4],
  'Choose which round key the attacker holds and watch the rows above it fill in.',
], [slide('k', 'round key held', 1, 3, 3)], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0, X = 56, cw = 80, Y = 44, rh = 46, held = end ? v.k : 3;
  const known = (i) => { const r = i >> 2; if (k < 3 && !end) return k >= 0; if (r >= held) return true; if (end) { const steps = (held - r - 1) * 4 + (3 - (i & 3)); return at(6) * held * 4 > steps; } if (r === 2) return k >= 4 || (k === 3 && (i & 3) > 0 && at(3) > ((3 - (i & 3)) / 3)); if (r < 2) return k === 5 && at(5) > ((1 - r) * 4 + (3 - (i & 3)) + 1) / 9; return false; };
  range(4, (r) => R(g, `round ${r}`, X - 8, Y + r * rh + 15, { size: 12, c: 'soft', o: at(0) }));
  range(16, (i) => { const r = i >> 2, c = i & 3, x = X + c * cw, y = Y + r * rh, kn = known(i), first = k <= 2 && !end; box(g, kn || first ? wHex(Wd[i]) : '?', x, y, cw - 6, 30, { mono: true, size: 12, c: first ? (r === 0 ? 'yellow' : 'blue') : r >= held && (k >= 3 || end) ? 'yellow' : kn ? 'green' : 'soft', fill: kn ? 0.25 : 0.06, o: first ? seg(at(0), r, 4) : 1 }); L(g, `w${i}`, x + 2, y - 5, { size: 11, c: 'soft', o: first ? seg(at(0), r, 4) : 1 }); });
  const mid = (i) => [X + (i & 3) * cw + (cw - 6) / 2, Y + (i >> 2) * rh + 15];
  const ring = (i, c, o) => g.rect(X + (i & 3) * cw - 1, Y + (i >> 2) * rh - 1, cw - 4, 32, { c, fill: 0, w: 3, o });
  if (k === 1 && !end) { const t = at(1); ring(1, 'ink', during(t, 0, 0.4)); ring(4, 'ink', during(t, 0.2, 0.6)); ring(5, 'red', during(t, 0.5, 1)); T(g, 'w5 = w4 ⊕ w1', 200, 250, { size: 16, c: 'ink', o: t }); }
  if (k === 2 && !end) { const t = at(2); ring(0, 'ink', during(t, 0, 0.4)); ring(3, 'ink', during(t, 0.2, 0.6)); ring(4, 'red', during(t, 0.5, 1)); T(g, 'w4 = w0 ⊕ g(w3)', 200, 250, { size: 16, c: 'ink', o: t }); T(g, 'g: rotate, S-box, round constant', 200, 274, { size: 12, c: 'soft', o: t }); }
  if (k === 3 && !end) T(g, 'w11 = w15 ⊕ w14,  w10 = w14 ⊕ w13,  w9 = w13 ⊕ w12', 200, 250, { size: 12, c: 'green', o: at(3) });
  if (k === 4 && !end) T(g, 'w8 = w12 ⊕ g(w11)', 200, 250, { size: 16, c: 'green', o: at(4) });
  if (k === 5 || end) { const done = range(16).every(known); T(g, done ? `key found: ${wHex(Wd[0]).slice(0, 8)}…` : 'working back…', 200, 250, { size: 15, bold: done, c: done ? 'green' : 'soft' }); if (done) tickMark(g, 334, 250); }
});

// ---------- 12.3 What each layer is for
const spread = (on, drop) => { let s = on; if (drop !== 1) s = s.map((rw, r) => rw.map((_, c) => rw[(c + r) % 4])); if (drop !== 2) { const full = range(4, (c) => s.some((rw) => rw[c])); s = s.map((rw) => rw.map((_, c) => full[c])); } return s; };
const after = (n, drop) => { let s = range(4, (r) => range(4, (c) => r === 1 && c === 2)); for (let i = 0; i < n; i++) s = spread(s, drop); return s; };
const NAMES = ['nothing', 'ShiftRows', 'MixColumns'];
const layers = film('What each layer of AES is for', [
  'One byte of the input changes, marked ×. Follow which bytes of the state it reaches, round by round.',
  ['Full AES: after one round its whole column has changed, after two rounds every byte.', 3],
  ['Leave out ShiftRows. MixColumns fills the column, but nothing carries bytes across: the change is stuck in one quarter of the state.', 3],
  ['Leave out MixColumns. ShiftRows moves the byte, but it never spreads: one byte in, one byte out, for every round.', 3],
  ['Leave out SubBytes, and every step is linear. Then $E(x \\oplus y) = E(x) \\oplus E(y) \\oplus E(0)$, and 129 known blocks give the whole cipher.', 3],
  ['Leave out AddRoundKey, and there is no key at all. Each layer stops its own attack. None is spare.', 3],
  'Choose a layer to leave out and the number of rounds.',
], [slide('drop', 'left out', 0, 2, 0, 1, (x) => ['none', 'SR', 'MC'][x]), slide('n', 'rounds', 0, 4, 2)], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0, W = 28;
  const grid = (x0, y0, s, o, label, mark = 1) => { range(16, (i) => { const r = i % 4, c = i >> 2, a = s[r][c] && mark > 0; g.rect(x0 + c * W, y0 + r * W, W - 3, W - 3, { c: a ? 'yellow' : 'soft', fill: a ? 0.6 * Math.min(1, mark) : 0.08, w: 1, o }); if (a) T(g, '×', x0 + c * W + W / 2 - 1, y0 + r * W + W / 2 - 1, { size: 15, bold: true, c: 'back', o: o * Math.min(1, mark) }); }); T(g, label, x0 + 2 * W, y0 - 12, { size: 12, c: 'soft', o }); };
  if (k <= 3 || end) {
    const drop = end ? v.drop : k === 2 ? 1 : k === 3 ? 2 : 0, n = end ? v.n : k === 0 ? 0 : 2, t = end ? at(6) : k === 0 ? at(0) : at(k), xs = [24, 144, 264];
    if (end) { const s = after(n, drop), c = s.flat().filter(Boolean).length; grid(140, 50, at(6) < 0.5 ? after(0, drop) : s, 1, `after ${n} round${n === 1 ? '' : 's'}`); T(g, `${c} of 16 bytes changed`, 200, 200, { size: 16, bold: true, c: c === 16 ? 'green' : 'red' }); T(g, drop ? `${NAMES[drop]} left out` : 'full AES', 200, 230, { size: 13, c: 'soft' }); }
    else { range(n + 1, (i) => grid(xs[i], 50, after(i, drop), i ? during(t, (i - 1) / 2, i / 2) : 1, i ? `round ${i}` : 'input', k === 0 ? at(0) : 1));
      if (k >= 1) { const c = after(2, drop).flat().filter(Boolean).length; T(g, drop ? `${NAMES[drop]} left out: ${c} of 16` : 'full AES: 16 of 16 after two rounds', 200, 200, { size: 16, bold: true, c: c === 16 ? 'green' : 'red', o: during(t, 0.8, 1) }); if (c < 16) T(g, drop === 1 ? 'four separate 32-bit ciphers' : 'sixteen separate 8-bit ciphers', 200, 228, { size: 13, c: 'soft', o: during(t, 0.85, 1) }); } }
  } else {
    const t = at(k), items = [['SubBytes', 'stops linear algebra'], ['ShiftRows', 'carries change across columns'], ['MixColumns', 'spreads change inside a column'], ['AddRoundKey', 'brings in the key']];
    if (k === 4) { T(g, 'with no S-box:', 200, 40, { size: 14, c: 'soft', o: t }); T(g, 'E(x ⊕ y) = E(x) ⊕ E(y) ⊕ E(0)', 200, 76, { size: 17, mono: true, c: 'yellow', o: during(t, 0.2, 0.5) }); T(g, '1 + 128 known blocks fix E completely', 200, 116, { size: 14, c: 'ink', o: during(t, 0.5, 0.8) }); }
    items.forEach(([a, b], i) => { const o = k === 5 ? seg(t, i, 4) : i === 0 ? during(t, 0.7, 1) : 0, y = k === 5 ? 60 + i * 44 : 170; if (o <= 0) return; box(g, a, 40, y - 14, 110, 28, { c: 'blue', o, size: 13 }); L(g, b, 164, y, { size: 13, c: 'ink', o }); tickMark(g, 366, y, { o }); });
  }
});

// ---------- 12.4 Decrypting in the order of encryption
const equiv = film('Decrypting in the order of encryption', [
  'A middle round of encryption runs SubBytes, ShiftRows, MixColumns, AddRoundKey. Decryption undoes them from the last: key, InvMix, InvShift, InvSub.',
  ['InvShiftRows only moves bytes and InvSubBytes changes each byte where it stands, so the two may swap.', 3],
  ['InvMixColumns is linear, so a key added before it can be added after it, once passed through it: $\\mathrm{IMC}(y \\oplus K) = \\mathrm{IMC}(y) \\oplus \\mathrm{IMC}(K)$.', 3],
  ['Now read the steps in fours: InvSub, InvShift, InvMix, AddKey. The same order as encryption, with inverse parts.', 3],
  ['The price: the middle round keys go through InvMixColumns once, when the key is set up. Then one pipeline serves both ways.', 3],
  ['What may not swap: InvShiftRows and InvMixColumns. One moves bytes between columns, the other mixes inside a column.', 3],
  'Choose a byte and a row. InvShift then InvSub, or InvSub then InvShift: the same byte lands in the same place.',
], [slide('x', 'byte', 0, 255, 0x53, 1, (x) => hex(x, 2)), slide('r', 'row', 0, 3, 2)], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0;
  if (end) { const x = v.x, r = v.r, c = 1, c2 = (c + r) % 4, t = at(6); T(g, `byte ${hex(x, 2)} in row ${r}, column ${c}`, 200, 34, { size: 15, c: 'ink' });
    [['InvShift, then InvSub', 84], ['InvSub, then InvShift', 184]].forEach(([name, y], i) => { L(g, name, 20, y - 30, { size: 12, c: 'soft' }); const p1 = i ? [hex(ISB[x], 2), c] : [hex(x, 2), c2], o2 = during(t, 0.5, 1); box(g, hex(x, 2), 20, y - 16, 60, 32, { mono: true, c: 'blue' }); arrow(g, [86, y], [128, y], { upto: during(t, 0, 0.4) }); box(g, `${p1[0]}  col ${p1[1]}`, 134, y - 16, 110, 32, { mono: true, size: 12, c: 'soft', o: during(t, 0, 0.4) }); arrow(g, [250, y], [292, y], { upto: o2 }); box(g, `${hex(ISB[x], 2)}  col ${c2}`, 298, y - 16, 90, 32, { mono: true, size: 12, c: 'green', o: o2 }); });
    T(g, 'same byte, same place', 200, 250, { size: 15, bold: true, c: 'green', o: during(at(6), 0.8, 1) }); tickMark(g, 300, 250, { o: during(at(6), 0.8, 1) }); return; }
  // Decryption of round j and the start of round j - 1, six steps; two pairs swap.
  const sw = 58, sg = 4, SX = 14, px = (p) => SX + p * (sw + sg), swapSR = k >= 1 ? (k === 1 ? at(1) : 1) : 0, swapK = k >= 2 ? (k === 2 ? at(2) : 1) : 0;
  L(g, 'encryption round', px(2), 36, { size: 12, c: 'soft' }); ['SubBytes', 'ShiftRows', 'MixCol', 'AddKey'].forEach((s, i) => box(g, s, px(2 + i), 46, sw, 28, { c: 'yellow', size: 11 }));
  L(g, `decryption: round j`, px(0), 112, { size: 12, c: 'soft', o: at(0) }); L(g, 'round j − 1', px(4), 112, { size: 12, c: 'soft', o: at(0) }); g.line([[px(4) - 2, 118], [px(4) - 2, 158]], { c: 'soft', w: 1, o: at(0) });
  const dec = [['K', 'K', 0, 1, swapK], ['IMC', 'InvMix', 1, 0, swapK], ['ISR', 'InvShift', 2, 3, swapSR], ['ISB', 'InvSub', 3, 2, swapSR], ['K2', 'K', 4, 5, swapK], ['IMC2', 'InvMix', 5, 4, swapK]], y0 = 124;
  dec.forEach(([id, name, a, b, s]) => { const moving = (id[0] === 'K' || id[0] === 'I' && id[1] === 'M') ? k === 2 : k === 1, lift = moving ? Math.sin(Math.PI * s) * (a < b ? -16 : 16) : 0, isK = id[0] === 'K'; box(g, isK ? (s > 0.5 ? '⊕IMC(K)' : '⊕K') : name, px(mix(a, b, s)), y0 + lift, sw, 28, { c: isK ? 'red' : 'blue', size: 11, o: at(0) }); });
  if (k >= 3) { const o = k === 3 ? at(3) : 1; g.line([[px(2), 160], [px(2), 166], [px(6) - sg, 166], [px(6) - sg, 160]], { c: 'green', w: 2, o, upto: k === 3 ? at(3) : 1 }); T(g, 'InvSub, InvShift, InvMix, key: the encryption order', 200, 186, { size: 13, c: 'green', o }); }
  if (k >= 4 && k < 5) { const t = at(4); box(g, 'K', 40, 214, 40, 28, { c: 'red', o: t }); arrow(g, [86, 228], [130, 228], { upto: t }); box(g, 'InvMix', 136, 214, 80, 28, { c: 'blue', o: t }); arrow(g, [222, 228], [266, 228], { upto: during(t, 0.3, 1) }); box(g, 'IMC(K)', 272, 214, 80, 28, { c: 'red', o: during(t, 0.4, 1) }); T(g, 'once, at key setup', 200, 270, { size: 13, c: 'soft', o: during(t, 0.5, 1) }); }
  if (k === 5) { const t = at(5); box(g, 'InvShift', 80, 214, 84, 28, { c: 'blue', o: t }); box(g, 'InvMix', 236, 214, 84, 28, { c: 'blue', o: t }); arrow(g, [170, 222], [230, 222], { upto: during(t, 0.2, 0.6), c: 'red' }); arrow(g, [230, 236], [170, 236], { upto: during(t, 0.2, 0.6), c: 'red' }); cross(g, 200, 260, { o: during(t, 0.6, 1) }); L(g, 'cannot swap', 214, 260, { size: 13, c: 'red', o: during(t, 0.6, 1) }); }
});

// ---------- 13.1 One bad block in CBC
const P0 = [0x6, 0xB, 0x2, 0xE, 0x9], IV0 = 0x5;
// a toy cipher whose example shows real garbage: P3 changes in more than one bit, in CBC and in ECB
const E4 = (() => { for (let s = 41; s < 400; s++) { const E = perm(16, s), D = range(16, (y) => E.indexOf(y)); let c = IV0; const C = P0.map((p) => (c = E[p ^ c])), d1 = D[C[2] ^ 4] ^ C[1] ^ P0[2], d2 = D[E[P0[2]] ^ 4] ^ P0[2]; if (d1 & (d1 - 1) && d2 & (d2 - 1)) return E; } return perm(16, 41); })(), D4 = range(16, (y) => E4.indexOf(y));
const encCBC = (P) => { let c = IV0; return P.map((p) => (c = E4[p ^ c])); };
const MODES = ['CBC', 'CTR', 'CFB', 'ECB'];
const decAll = (mode, C) => C.map((c, j) => { const prev = j ? C[j - 1] : IV0; if (mode === 'CBC') return D4[c] ^ prev; if (mode === 'ECB') return D4[c]; if (mode === 'CTR') return c ^ E4[(IV0 + j) % 16]; return c ^ E4[prev]; });
const encAll = (mode, P) => { if (mode === 'CBC') return encCBC(P); if (mode === 'ECB') return P.map((p) => E4[p]); if (mode === 'CTR') return P.map((p, j) => p ^ E4[(IV0 + j) % 16]); let c = IV0; return P.map((p) => (c = p ^ E4[c])); };
const cbc = film('One bad block in CBC', [
  'CBC decrypts block $j$ as $P_j = D(C_j) \\oplus C_{j-1}$. Here are five toy blocks of one hex digit each.',
  ['A bit of $C_3$ flips on the way. $D(C_3)$ changes completely, so $P_3$ is garbage.', 3],
  ['$C_3$ is also XORed into $P_4$. So $P_4$ has exactly the same bit flipped, and nothing else.', 3],
  ['$P_5$ needs only $C_4$ and $C_5$, and both are intact. The damage ends after two blocks.', 2],
  'That neat flip in $P_4$ is a gift: flip any bit of $C_3$ you like, and the same bit of $P_4$ flips. CBC gives secrecy, not integrity.',
  ['In CTR a flip lands only on the same bit of the same block. In ECB only that block is garbage. No mode notices.', 3],
  'Choose the mode, the block hit and the bit flipped.',
], [slide('m', 'mode', 0, 3, 0, 1, (x) => MODES[x]), slide('j', 'block', 1, 5, 3), slide('b', 'bit', 0, 3, 0)], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0, mode = end ? MODES[v.m] : k === 5 ? (at(5) < 0.5 ? 'CTR' : 'ECB') : 'CBC', j = end ? v.j - 1 : 2, bit = end ? v.b : 2, C = encAll(mode, P0), hit = k >= 1 || end, C2 = C.map((c, i) => (hit && i === j ? c ^ (1 << bit) : c)), P = decAll(mode, C2), X = 70, cw = 64;
  L(g, 'C', 14, 60, { size: 15, bold: true, o: at(0) }); L(g, 'P', 14, 210, { size: 15, bold: true, o: at(0) }); T(g, mode, 26, 136, { size: 12, c: 'soft', o: at(0) });
  range(5, (i) => { const x = X + i * cw, show = seg(at(0), i, 5) + (k >= 1 || end ? 1 : 0), bad = hit && i === j; box(g, hex(C2[i]), x, 44, 46, 32, { mono: true, size: 16, c: bad ? 'red' : 'blue', o: Math.min(1, show), w: bad ? 3 : 1.5 }); T(g, `C${i + 1}`, x + 23, 30, { size: 11, c: 'soft', o: Math.min(1, show) }); if (bad) T(g, `C${j + 1}: bit ${bit} flipped on the way`, 200, 12, { size: 12, c: 'red' });
    const reveal = end ? at(6) * 5 > i : k === 0 ? at(0) * 5 > i + 0.5 : k === 1 ? i < j || at(1) > 0.5 && i === j : k === 2 ? i <= j || at(2) > 0.5 && i === j + 1 : k === 3 ? i <= j + 1 || at(3) > 0.05 : true, diff = P[i] ^ P0[i], o = reveal ? (k === 3 && !end && i > j + 1 ? at(3) : 1) : 0;
    const junk = hit && diff && i === j + (mode === 'CFB' ? 1 : 0) && mode !== 'CTR'; box(g, hex(P[i]), x, 194, 46, 32, { mono: true, size: 16, c: junk ? 'red' : diff ? 'yellow' : 'green', o: Math.min(o, Math.min(1, show)) }); if (o && diff) { if (junk) { cross(g, x + 23, 248, { s: 5 }); T(g, 'garbage', x + 23, 266, { size: 11, c: 'red' }); } else T(g, `bit ${Math.log2(diff)} flipped`, x + 23, 248, { size: 11, c: 'yellow' }); } else if (o && hit) tickMark(g, x + 23, 248, { s: 5 });
    if (mode === 'CBC' || mode === 'CFB') { arrow(g, [x + 23, 80], [x + 23, 186], { c: 'soft', w: 1.5, o: Math.min(1, show) * 0.8 }); if (i < 4) arrow(g, [x + 48, 70], [x + cw + 16, 186], { c: hit && i === j && k >= 2 || end && i === j ? 'red' : 'soft', w: 1.5, o: Math.min(1, show) * 0.8 }); }
    else arrow(g, [x + 23, 80], [x + 23, 186], { c: 'soft', w: 1.5, o: Math.min(1, show) * 0.8 }); });
  if (k === 4 && !end) T(g, 'choose the bit in C3, get that bit of P4', 200, 287, { size: 13, c: 'yellow', o: at(4) });
});

// ---------- 13.2 The padding oracle
const DC = [0x3C, 0x9A, 0x51, 0xE7], PREV = [0x48, 0xF3, 0x1D, 0x82], PL = DC.map((x, i) => x ^ PREV[i]);
const valid = (x) => { const n = x[3]; return n >= 1 && n <= 4 && x.slice(4 - n).every((y) => y === n); };
const fakeFor = (pos, f) => range(4, (i) => (i < pos ? PREV[i] : i === pos ? f : DC[i] ^ (4 - pos))); // pos counts from 0; bytes after pos already set to give the target
const oracle = film('The padding oracle, one byte at a time', [
  'The server decrypts block $C$ and XORs the previous block in. It only tells you whether the padding at the end is valid.',
  ['Eve sends her own previous block and tries every value of its last byte. Almost every try fails.', 4],
  ['One value passes: the last byte came out as 01. So $D(C)$ ends in that value XOR 01.', 3],
  ['XOR that with the real previous byte, and the last plaintext byte is known.', 3],
  ['Next she sets her last byte to give 02, and searches byte 3 for 02 02. Then 03 03 03, and so on.', 4],
  'At most 256 tries a byte, 4096 for a 16-byte block, and no key. The fix is to check a MAC before even looking at the padding.',
  'Choose the byte being found and slide through the tries.',
], [slide('p', 'byte', 1, 4, 4), slide('f', 'try', 0, 255, 0, 1, (x) => hex(x, 2))], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0, X = 120, cw = 60, rowY = [40, 96, 152];
  const pos = end ? v.p - 1 : k >= 4 ? 2 : 3, target = DC[pos] ^ (4 - pos), f = end ? v.f : k === 0 ? 0x10 : k === 1 ? Math.round(at(1) * (target - 6)) : target, fake = fakeFor(pos, f), out = DC.map((x, i) => x ^ fake[i]), ok = valid(out), knownD = (i) => i > pos || (k >= 2 || end) && i === pos && ok;
  R(g, 'Eve sends', X - 10, rowY[0] + 16, { size: 12, c: 'soft', o: at(0) }); R(g, 'D(C)', X - 10, rowY[1] + 16, { size: 12, c: 'soft', o: at(0) }); R(g, 'Eve ⊕ D(C)', X - 10, rowY[2] + 16, { size: 12, c: 'soft', o: at(0) }); T(g, `real previous block: ${PREV.map((x) => hex(x, 2)).join(' ')}`, 200, 16, { size: 12, c: 'soft', o: at(0) });
  range(4, (i) => { const x = X + i * cw; box(g, hex(fake[i], 2), x, rowY[0], 50, 32, { mono: true, c: i === pos ? 'yellow' : 'blue', o: at(0), w: i === pos ? 3 : 1.5 }); box(g, knownD(i) ? hex(DC[i], 2) : '??', x, rowY[1], 50, 32, { mono: true, c: knownD(i) ? 'green' : 'soft', o: at(0) }); box(g, i >= pos ? hex(out[i], 2) : '··', x, rowY[2], 50, 32, { mono: true, c: i >= pos ? (ok ? 'green' : 'red') : 'soft', o: end ? during(at(6), 0, 0.5) : at(0) }); });
  T(g, ok ? `valid: ends in ${range(4 - pos, () => hex(4 - pos, 2)).join(' ')}` : 'invalid padding', 200, 214, { size: 16, bold: true, c: ok ? 'green' : 'red', o: at(0) }); if (ok) tickMark(g, 340, 214); else cross(g, 330, 214);
  if ((k >= 2 && k < 4 && ok) || (end && ok)) T(g, `D(C) byte ${pos + 1} = ${hex(f, 2)} ⊕ ${hex(4 - pos, 2)} = ${hex(DC[pos], 2)}`, 200, 246, { size: 14, c: 'green', o: end ? 1 : k === 2 ? during(at(2), 0.3, 1) : 1 });
  if ((k === 3 || end) && ok) T(g, `plaintext byte ${pos + 1} = ${hex(DC[pos], 2)} ⊕ ${hex(PREV[pos], 2)} = ${hex(PL[pos], 2)}`, 200, 274, { size: 14, c: 'yellow', o: end ? 1 : at(3) });
  if (k === 4) T(g, 'byte 4 now set to give 02', 200, 254, { size: 13, c: 'soft', o: at(4) });
  if (k === 5) T(g, '≤ 256 tries per byte, no key', 200, 262, { size: 15, c: 'yellow', o: at(5) });
});

// ---------- 13.3 A predictable IV
const E3 = perm(16, 77), PSTAR = 0x9, IV1 = 0x4, IV2 = 0x5;
const beast = film('Why a predictable IV fails', [
  'Earlier, CBC sent a secret first block $P^*$ under $\\text{IV}_1$. Eve saw $\\text{IV}_1$ and the ciphertext $C^*$, but not $P^*$.',
  ['The IVs are a counter, so Eve knows the next one, $\\text{IV}_2$, before she picks her message.', 3],
  ['She guesses $G$ and sends $Q = G \\oplus \\text{IV}_1 \\oplus \\text{IV}_2$. CBC XORs $\\text{IV}_2$ in, and it cancels.', 3],
  ['The cipher sees $G \\oplus \\text{IV}_1$. If $G = P^*$, out comes $C^*$ again, and Eve knows her guess was right.', 3],
  'Each query tests one guess. A secret laid out so that one byte is unknown falls in 256 queries: the BEAST attack on TLS 1.0.',
  ['A random IV drawn after the message is chosen leaves nothing to cancel. Unique is not enough for CBC: it must be unpredictable.', 3],
  'Choose Eve\'s guess and watch the output.',
], [slide('g', 'guess', 0, 15, 3, 1, (x) => hex(x))], (g, at, v) => {
  const k = last(at, 7), end = at(6) > 0, G = end ? v.g : k >= 3 ? PSTAR : 0x3, Q = G ^ IV1 ^ IV2, Cs = E3[PSTAR ^ IV1], out = E3[Q ^ (k === 5 && !end ? 0xB : IV2)], same = out === Cs;
  const col = (x, title, top, iv, mid, outv, o, c) => { T(g, title, x + 60, 26, { size: 12, c: 'soft', o }); box(g, top, x + 30, 40, 60, 30, { mono: true, c, o }); arrow(g, [x + 60, 74], [x + 60, 98], { o }); box(g, iv, x, 102, 120, 26, { mono: true, size: 12, c: 'soft', o }); arrow(g, [x + 60, 132], [x + 60, 150], { o }); box(g, mid, x + 30, 154, 60, 28, { mono: true, size: 12, c: 'ink', o }); arrow(g, [x + 60, 186], [x + 60, 202], { o }); box(g, 'E', x + 40, 206, 40, 26, { c: 'yellow', o, bold: true }); arrow(g, [x + 60, 236], [x + 60, 250], { o }); box(g, outv, x + 30, 254, 60, 30, { mono: true, c: 'blue', o }); };
  col(30, 'earlier message', 'P* = ?', `⊕ IV₁ = ${hex(IV1)}`, 'P*⊕IV₁', `C* = ${hex(Cs)}`, at(0), 'soft');
  if (k >= 1 || end) { const o = end ? during(at(6), 0, 0.6) : k === 1 ? at(1) : 1, ready = k >= 2 || end; col(250, 'Eve\'s message', ready ? `Q = ${hex(Q)}` : 'Q = ?', `⊕ IV₂ = ${hex(k === 5 && !end ? 0xB : IV2)}`, ready ? `${hex(Q ^ (k === 5 && !end ? 0xB : IV2))}` : '', ready && (k >= 3 || end) ? hex(out) : '?', o, 'yellow'); }
  if (k === 2 && !end) T(g, `Q = ${hex(G)} ⊕ ${hex(IV1)} ⊕ ${hex(IV2)} = ${hex(Q)}`, 200, 166, { size: 12, c: 'yellow', o: during(at(2), 0.3, 1), dy: -96 });
  if (k >= 3 || end) { const o = end ? 1 : k === 3 ? during(at(3), 0.4, 1) : 1; T(g, same ? 'C* again: right' : 'new output: wrong', 200, 196, { size: 13, bold: true, c: same ? 'green' : 'red', o }); if (same) tickMark(g, 200, 222, { o }); else cross(g, 200, 222, { o }); }
  if (k >= 2 || end) T(g, `guess G = ${hex(G)}`, 200, 268, { size: 13, c: 'yellow', o: end ? 1 : k === 2 ? at(2) : 1 });
  if (k === 5 && !end) T(g, 'random IV₂: nothing to cancel', 200, 140, { size: 12, c: 'green', o: at(5) });
  if (k === 4 && !end) T(g, '≤ 256 guesses a byte', 200, 140, { size: 12, c: 'yellow', o: at(4) });
});

export default { '12.1': branch, '12.2': sched, '12.3': layers, '12.4': equiv, '13.1': cbc, '13.2': oracle, '13.3': beast };
