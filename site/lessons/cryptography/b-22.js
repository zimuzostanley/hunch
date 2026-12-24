// Chapter 22: who could have made it, signatures that multiply, the nonce as a second unknown, twin signatures, and re-addressed envelopes.
import { L, T, add, box, clamp, clock, cross, check, during, inv, lane, live, md, mix, pts, pw, px, range, step, times } from './b-lib.js';

const N = 33, D = 7, EE = 3; // 3 * 7 = 21 = 1 mod 20
const n = 19, d0 = 7, k0 = 3, r0 = 10; // the book's toy ECDSA: y^2 = x^3 + 2x + 2 mod 17, G = (5, 1), order 19
const sigOf = (h, k = k0, r = r0) => md(inv(k, n) * (h + d0 * r), n), lineOf = (h, s, r = r0) => { const w = inv(s, n); return [md(h * w, n), md(r * w, n)]; };
const C17 = pts(2, 2, 17), W17 = range(19, (i) => times(i, [5, 1], 2, 17));

const env = (g, x, y, w, h, c, o, name) => { g.rect(x - w / 2, y - h / 2, w, h, { c, fill: 0.1, w: 2, o }); g.line([[x - w / 2, y - h / 2], [x, y - h / 2 + 12], [x + w / 2, y - h / 2]], { c, w: 1.5, o: o * 0.8 }); T(g, name, x, y + h / 2 + 11, { size: 12, c, o }); };

export default {
  '22.1': {
    title: 'What a judge can conclude',
    beats: [
      { say: 'Alice and Bob share one secret key. Alice sends an order with a tag made from it, and Bob checks the tag with the same key.' },
      { say: 'Later Alice denies it. Bob shows the tag to a judge. Who could have made it?' },
      { say: 'Alice could. But so could Bob: checking the tag needs the very key that makes it. The tag proves nothing to an outsider.' },
      { say: 'With a signature, the key that makes it stays with Alice. The key that checks it can be printed in the newspaper.', move: 3 },
      { say: 'Now one person could have made it, and the judge can check that without learning any secret.' },
      { say: 'How sure is that? In the security game the attacker may have any messages signed, and wins with one valid signature on a new one.' },
      { say: 'Let more people share the tag key, and count the suspects. The signature’s count never moves.' },
    ],
    controls: [{ id: 'm', label: 'share the key', min: 2, max: 6, step: 1, value: 3 }],
    draw(g, at, v) {
      px(g); live(g, at(6)); const end = at(6) > 0, m = end ? v.m : 2, names = ['Alice', 'Bob', 'Carol', 'Dan', 'Eve', 'Frank'], X = (i, k) => 200 + (i - (k - 1) / 2) * Math.min(110, 340 / k), key = (x, y, c, o) => { g.circle([x - 8, y], 5, { c, w: 2.5, o }); g.line([[x - 3, y], [x + 10, y], [x + 10, y + 5]], { c, w: 2.5, o }); g.line([[x + 5, y], [x + 5, y + 4]], { c, w: 2.5, o }); };
      L(g, 'shared-key tag', 14, 20, { c: 'yellow', bold: true, o: at(0) }); range(m, (i) => { const x = X(i, m); T(g, names[i], x, 50, { o: at(0), bold: true }); key(x, 70, 'yellow', at(0)); const s = end ? 1 : step(at(2), i, 2); g.circle([x, 58], 27, { c: 'red', w: 2.5, o: s, to: 360 * s }); });
      g.arrow([X(0, m) + 34, 58], [X(1, m) - 34, 58], { c: 'soft', w: 2, upto: end ? 0 : at(0), o: end ? 0 : at(0) * (1 - 0.7 * at(1)) }); if (!end) { T(g, 'order + tag', 200, 45, { size: 12, c: 'soft', o: at(0) * (1 - at(2)) }); } T(g, end || at(2) > 0 ? `suspects: ${m}` : 'who made the tag?', 200, 108, { c: 'red', size: 16, bold: true, o: end ? 1 : Math.max(at(1), at(2)) });
      const o3 = end ? 1 : at(3), o4 = end ? 1 : at(4); g.line([[20, 134], [380, 134]], { c: 'faint', o: o3 }); L(g, 'signature', 14, 154, { c: 'green', bold: true, o: o3 }); T(g, 'Alice', 80, 184, { o: o3, bold: true }); key(80, 204, 'green', o3); T(g, 'signing key', 80, 231, { size: 12, c: 'green', o: o3 });
      ['Bob', 'the judge', 'anyone'].forEach((s, i) => { const x = 190 + i * 78, o = end ? 1 : step(at(3), i + 1, 4); T(g, s, x, 184, { o }); key(x, 204, 'blue', o); if (i === 1) T(g, 'checking key, public', x, 224, { size: 12, c: 'blue', o }); }); g.circle([80, 193], 27, { c: 'red', w: 2.5, o: o4, to: 360 * o4 }); T(g, 'suspects: 1', 200, 255, { c: 'green', size: 16, bold: true, o: o4 });
      T(g, 'signed: m₁, m₂, m₃    forge: any other m', 200, 280, { c: 'yellow', o: end ? 0 : at(5) });
    },
  },
  '22.2': {
    title: 'Signatures that multiply, and the hash that stops it',
    beats: [
      { say: 'Textbook RSA signs $m$ as $m^d$. Here the modulus is 33 and $d = 7$. The signature of 2 is 29, and the signature of 4 is 16.' },
      { say: 'Multiply the messages: $2 \\times 4 = 8$. Multiply the signatures: $29 \\times 16 = 464$, which is 2 mod 33.' },
      { say: 'And 2 is the true signature of 8. Powers respect multiplication, so two signatures make a third that Alice never gave.' },
      { say: 'Going backwards is easier still. Pick any signature, cube it with the public $e = 3$, and call the result the message.' },
      { say: 'Now sign a hash instead. Messages land in scattered places, with no pattern anyone can steer.', move: 3 },
      { say: 'The numbers still multiply. But the product is a hash value, and no way is known to find a message that has it.' },
      { say: 'Choose two messages. The forged pair always checks: signature cubed gives the message.' },
    ],
    controls: [{ id: 'a', label: '$m_1$', min: 2, max: 32, step: 1, value: 4 }, { id: 'b', label: '$m_2$', min: 2, max: 32, step: 1, value: 7 }],
    draw(g, at, v) {
      px(g); live(g, at(6)); const end = at(6) > 0, a = end ? v.a : 2, b = end ? v.b : 4, c = (a * b) % N, S = (m) => pw(m, D, N), hash = end ? 0 : at(4), old = 1 - hash;
      T(g, 'message', 92, 26, { c: 'blue', bold: true, o: at(0) * old }); T(g, 'signature', 306, 26, { c: 'green', bold: true, o: at(0) * old }); const row = (m, s, y, o, c1 = 'blue') => { box(g, String(m), 92, y, 56, 32, { c: c1, size: 17, o }); g.arrow([126, y], [270, y], { c: 'yellow', w: 2.5, upto: o, o }); box(g, String(s), 306, y, 56, 32, { c: 'green', size: 17, o: during(o, 0.5, 1) }); };
      row(a, S(a), 66, step(end ? 1 : at(0), 0, 2) * old); row(b, S(b), 114, step(end ? 1 : at(0), 1, 2) * old); T(g, 'to the power 7: Alice only', 198, 90, { size: 12, c: 'yellow', o: at(0) * old });
      const o1 = (end ? 1 : at(1)) * old; [[92, 'blue'], [306, 'green']].forEach(([x, col]) => { T(g, '×', x + (x < 200 ? -48 : 48), 90, { size: 22, c: col, o: o1 }); g.arrow([x, 134], [x, 166], { c: col, w: 2, upto: o1, o: o1 }); }); box(g, String(c), 92, 186, 56, 32, { c: 'blue', size: 17, o: o1 }); box(g, String((S(a) * S(b)) % N), 306, 186, 56, 32, { c: 'red', size: 17, o: o1 }); const o2 = (end ? 1 : at(2)) * old; g.arrow([126, 186], [270, 186], { c: 'red', w: 2.5, upto: o2, o: o2 }); T(g, 'also a true pair', 198, 174, { c: 'red', o: o2 });
      const o3 = (end ? 1 : at(3)) * old, sg = end ? (S(a) * S(b)) % N : 7, back = pw(sg, EE, N); if (!end) box(g, '7', 306, 240, 56, 32, { c: 'red', size: 17, o: o3 }); if (!end) { g.arrow([270, 240], [126, 240], { c: 'red', w: 2.5, upto: o3, o: o3 }); box(g, String(back), 92, 240, 56, 32, { c: 'red', size: 17, o: during(o3, 0.6, 1) }); } T(g, end ? `${sg} cubed, mod 33: ${back}` : 'cube: anyone', 198, end ? 240 : 228, { c: 'red', size: end ? 16 : 12, o: o3 });
      if (hash > 0) { range(6, (i) => { const y = 62 + i * 36, o = step(hash, i, 6), t = [19, 4, 28, 13, 7, 31][i]; T(g, `letter ${i + 1}`, 60, y, { o }); const x = 130 + (t / 33) * 250; g.arrow([90, y], [x - 9, y], { c: 'soft', w: 1.2, upto: o, o: o * 0.6 }); g.dot([x, y], { c: 'blue', r: 6, o }); T(g, String(t), x, y - 14, { size: 12, c: 'blue', o }); }); T(g, 'hash of the letter, 0 to 32', 254, 282, { size: 13, c: 'soft', o: hash }); const p = (19 * 4) % 33, x = 130 + (p / 33) * 250; g.line([[x, 46], [x, 264]], { c: 'red', w: 2, dash: true, upto: at(5), o: at(5) }); T(g, `19 × 4 = ${p}: whose hash?`, x + 6, 26, { c: 'red', align: 'left', o: during(at(5), 0.4, 1) }); }
    },
  },
  '22.3': {
    title: 'One nonce twice, and the key falls out',
    beats: [
      { say: 'An ECDSA signature hides two numbers: the private key $d$ and the nonce $k$. Put every possible $d$ along the bottom and $k$ up the side, mod 19.' },
      { say: 'The signature gives one equation, $k = 18 + 6d$. So the true pair is on this line of dots. That is all this equation alone says.' },
      { say: 'Every column has one dot: by this equation alone, any key is still possible. The public key pins $d$, but finding it is a discrete logarithm.' },
      { say: 'A second signature with a fresh, unbiased nonce brings a new equation but a new unknown too, so the equations alone never catch up.' },
      { say: 'Now suppose the same nonce is used twice. Both lines live in the same picture, about the same $k$.', move: 3 },
      { say: 'Two lines, one crossing: $d = 7$, $k = 3$. Anyone who holds the two signatures can find it.' },
      { say: 'Change the hash of the second message. The lines still cross at the key. Make it equal to the first and nothing new is learned.' },
    ],
    controls: [{ id: 'h', label: 'second hash', min: 0, max: 18, step: 1, value: 5 }],
    draw(g, at, v) {
      px(g); live(g, at(6)); const end = at(6) > 0, X = (i) => 46 + i * 13, Y = (i) => 262 - i * 13, [u, w] = lineOf(11, sigOf(11)), h2 = end ? v.h : 5, s2 = sigOf(h2), ok = s2 !== 0, [u2, w2] = ok ? lineOf(h2, s2) : [0, 0], same = h2 === 11;
      range(n, (i) => { g.line([[X(i), Y(0)], [X(i), Y(n - 1)]], { c: 'faint', w: 1, o: at(0) * 0.7 }); g.line([[X(0), Y(i)], [X(n - 1), Y(i)]], { c: 'faint', w: 1, o: at(0) * 0.7 }); if (i % 6 === 0) { T(g, String(i), X(i), 278, { size: 12, c: 'soft', o: at(0) }); T(g, String(i), 32, Y(i), { size: 12, c: 'soft', o: at(0) }); } }); T(g, 'key d', X(9), 291, { size: 12, c: 'soft', o: at(0) }); T(g, 'k', 18, Y(9), { c: 'soft', o: at(0) });
      range(n, (d) => { g.dot([X(d), Y(md(u + w * d, n))], { c: 'blue', r: 4.5, o: step(at(1), d, n, 0.3) * (at(2) > 0 && at(3) === 0 ? 1 : 1) }); }); const sweep = at(2) * (1 - at(3)); if (sweep > 0) { const i = Math.min(18, Math.floor(at(2) * 18.9)); g.line([[X(i), Y(0) + 5], [X(i), Y(18) - 5]], { c: 'yellow', w: 3, o: sweep * 0.8 }); L(g, `d = ${i}:\nk = ${md(u + w * i, n)} fits`, 300, 130, { c: 'yellow', o: sweep }); }
      L(g, 'signature 1', 300, 34, { c: 'blue', bold: true, o: at(1) }); g.tex(`k = ${u} + ${w}d`, [300, 56], { align: 'left', size: 14, c: 'blue', o: at(1) }); const fresh = at(3) * (1 - at(4)); L(g, 'signature 2', 300, 90, { c: 'pink', bold: true, o: end ? 1 : at(3) }); g.tex("k' = 5 + 11d", [300, 112], { align: 'left', size: 14, c: 'pink', o: fresh }); L(g, '3 unknowns,\n2 equations', 300, 152, { c: 'soft', o: fresh });
      const o4 = end ? 1 : at(4); if (o4 > 0) { if (ok) { g.tex(`k = ${u2} + ${w2}d`, [300, 112], { align: 'left', size: 14, c: 'pink', o: o4 }); range(n, (d) => g.dot([X(d), Y(md(u2 + w2 * d, n))], { c: 'pink', r: same ? 7 : 4.5, ring: same, o: step(o4, d, n, 0.3) })); } else L(g, 's = 0: sign again', 300, 112, { c: 'soft' }); }
      const o5 = end ? (ok && !same ? 1 : 0) : at(5); g.dot([X(d0), Y(k0)], { c: 'green', r: 10, ring: true, w: 3, o: o5 }); g.line([[X(d0), Y(k0) + 10], [X(d0), Y(0) + 6]], { c: 'green', dash: true, o: o5 }); L(g, 'd = 7\nk = 3', 300, 200, { c: 'green', size: 17, bold: true, o: o5 }); if (end && same) L(g, 'same message:\nsame line twice', 300, 200, { c: 'soft' });
    },
  },
  '22.4': {
    title: 'The twin of every ECDSA signature',
    beats: [
      { say: 'Here is a small curve mod 17, with 19 points counting infinity. A verifier turns a signature $(r, s)$ into one of its points.' },
      { say: 'For the signature (10, 8) the point is (10, 6). The verifier looks only at $x$: it is 10, equal to $r$. Accepted.' },
      { say: 'Now replace $s = 8$ by $19 - 8 = 11$. Everything the verifier computes changes sign.', move: 3 },
      { say: 'So it lands on the mirror point (10, 11). Same $x$, so (10, 11) is accepted as well. No key was needed.' },
      { say: 'The message is the same, so no new message was forged. But anything that names a payment by its signature now has two names for it.' },
      { say: 'The cure is a rule: only the smaller of $s$ and $19 - s$ is valid. EdDSA hashes the whole point, and must still check $S < \\ell$.' },
      { say: 'Choose $s$. Its twin always lands in the same column, so the two are accepted together or rejected together. Which values are accepted?' },
    ],
    controls: [{ id: 's', label: '$s$', min: 1, max: 18, step: 1, value: 5 }],
    draw(g, at, v) {
      px(g); live(g, at(6)); const end = at(6) > 0, X = (i) => 36 + i * 13.5, Y = (i) => 254 - i * 13.5, s = end ? v.s : 8, w = inv(s, n), k = md((11 + d0 * r0) * w, n), P = W17[k], M = [P[0], md(-P[1], 17)];
      range(17, (i) => { g.line([[X(i), Y(0)], [X(i), Y(16)]], { c: 'faint', w: 1, o: at(0) * 0.6 }); g.line([[X(0), Y(i)], [X(16), Y(i)]], { c: 'faint', w: 1, o: at(0) * 0.6 }); }); C17.forEach((q, i) => g.dot([X(q[0]), Y(q[1])], { c: 'soft', r: 4, o: step(at(0), i, 18, 0.3) })); g.line([[X(0), Y(8.5)], [X(16), Y(8.5)]], { c: 'soft', dash: true, w: 1.2, o: 0.7 * (end ? 1 : at(2)) });
      const o1 = end ? 1 : at(1), o2 = end ? 1 : during(at(2), 0.4, 1), o3 = end ? 1 : at(3); g.line([[X(P[0]), Y(-0.6)], [X(P[0]), Y(16.6)]], { c: 'yellow', w: 2, o: o1 }); T(g, `x = ${P[0]}`, X(P[0]), 276, { c: 'yellow', o: o1 }); g.dot([X(P[0]), Y(P[1])], { c: 'blue', r: 8, o: o1 }); g.dot([X(M[0]), Y(M[1])], { c: 'pink', r: 8, o: o2 }); g.arrow([X(P[0]) + 14, Y(P[1])], [X(P[0]) + 14, Y(M[1])], { c: 'pink', w: 2, upto: o2, o: end ? 0 : o2 * (1 - o3) });
      L(g, `s = ${s}`, 282, 40, { c: 'blue', size: 17, bold: true, o: o1 }); L(g, `point (${P[0]}, ${P[1]})`, 282, 62, { c: 'blue', o: o1 }); L(g, `s = ${n - s}`, 282, 104, { c: 'pink', size: 17, bold: true, o: end ? 1 : at(2) }); L(g, `point (${M[0]}, ${M[1]})`, 282, 126, { c: 'pink', o: end ? 1 : at(3) }); L(g, end && P[0] % n !== r0 ? `x is not r = 10:\nboth rejected` : 'x = r = 10:\nboth accepted', 282, 166, { c: end && P[0] % n !== r0 ? 'soft' : 'yellow', o: o3 }); if (!end) L(g, 'one payment,\ntwo names', 282, 208, { c: 'red', o: at(4) }); L(g, `keep s = ${Math.min(s, n - s)}\n(at most 9)`, 282, end ? 214 : 250, { c: 'green', o: end ? 1 : at(5) });
    },
  },
  '22.5': {
    title: 'A signed letter in the wrong envelope',
    beats: [
      { say: 'Alice writes “the plan is off”, signs it, and seals it in an envelope only Bob can open.' },
      { say: 'Bob opens it. The signature is good, so the words really are Alice’s.' },
      { say: 'Then Bob takes the signed letter, still untouched, and seals it in an envelope for Carol.', move: 3 },
      { say: 'Carol opens it and checks the signature. It is Alice’s. Carol believes that Alice wrote to her.' },
      { say: 'Nothing was forged. The signature vouches for the words, not for who they were meant for, or when.' },
      { say: 'So put the names inside what is signed: “Alice to Bob: the plan is off”. Now Carol sees it was not for her.' },
      { say: 'Turn the names on and off, and move the letter along its journey.' },
    ],
    controls: [{ id: 'j', label: 'journey', min: 0, max: 100, step: 1, value: 100, format: (x) => `${x}%` }, { id: 'n', label: 'names signed', min: 0, max: 1, step: 1, value: 0, format: (x) => (x ? 'yes' : 'no') }],
    draw(g, at, v) {
      px(g); live(g, at(6)); const end = at(6) > 0, names = end ? v.n > 0 : at(5) > 0, t = end ? v.j / 100 : at(5) > 0 ? 0.55 + 0.45 * at(5) : at(3) > 0 ? 0.96 + 0.04 * Math.min(1, at(3) * 3) : at(2) > 0 ? 0.5 + 0.46 * at(2) : at(1) > 0 ? 0.5 : 0.42 * at(0), xs = [74, 200, 326], x = t < 0.5 ? mix(74, 200, t / 0.5) : mix(200, 326, (t - 0.5) / 0.5), y = 132;
      ['Alice', 'Bob', 'Carol'].forEach((s, i) => { T(g, s, xs[i], 26, { size: 16, bold: true, o: end ? 1 : i < 2 ? at(0) : Math.max(at(2), at(3)) }); g.line([[xs[i], 38], [xs[i], 58]], { c: 'faint', o: at(0) }); });
      const open1 = t >= 0.46 && t <= 0.56, open2 = t > 0.985, sealed = !open1 && !open2, to = t < 0.5 ? 'to Bob' : 'to Carol'; const o = at(0); g.rect(x - 54, y - 26, 108, 52, { c: 'ink', fill: 0.08, w: 1.5, o }); T(g, names ? 'Alice to Bob:\nthe plan is off' : 'the plan is off', x, y - 6, { size: 13, o, c: 'ink' }); T(g, 'signed, Alice', x, y + 17, { size: 12, c: 'green', o });
      if (sealed) env(g, x, y, 122, 72, t < 0.5 ? 'blue' : 'pink', o, to);
      if (!end) { check(g, 200, 200, at(1) * (1 - at(2))); T(g, 'signature good', 200, 218, { c: 'green', o: at(1) * (1 - at(2)) }); }
      const c3 = end ? (open2 ? 1 : 0) : at(5) > 0 ? during(at(5), 0.85, 1) : at(3); if (c3 > 0) { (names ? cross : check)(g, 326, 196, c3); T(g, names ? 'not for me' : 'from Alice,\nto me', 326, 226, { c: names ? 'green' : 'red', bold: true, o: c3 }); }
      T(g, 'the signature covers the words only', 150, 262, { c: 'yellow', o: end ? 0 : at(4) * (1 - at(5)) }); T(g, 'the signature covers words and names', 150, 262, { c: 'green', o: end ? 0 : at(5) }); if (end) T(g, names ? 'covered: words and names' : 'covered: words only', 150, 262, { c: names ? 'green' : 'yellow' });
    },
  },
};
