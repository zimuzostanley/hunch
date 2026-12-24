// Chapter 25: the TLS 1.3 handshake as a growing transcript, the key schedule, record nonces, and BEAST worked on one byte.
import { L, T, box, check, cross, during, hex, live, mark, px, range, step } from './b-lib.js';

const E8 = (x) => (x * 167 + 53) & 255; // a toy one-byte block cipher: any permutation will do
const IV = [0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0a, 0x0b, 0x0c];

export default {
  '25.1': {
    title: 'The handshake as one growing record',
    beats: [
      { say: 'The client opens with its offers and a key share, $A = 5^6 \\bmod 23 = 8$, in the clear.' },
      { say: 'The server picks one offer and sends $B = 19$. Both compute $Z = 2$, and from here everything is encrypted. But to whom?' },
      { say: 'The server sends its certificate. That proves nothing yet: a certificate is public, and anyone can copy it.', move: 3 },
      { say: 'CertificateVerify: the server signs a hash of every message so far with the key its certificate names. Only that key’s holder can.' },
      { say: 'Finished: each side sends a MAC of the whole record, under a key from $Z$. Both must have seen the very same bytes.' },
      { say: 'Choose what Eve does on the wire, and see which check catches her.' },
    ],
    controls: [{ id: 'eve', label: 'Eve', min: 0, max: 3, step: 1, value: 1, format: (x) => ['does nothing', 'deletes strong offers', 'swaps in her own share', 'sends a copied certificate, no signature'][x] }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, eve = end ? v.eve : 0, M = [['ClientHello', 'offers, A = 8', 'blue'], ['ServerHello', eve === 2 ? 'B = 10 (Eve’s)' : 'B = 19', 'green'], ['Certificate', 'bank.example', 'green'], ['CertificateVerify', 'sign(hash of all above)', 'yellow'], ['Finished', 'MAC(hash of all above)', 'pink']];
      const bad = { 0: -1, 1: 3, 2: 3, 3: 3 }[eve], y = (i) => 40 + i * 46;
      M.forEach(([nm, sub, c], i) => { const o = end ? 1 : i < 2 ? at(i) : i === 2 ? at(2) : at(i), gone = eve === 3 && i === 3; box(g, '', 110, y(i), 180, 38, { c: gone ? 'faint' : c, o: o * (gone ? 0.5 : 1), fill: 0.08 }); T(g, nm, 110, y(i) - 8, { bold: true, size: 13, o: o * (gone ? 0.5 : 1) }); T(g, gone ? 'missing' : sub, 110, y(i) + 9, { size: 12, c: gone ? 'red' : 'soft', o }); if (i >= 2 && !end) T(g, i === 2 ? 'public: copyable' : i === 3 ? 'needs the private key' : 'needs Z', 300, y(i), { size: 12, c: c, o }); });
      if (!end) { const o1 = at(1) * (1 - at(2) * 0.6); T(g, 'Z = 2 on both sides', 300, y(1), { c: 'green', size: 12, o: o1 }); g.line([[204, y(1) + 22], [380, y(1) + 22]], { c: 'faint', w: 1, dash: true, o: at(1) }); L(g, 'encrypted below', 286, y(1) + 34, { size: 12, c: 'soft', o: at(1) * (1 - at(2)) }); range(2, (k) => { const i = k + 3, o = during(at(i), 0.2, 0.8); g.line([[22, y(i)], [14, y(i)], [14, y(0) - 6], [22, y(0) - 6]], { c: M[i][2], w: 2, upto: o, o: o }); }); }
      if (end) { const msg = ['every check passes: the client goes on', 'the signed hash covers the offers: mismatch', 'the server signed B = 19, not 10: mismatch', 'no signature with the certified key: refuse'][eve]; if (eve === 1) cross(g, 30, y(0), 1); if (eve === 2) cross(g, 30, y(1), 1); M.forEach((_, i) => i >= 3 && mark(g, eve === 0, 214, y(i), 1)); T(g, msg, 200, 284, { c: eve ? 'red' : 'green', bold: true, size: 13 }); if (bad >= 0) g.arrow([300, 268], [214, y(bad) + 8], { c: 'red', w: 1.5, o: 0.8 }); }
    },
  },
  '25.2': {
    title: 'Three secrets, one after another',
    beats: [
      { say: 'The key schedule makes three secrets in a chain. Each is an HKDF-Extract of the one before and one new input.' },
      { say: 'The Early secret takes a pre-shared key from an earlier session, or zeros. Early data, 0-RTT, is sealed with a key from it.' },
      { say: 'The Handshake secret mixes in the fresh Diffie–Hellman value $Z$. The handshake messages are sealed with keys from it.', move: 3 },
      { say: 'The Master secret takes nothing new. The application keys come from it, after the whole handshake.' },
      { say: 'Steal the pre-shared key later: the Early secret falls, and so does the 0-RTT data. With a fresh $Z$ mixed in, the rest holds.' },
      { say: 'Choose what was mixed in and what the attacker holds. Red marks every secret she can now compute.' },
    ],
    controls: [{ id: 'mode', label: 'session', min: 0, max: 2, step: 1, value: 1, format: (x) => ['full', 'resume + DH', 'resume, no DH'][x] }, { id: 'psk', label: 'attacker has the PSK', min: 0, max: 1, step: 1, value: 1, format: (x) => (x ? 'yes' : 'no') }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, mode = end ? v.mode : 1, has = end ? v.psk > 0 : at(4) > 0, Y = [60, 150, 240];
      const early = mode !== 0 && has, hs = early && mode === 2, ms = hs, open = [early, hs, ms], ins = [mode === 0 ? 'zeros' : 'PSK', mode === 2 ? 'zeros' : 'Z (fresh DH)', 'zeros'], outs = [mode === 0 ? 'no early data' : '0-RTT key', 'handshake keys', 'application keys'];
      ['Early', 'Handshake', 'Master'].forEach((s, i) => { const o = end ? 1 : at(i === 0 ? 0 : i === 1 ? 2 : 3) || (i === 0 ? at(0) : 0), red = (end || at(4) > 0) && open[i]; box(g, `${s} secret`, 200, Y[i], 140, 34, { c: red ? 'red' : 'blue', o, fill: red ? 0.3 : 0.1 }); g.arrow([60, Y[i]], [128, Y[i]], { c: 'soft', w: 2, o }); T(g, ins[i], 52, Y[i] - 16, { size: 12, c: ins[i][0] === 'P' ? 'yellow' : ins[i][0] === 'Z' ? 'green' : 'soft', o, align: 'center' }); g.arrow([272, Y[i]], [300, Y[i]], { c: 'soft', w: 2, o }); T(g, outs[i], 344, Y[i], { size: 12, c: red ? 'red' : 'ink', o }); if (i) g.arrow([200, Y[i - 1] + 18], [200, Y[i] - 18], { c: 'soft', w: 2, o }); });
      if (!end && at(1) > 0) T(g, 'or zeros', 52, Y[0] + 16, { size: 12, c: 'soft', o: at(1) * (1 - at(4)) });
      if (end || at(4) > 0) T(g, open.every(Boolean) ? 'everything opens' : early ? 'only the 0-RTT data opens' : 'nothing opens', 200, 286, { c: open[0] ? 'red' : 'green', bold: true, o: end ? 1 : at(4) });
    },
  },
  '25.3': {
    title: 'A nonce no record repeats',
    beats: [
      { say: 'Each direction has its own key and a 12-byte static IV, here 01 02 … 0C. Neither is sent with the records.' },
      { say: 'Both sides count records from 0. The nonce of record $n$ is the IV XOR $n$, written in the last 8 bytes.' },
      { say: 'Record 258 is 01 02 in hex, so only the last two IV bytes change: 0B ⊕ 01 = 0A and 0C ⊕ 02 = 0E.', move: 3 },
      { say: 'Different counts give different nonces, so with one key no nonce repeats. The count itself never travels: it costs no bytes.' },
      { say: 'Long before the count could wrap, after about $2^{24.5}$ full records under AES-GCM, a KeyUpdate moves to a new key and restarts the count.' },
      { say: 'Choose the record number and watch which bytes change.' },
    ],
    controls: [{ id: 'n', label: 'record number', min: 0, max: 4095, step: 1, value: 777 }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, n = end ? v.n : at(2) > 0 ? 3 + Math.round(during(at(2), 0, 0.7) * 255) : at(1) > 0 ? Math.round(during(at(1), 0.2, 0.9) * 3) : 0, sq = range(12, (i) => (i >= 4 ? Math.floor(n / 256 ** (11 - i)) % 256 : 0)), X = (i) => 34 + i * 30;
      const rowsY = [70, 130, 200], lab = ['static IV', `record ${n}`, 'nonce'];
      rowsY.forEach((y, k) => { const o = k === 0 ? at(0) : end ? 1 : at(1); L(g, lab[k], 18, y - 26, { size: 12, c: ['blue', 'yellow', 'green'][k], o }); range(12, (i) => { const b = [IV[i], sq[i], IV[i] ^ sq[i]][k], hot = k > 0 && sq[i] !== 0; g.rect(X(i) - 13, y - 13, 26, 26, { c: hot ? ['blue', 'yellow', 'green'][k] : 'faint', fill: hot ? 0.35 : 0.08, w: 1.4, o }); T(g, hex(b, 2), X(i), y, { size: 12, o, c: hot ? 'ink' : 'soft' }); }); });
      T(g, '⊕', 200, 100, { size: 16, o: end ? 1 : at(1) }); g.line([[18, 166], [382, 166]], { c: 'soft', w: 1.5, o: end ? 1 : at(1) });
      const o3 = end ? 0 : at(3) * (1 - at(4)); T(g, 'record numbers differ, so nonces differ', 200, 250, { c: 'green', o: o3 }); const o4 = end ? 0 : at(4); T(g, 'about 24 million records: KeyUpdate, new key', 200, 250, { c: 'yellow', o: o4 });
      if (end) T(g, `${n} = ${n.toString(16).toUpperCase().padStart(4, '0')} in hex`, 200, 250, { c: 'yellow' });
    },
  },
  '25.4': {
    title: 'BEAST, one byte at a time',
    beats: [
      { say: 'CBC sends $C_i = E(P_i \\oplus C_{i-1})$. In TLS 1.0 a record began from the last block of the one before, already on the wire.' },
      { say: 'Earlier, a block holding one secret cookie byte $S$ went out: $C^* = E(S \\oplus C^*_{\\text{prev}})$. Eve saw $C^*$ and $C^*_{\\text{prev}}$.' },
      { say: 'Eve’s script sends $P = G \\oplus C^*_{\\text{prev}} \\oplus C_{i-1}$ for a guess $G$. The $C_{i-1}$ cancels inside the cipher.', move: 3 },
      { say: 'So the cipher gets $G \\oplus C^*_{\\text{prev}}$. If $G = S$, out comes $C^*$ exactly; any other guess gives another block.' },
      { say: 'At most 256 tries find the byte. The cure is an IV nobody can know before choosing $P$; TLS 1.3 dropped CBC entirely.' },
      { say: 'Try guesses. The secret byte is hidden; only a match tells Eve she has it.' },
    ],
    controls: [{ id: 'G', label: 'guess G', min: 0, max: 255, step: 1, value: 60, format: (x) => hex(x, 2) }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, S = 0x4b, Cp = 0x9e, Cs = E8(S ^ Cp), Ci = 0x37, G = end ? v.G : at(3) > 0 ? S : 0x21, P = G ^ Cp ^ Ci, inn = P ^ Ci, out = E8(inn), hit = out === Cs, h = (x) => hex(x, 2);
      const o1 = end ? 1 : at(1); box(g, `C*prev = ${h(Cp)}`, 100, 46, 150, 26, { c: 'soft', o: o1, size: 12 }); box(g, `C* = ${h(Cs)}`, 300, 46, 120, 26, { c: 'yellow', o: o1, size: 12 }); T(g, `E(S ⊕ ${h(Cp)}), S unknown`, 200, 78, { size: 12, c: 'soft', o: o1 });
      const o0 = at(0); box(g, `C(i−1) = ${h(Ci)}`, 100, 116, 150, 26, { c: 'blue', o: o0, size: 12 }); T(g, 'on the wire before Eve chooses', 290, 116, { size: 12, c: 'blue', o: o0 * (1 - at(2) * 0.6) });
      const o2 = end ? 1 : at(2); L(g, `P = G ⊕ ${h(Cp)} ⊕ ${h(Ci)} = ${h(P)}`, 30, 160, { size: 13, c: 'pink', o: o2 }); L(g, `cipher input: ${h(P)} ⊕ ${h(Ci)} = ${h(inn)}`, 30, 188, { size: 13, o: o2 }); L(g, `G = ${h(G)}`, 300, 160, { size: 13, c: 'pink', bold: true, o: o2 });
      const o3 = end ? 1 : at(3); box(g, `out: ${h(out)}`, 120, 232, 110, 28, { c: hit ? 'yellow' : 'red', o: o3, size: 13 }); mark(g, hit, 200, 232, o3); T(g, hit ? 'equals C*: G is the cookie byte' : 'not C*: try another guess', 296, 232, { size: 12, c: hit ? 'green' : 'red', o: o3 });
      T(g, 'toy one-byte cipher E', 200, 284, { size: 12, c: 'soft', o: at(0) * (1 - (end ? 0 : at(4))) }); const o4 = end ? 0 : at(4); T(g, 'fresh unpredictable IV: P can no longer cancel it', 200, 284, { size: 12, c: 'green', o: o4 });
    },
  },
};
