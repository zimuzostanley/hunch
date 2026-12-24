// Chapter 26: WEP's reused keystream and its birthday bound, the WPA2 handshake as an offline test, KRACK's nonce reset, and why SAE leaves nothing to test.
import { L, T, box, check, cross, during, hex, live, mark, pw, px, range, step } from './b-lib.js';

const P1 = [0x47, 0x45, 0x54, 0x20], P2 = [0x50, 0x49, 0x4e, 0x3d], KS = [0x9c, 0x31, 0xe7, 0x5a];
const SUB = [1, 2, 4, 8, 16, 9, 18, 13, 3, 6, 12]; // powers of 2 mod 23: the subgroup of order 11
const dlog2 = (x) => SUB.indexOf(x);

export default {
  26: {
    title: 'One keystream, used twice',
    beats: [
      { say: 'WEP seals each frame by XOR with a keystream made from the network key and a 24-bit IV. The IV goes in the clear.' },
      { say: 'Two frames with the same IV get the same keystream $K$. XOR the two ciphertexts and $K$ cancels: $C_1 \\oplus C_2 = P_1 \\oplus P_2$.' },
      { say: 'If one plaintext is known, such as a standard header, the other falls out: $P_2 = C_1 \\oplus C_2 \\oplus P_1$.', move: 3 },
      { say: 'There are only $2^{24}$ IVs. Chosen at random, two frames probably share one after about $1.18 \\sqrt{2^{24}} \\approx 4{,}800$ frames.' },
      { say: 'The checksum does not save it: a CRC is linear, so flipping chosen bits and the matching CRC bits passes the check.' },
      { say: 'Choose how many frames are sent. The curve is the chance that some IV has come round twice.' },
    ],
    controls: [{ id: 'n', label: 'frames sent', min: 0, max: 40, step: 1, value: 12, format: (x) => Math.round(250 * 1.2 ** x).toLocaleString('en-GB') }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, h = (a) => a.map((x) => hex(x, 2)).join(' '), C1 = P1.map((x, i) => x ^ KS[i]), C2 = P2.map((x, i) => x ^ KS[i]);
      if (!end) { const o3 = at(3), top = 1 - o3; const row = (s, a, y, c, o) => { L(g, s, 24, y, { size: 12, c, o: o * top }); T(g, h(a), 270, y, { size: 13, c, o: o * top }); };
        row('C1 = P1 ⊕ K', C1, 50, 'blue', at(0)); row('C2 = P2 ⊕ K', C2, 80, 'green', at(0)); row('same IV, same K', KS, 110, 'soft', at(0) * (1 - at(1)));
        g.line([[24, 124], [376, 124]], { c: 'soft', w: 1.5, o: at(1) * top }); row('C1 ⊕ C2 = P1 ⊕ P2', C1.map((x, i) => x ^ C2[i]), 146, 'yellow', at(1)); row('known P1 = “GET ”', P1, 186, 'blue', at(2)); row('so P2 =', P2, 216, 'pink', at(2)); T(g, '“PIN=”: read without the key', 270, 244, { size: 12, c: 'pink', o: at(2) * top }); }
      const oc = end ? 1 : at(3) * (1 - at(4) * 0.0), X = (n) => 40 + 340 * Math.log(n / 250) / Math.log(1.2 ** 40), Y = (q) => 250 - 180 * q, prob = (n) => 1 - Math.exp(-(n * n) / 2 ** 25);
      if (oc > 0) { g.line([[40, 250], [380, 250]], { c: 'soft', w: 1.5, o: oc }); g.line([[40, 250], [40, 66]], { c: 'soft', w: 1.5, o: oc }); g.line(range(81, (k) => { const n = 250 * 1.2 ** (k / 2); return [X(n), Y(prob(n))]; }), { c: 'red', w: 2.5, o: oc, upto: end ? 1 : during(at(3), 0, 0.7) }); T(g, '1', 30, 70, { size: 12, c: 'soft', o: oc }); T(g, '0', 30, 250, { size: 12, c: 'soft', o: oc }); T(g, 'frames sent (log scale)', 210, 268, { size: 12, c: 'soft', o: oc });
        const n = end ? Math.round(250 * 1.2 ** v.n) : 4823; g.dot([X(n), Y(prob(n))], { c: 'yellow', r: 5, o: oc }); T(g, `${n.toLocaleString('en-GB')} frames: ${(prob(n) * 100).toFixed(1)}%`, 210, 40, { c: 'yellow', o: oc }); }
      const o4 = end ? 0 : at(4); if (o4 > 0) T(g, 'CRC(a ⊕ b) = CRC(a) ⊕ CRC(b): no key needed', 210, 286, { size: 12, c: 'red', o: o4 });
    },
  },
  '26.1': {
    title: 'A captured handshake is a test for every guess',
    beats: [
      { say: 'In WPA2-Personal the passphrase and the network name go through PBKDF2, 4,096 rounds of HMAC, to give the PMK.' },
      { say: 'The four-way handshake sends two nonces in the clear. PMK, nonces and both MAC addresses give the session key PTK.' },
      { say: 'Message 2 carries a MIC: a MAC made with part of the PTK. It proves the phone knew the PMK.', move: 3 },
      { say: 'Eve records the handshake. For each guessed passphrase she recomputes PMK, PTK and MIC, and compares. No more radio needed.' },
      { say: 'So the only defence is a passphrase with too many possibilities to try. The 4,096 rounds only slow each guess.' },
      { say: 'Choose the passphrase and how many guesses a second Eve can test.' },
    ],
    controls: [{ id: 'k', label: 'passphrase', min: 0, max: 4, step: 1, value: 1, format: (x) => ['8 digits', '8 lower-case letters', '3 random words', '10 letters and digits', '5 random words'][x] }, { id: 'r', label: 'guesses a second', min: 3, max: 7, step: 1, value: 5, format: (x) => `10^${x}` }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0;
      const o0 = at(0); box(g, 'passphrase + SSID', 80, 44, 130, 26, { c: 'yellow', o: o0, size: 12 }); g.arrow([145, 44], [195, 44], { c: 'soft', w: 2, o: o0 }); T(g, 'PBKDF2 ×4096', 172, 68, { size: 12, c: 'soft', o: o0 }); box(g, 'PMK', 230, 44, 60, 26, { c: 'yellow', o: o0 });
      const o1 = at(1); box(g, 'ANonce, SNonce, MACs', 110, 100, 170, 26, { c: 'blue', o: o1, size: 12 }); T(g, 'in the clear', 110, 124, { size: 12, c: 'blue', o: o1 }); g.arrow([230, 58], [262, 86], { c: 'soft', w: 2, o: o1 }); g.arrow([196, 100], [256, 100], { c: 'soft', w: 2, o: o1 }); box(g, 'PTK', 290, 100, 60, 26, { c: 'green', o: o1 });
      const o2 = at(2); g.arrow([290, 114], [290, 146], { c: 'soft', w: 2, o: o2 }); box(g, 'MIC in message 2', 290, 160, 140, 26, { c: 'pink', o: o2, size: 12 }); T(g, 'sent in the clear too', 290, 184, { size: 12, c: 'pink', o: o2 });
      const o3 = end ? 1 : at(3); if (o3 > 0) { L(g, 'Eve, offline:', 24, 166, { size: 12, c: 'red', bold: true, o: o3 }); ['guess → PMK → PTK → MIC', 'same MIC? found it'].forEach((s, i) => L(g, s, 24, 188 + i * 18, { size: 12, c: 'red', o: step(o3, i, 2) })); }
      const N = [1e8, 26 ** 8, 7776 ** 3, 36 ** 10, 7776 ** 5][end ? v.k : 1], R = 10 ** (end ? v.r : 5), sec = N / R, sup = (x, d) => { const [m, e] = x.toExponential(d).split('e+'); return Number(e) < 4 ? Math.round(x).toLocaleString('en-GB') : `${m} × 10${[...e].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')}`; }, fmt = (s) => (s < 120 ? `${s.toFixed(0)} seconds` : s < 7200 ? `${(s / 60).toFixed(0)} minutes` : s < 172800 ? `${(s / 3600).toFixed(1)} hours` : s < 3.15e7 * 2 ? `${(s / 86400).toFixed(0)} days` : `${sup(s / 3.15e7, 1)} years`);
      const o4 = end ? 1 : at(4); T(g, `${sup(N, 2)} passphrases`, 200, 248, { c: 'yellow', o: o4 }); T(g, `all tried in ${fmt(sec)}`, 200, 272, { c: sec > 3.15e9 ? 'green' : 'red', bold: true, o: o4 });
    },
  },
  '26.2': {
    title: 'KRACK: the same nonce twice',
    beats: [
      { say: 'After the handshake the phone installs the key and numbers its frames 1, 2, 3, … Each nonce gives a different keystream.' },
      { say: 'Eve blocks the phone’s message 4, so the access point thinks message 3 was lost and sends it again.' },
      { say: 'The phone, following the standard, installs the same key again, and resets its frame number to 1.', move: 3 },
      { say: 'Now frames 1, 2, … are sent again under the same key and the same nonces: the same keystream as before.' },
      { say: 'XOR of a pair is the XOR of the plaintexts, just as with WEP. The password was never needed.' },
      { say: 'Choose how many frames go out before Eve replays message 3. Each one gets a twin.' },
    ],
    controls: [{ id: 'k', label: 'frames before the replay', min: 1, max: 8, step: 1, value: 5 }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, k = end ? v.k : 4, X = (i) => 40 + i * 38;
      L(g, 'phone sends', 24, 40, { size: 12, c: 'soft', o: at(0) }); range(k, (i) => { const o = end ? 1 : step(at(0), i, k); box(g, `n=${i + 1}`, X(i) + 14, 70, 32, 24, { c: 'blue', o, size: 12 }); });
      const o1 = end ? 1 : at(1); box(g, 'msg 4', 100, 124, 60, 24, { c: 'soft', o: o1, size: 12 }); cross(g, 140, 124, o1); T(g, 'Eve blocks it', 210, 124, { size: 12, c: 'red', o: o1 }); box(g, 'msg 3 again', 320, 124, 96, 24, { c: 'yellow', o: o1, size: 12 });
      const o2 = end ? 1 : at(2); T(g, 'key installed again, n back to 1', 200, 160, { c: 'yellow', o: o2 });
      const o3 = end ? 1 : at(3); range(k, (i) => { const o = end ? 1 : step(o3, i, k); box(g, `n=${i + 1}`, X(i) + 14, 200, 32, 24, { c: 'red', o, size: 12 }); });
      const o4 = end ? 1 : at(4); T(g, `${k} pair${k > 1 ? 's' : ''} share a keystream: C ⊕ C′ = P ⊕ P′`, 200, 256, { c: 'red', bold: true, o: o4 });
    },
  },
  '26.3': {
    title: 'Why SAE gives a listener nothing to test',
    beats: [
      { say: 'Toy SAE: work mod 23 in the group of 11 powers of 2. The password picks the element $P$; here $P = 2$.' },
      { say: 'Alice picks secrets $r = 3$ and $m = 5$, and sends $s = r + m = 8$ and $E = P^{-m} = 18$.' },
      { say: 'Her peer computes $P^s E = P^r$, and the key comes from that. Eve hears only $s = 8$ and $E = 18$.', move: 3 },
      { say: "Can Eve test a guessed password $P'$? For every guess there are $r'$ and $m'$ with the same $s$ and $E$. Nothing rules it out." },
      { say: 'So each guess costs Eve a live run against a real device, which can refuse after a few failures. There is no offline search.' },
      { say: 'Pick a guessed password. Some secrets always fit what Eve heard.' },
    ],
    controls: [{ id: 'q', label: 'guessed element', min: 1, max: 10, step: 1, value: 8, format: (x) => String(SUB[x]) }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, R = (i) => [200 + 110 * Math.sin((2 * Math.PI * i) / 11), 128 - 96 * Math.cos((2 * Math.PI * i) / 11)];
      SUB.forEach((x, i) => { g.circle(R(i), 13, { c: x === 2 ? 'yellow' : 'soft', fill: 0.15, w: 1.6, o: at(0) }); T(g, String(x), ...R(i), { size: 12, o: at(0) }); }); T(g, 'powers of 2 mod 23', 200, 128, { size: 12, c: 'soft', o: at(0) });
      const o1 = end ? 1 : at(1); box(g, 's = 8', 64, 252, 70, 26, { c: 'blue', o: o1, size: 13 }); box(g, 'E = 18', 150, 252, 76, 26, { c: 'blue', o: o1, size: 13 }); g.circle(R(dlog2(18)), 17, { c: 'blue', w: 2, o: o1 });
      const o2 = end ? 0 : at(2) * (1 - at(3)); T(g, 'peer: 2⁸ · 18 ≡ 8 = Pʳ', 300, 252, { size: 12, c: 'green', o: o2 });
      const q = end ? v.q : 8, Pq = SUB[q], mq = (11 - ((dlog2(18) * inv11(q)) % 11)) % 11, rq = (((8 - mq) % 11) + 11) % 11, o3 = end ? 1 : at(3);
      if (o3 > 0) { g.circle(R(q), 17, { c: 'pink', w: 2.5, o: o3 }); g.tex(`\\text{guess } ${Pq}:\\ m' = ${mq},\\ r' = ${rq}`, [306, 248], { size: 13, c: 'pink', o: o3 }); g.tex(`${Pq}^{-${mq}} \\equiv ${pw(pw(Pq, mq, 23), 21, 23)},\\ ${rq} + ${mq} \\equiv 8`, [306, 272], { size: 13, c: 'pink', o: o3 }); check(g, 380, 222, o3); }
      const o4 = end ? 0 : at(4); T(g, 'each guess needs a live attempt', 200, 292, { size: 12, c: 'yellow', o: o4 });
    },
  },
};
// For P' = 2^q, E = P'^(-m) means 2^(dlog E) = 2^(-q m), so m = -dlog(E) / q mod 11.
function inv11(q) { for (let x = 1; x < 11; x++) if ((q * x) % 11 === 1) return x; return 0; }
