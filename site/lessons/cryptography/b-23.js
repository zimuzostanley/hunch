// Chapter 23: Eve in the middle with real numbers, what a stolen key opens, triple Diffie–Hellman, downgrade, and extract-then-expand.
import { L, T, box, check, cross, during, lane, live, md, mix, msg, pw, px, range, step } from './b-lib.js';

const P = 23, G = 5, A0 = 6, B0 = 15;
const ORDER11 = range(11, (i) => pw(2, i, 23)); // the subgroup of order 11 mod 23

export default {
  23: {
    title: 'Eve in the middle, in numbers',
    beats: [
      { say: 'Work mod 23 with $g = 5$. Alice picks $a = 6$ and sends $5^6 = 8$. Bob picks $b = 15$ and sends $5^{15} = 19$.' },
      { say: 'Each raises the number received to their own secret: $19^6 = 2$ and $8^{15} = 2$. One key, and the wire showed only 8 and 19.' },
      { say: 'Now Eve sits on the wire. She keeps 8 and 19 and sends her own $5^3 = 10$ both ways.', move: 3 },
      { say: 'Alice gets $10^6 = 6$ and Bob gets $10^{15} = 5$. Eve knows 3, so she computes $8^3 = 6$ and $19^3 = 5$: both keys.' },
      { say: 'She opens what Alice sends with 6 and seals it again with 5 for Bob. To each side, 10 looks like any other number.' },
      { say: 'The fix: Bob signs the pair he saw, (10, 19). Alice saw (8, 10): neither number matches, and Eve cannot sign for Bob.' },
      { say: 'Choose Eve’s secret. Whatever it is, she ends up holding exactly the keys Alice and Bob compute.' },
    ],
    controls: [{ id: 'e', label: 'Eve’s secret', min: 2, max: 21, step: 1, value: 7 }],
    draw(g, at, v) {
      px(g); live(g, at(6)); const end = at(6) > 0, e = end ? v.e : 3, E = pw(G, e, P), A = pw(G, A0, P), B = pw(G, B0, P), mid = end ? 1 : at(2), kA = pw(E, A0, P), kB = pw(E, B0, P), XA = 58, XE = 200, XB = 342;
      lane(g, 'Alice', XA, 44, 250, { c: 'blue', o: at(0) }); lane(g, 'Bob', XB, 44, 250, { c: 'green', o: at(0) }); if (mid > 0) lane(g, 'Eve', XE, 44, 250, { c: 'red', o: mid });
      L(g, 'a = 6', XA + 8, 62, { size: 12, c: 'blue', o: at(0) }); T(g, 'b = 15', XB - 26, 62, { size: 12, c: 'green', o: at(0) }); if (mid > 0) T(g, `e = ${e}`, XE + 28, 62, { size: 12, c: 'red', o: mid });
      const o0 = at(0) * (1 - mid); msg(g, String(A), XA, XB, 92, o0, { c: 'blue' }); msg(g, String(B), XB, XA, 122, o0, { c: 'green' }); const o1 = at(1) * (1 - mid); T(g, 'key 2', XA, 160, { c: 'yellow', bold: true, size: 15, o: o1 }); T(g, 'key 2', XB, 160, { c: 'yellow', bold: true, size: 15, o: o1 });
      if (mid > 0) { msg(g, String(A), XA, XE, 92, mid, { c: 'blue' }); msg(g, String(E), XE, XB, 92, mid, { c: 'red' }); msg(g, String(B), XB, XE, 122, mid, { c: 'green' }); msg(g, String(E), XE, XA, 122, mid, { c: 'red' }); }
      const o3 = end ? 1 : at(3); g.tex(`${E}^{6} = ${kA}`, [XA, 160], { c: 'blue', size: 14, o: o3 }); g.tex(`${E}^{15} = ${kB}`, [XB, 160], { c: 'green', size: 14, o: o3 }); g.tex(`${A}^{${e}} = ${pw(A, e, P)}`, [XE - 46, 160], { c: 'red', size: 14, o: o3 }); g.tex(`${B}^{${e}} = ${pw(B, e, P)}`, [XE + 46, 160], { c: 'red', size: 14, o: o3 });
      const o4 = end ? 0 : at(4) * (1 - at(5)); msg(g, `sealed with ${kA}`, XA, XE, 200, o4, { c: 'blue', size: 12 }); msg(g, `sealed with ${kB}`, XE, XB, 222, o4, { c: 'green', size: 12 });
      const o5 = end ? 0 : at(5); if (o5 > 0) { box(g, 'Bob signs (10, 19)', XB - 52, 206, 112, 26, { c: 'green', o: o5, size: 12 }); box(g, 'Alice saw (8, 10)', XA + 52, 206, 112, 26, { c: 'blue', o: o5, size: 12 }); cross(g, 200, 206, during(o5, 0.5, 1)); T(g, 'no match: Alice stops', 200, 266, { c: 'red', o: during(o5, 0.5, 1) }); }
      if (end) T(g, `Eve holds both keys: ${kA} and ${kB}`, 200, 266, { c: 'red', bold: true });
      T(g, 'mod 23, g = 5', 200, 286, { size: 12, c: 'soft', o: at(0) });
    },
  },
  '23.1': {
    title: 'What a stolen key opens',
    beats: [
      { say: 'Eight days of recorded sessions, three ways. Top: each day’s key is sent sealed under the server’s long-term key.' },
      { say: 'On day 6 the server’s memory is copied, long-term key and all. Every recorded day opens at once: each key was sealed under it.' },
      { say: 'Middle: a fresh Diffie–Hellman pair each day, wiped at night. The copy holds only day 6’s pair, so days 1 to 5 stay shut.', move: 3 },
      { say: 'From day 6 the thief can pose as the server. That is a new problem, but the past is safe: that is forward secrecy.' },
      { say: 'Bottom: one “ephemeral” pair reused for three days. A copy of memory on day 6 holds the current pair, so days 4 to 6 open.' },
      { say: 'Move the day of the theft, and how long the pair is reused. Count what opens in each row.' },
    ],
    controls: [{ id: 'd', label: 'theft on day', min: 1, max: 8, step: 1, value: 4 }, { id: 'w', label: 'pair reused for', min: 1, max: 5, step: 1, value: 2, format: (x) => `${x} day${x > 1 ? 's' : ''}` }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, d = end ? v.d : 6, w = end ? v.w : 3, X = (i) => 62 + i * 37, Y = [70, 150, 230], lock = (x, y, open, c, o) => { g.rect(x - 9, y - 6, 18, 14, { c, fill: 0.35, w: 2, o }); g.line(range(7, (i) => [x - 6 * Math.cos((i * Math.PI) / 6), y - 6 - 5 * Math.sin((i * Math.PI) / 6) - 6 * open]), { c, w: 2, o }); };
      const rows = [{ name: 'key sealed under the long-term key', open: () => true, o: at(0), t: at(1) }, { name: 'fresh pair each day, wiped', open: (i) => i === d - 1, o: end ? 1 : at(2), t: end ? 1 : at(3) }, { name: `one pair for ${w} day${w > 1 ? 's' : ''}`, open: (i) => Math.floor(i / w) === Math.floor((d - 1) / w) && i < d, o: end ? 1 : at(4), t: end ? 1 : at(4) }];
      rows.forEach((row, k) => { L(g, row.name, 24, Y[k] - 30, { c: ['red', 'green', 'yellow'][k], o: row.o }); let n = 0; range(8, (i) => { const past = i < d, op = past && row.open(i) ? during(row.t, 0.2 + i * 0.05, 0.5 + i * 0.05) : 0; if (past && row.open(i)) n++; lock(X(i), Y[k], op, op > 0.5 ? 'red' : 'soft', row.o * (past ? 1 : 0.35)); if (k === 2 && w > 1 && i % w === 0) g.line([[X(i) - 20, Y[k] + 16], [X(Math.min(7, i + w - 1)) + 20, Y[k] + 16]], { c: 'yellow', w: 2, o: row.o * 0.6 }); }); T(g, `opened: ${n}`, 368, Y[k], { c: n ? 'red' : 'green', size: 12, o: row.t }); });
      range(8, (i) => T(g, String(i + 1), X(i), 284, { size: 12, c: 'soft', o: at(0) })); T(g, 'day', 40, 284, { size: 12, c: 'soft', o: at(0) }); const ot = end ? 1 : at(1); Y.forEach((y) => g.line([[X(d - 1) + 18, y - 18], [X(d - 1) + 18, y + 22]], { c: 'red', w: 2, dash: true, upto: ot, o: ot })); T(g, 'theft', X(d - 1) + 18, 266, { c: 'red', size: 12, o: ot, align: d > 7 ? 'right' : 'center' });
    },
  },
  '23.2': {
    title: 'Three Diffie–Hellman values',
    beats: [
      { say: 'Alice and Bob each hold a long-term key and a fresh one. Triple Diffie–Hellman joins them with three lines.' },
      { say: 'Each line is one value, like $g^{a_\\text{lt} b_\\text{eph}}$. Computing it needs the secret at either of its two ends.' },
      { say: 'The session key hashes all three. It falls only if every line can be computed.' },
      { say: 'Steal both long-term keys later. Two lines open, but fresh-to-fresh stays shut, because those secrets were wiped.', move: 3 },
      { say: 'Drop that third line and the same theft opens everything: the past is lost. Each line has a job.' },
      { say: 'Steal any secrets you like. Lines open when either end is stolen. Is the key still safe?' },
    ],
    controls: [{ id: 'al', label: 'Alice long-term', min: 0, max: 1, step: 1, value: 1, format: (x) => (x ? 'stolen' : 'safe') }, { id: 'ae', label: 'Alice fresh', min: 0, max: 1, step: 1, value: 0, format: (x) => (x ? 'stolen' : 'safe') }, { id: 'bl', label: 'Bob long-term', min: 0, max: 1, step: 1, value: 0, format: (x) => (x ? 'stolen' : 'safe') }, { id: 'be', label: 'Bob fresh', min: 0, max: 1, step: 1, value: 1, format: (x) => (x ? 'stolen' : 'safe') }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, N = { al: [92, 80], ae: [92, 200], bl: [308, 80], be: [308, 200] }, th = during(at(3), 0, 0.5), st = end ? v : { al: th > 0.5 ? 1 : 0, bl: th > 0.5 ? 1 : 0, ae: 0, be: 0 }, drop3 = !end && at(4) > 0;
      const lines = [['al', 'be', 'proves Alice'], ['ae', 'bl', 'proves Bob'], ['ae', 'be', 'fresh: the past']];
      let shut = 0; lines.forEach(([x, y, role], i) => { const gone = i === 2 && drop3, open = st[x] || st[y], o = step(at(1), i, 3) * (gone ? 1 - during(at(4), 0, 0.5) : 1); if (!open && !gone) shut++; const [p0, p1] = [N[x], N[y]], len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), u = [(p1[0] - p0[0]) / len, (p1[1] - p0[1]) / len]; g.line([[p0[0] + 23 * u[0], p0[1] + 23 * u[1]], [p1[0] - 23 * u[0], p1[1] - 23 * u[1]]], { c: open ? 'red' : 'green', w: open ? 3.5 : 2.5, dash: !open, o }); T(g, role, ...[[268, 152], [132, 152], [200, 222]][i], { size: 12, c: open ? 'red' : 'green', o }); });
      Object.entries(N).forEach(([k, p]) => { const s = st[k]; g.circle(p, 20, { c: s ? 'red' : k[0] === 'a' ? 'blue' : 'yellow', w: 2.5, fill: s ? 0.3 : 0.1, o: at(0) }); T(g, k[1] === 'l' ? 'long' : 'fresh', p[0], p[1], { size: 12, o: at(0) }); if (!end && k[1] === 'l' && th > 0 && th < 1) g.circle(p, 20 + 16 * th, { c: 'red', w: 2, o: 1 - th }); });
      T(g, 'Alice', 92, 36, { bold: true, c: 'blue', o: at(0) }); T(g, 'Bob', 308, 36, { bold: true, c: 'yellow', o: at(0) });
      const o2 = end ? 1 : at(2); T(g, shut ? 'session key safe' : 'session key falls', 200, 262, { size: 16, bold: true, c: shut ? 'green' : 'red', o: o2 }); T(g, `lines still shut: ${shut}`, 200, 284, { size: 12, c: 'soft', o: o2 });
    },
  },
  '23.3': {
    title: 'Downgrade, and the check that catches it',
    beats: [
      { say: 'Alice offers three ways to agree a key, strongest first. The last is a 512-bit group kept for old software.' },
      { say: 'Eve deletes the first two from the offer. Bob sees only the weak one and picks it.' },
      { say: 'At the end each side MACs everything it sent and saw. Alice’s record has three offers, Bob’s has one.', move: 3 },
      { say: 'But the MAC key comes from the weak group. If Eve solves its logarithm before the handshake times out, she fixes both MACs.' },
      { say: 'TLS 1.3 also has the server sign the whole record with its long-term key. That signature Eve cannot redo, however weak the group.' },
      { say: 'Change how long Eve needs, and whether the record is signed. Does Alice notice?' },
    ],
    controls: [{ id: 't', label: 'Eve needs', min: 1, max: 120, step: 1, value: 40, format: (x) => `${x} s` }, { id: 's', label: 'record signed', min: 0, max: 1, step: 1, value: 0, format: (x) => (x ? 'yes' : 'no') }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, t = end ? v.t : 30, signed = end ? v.s > 0 : at(4) > 0, out = 60, offers = ['X25519', '2048-bit group', '512-bit group'];
      T(g, 'Alice offers', 80, 30, { c: 'blue', bold: true, o: at(0) }); offers.forEach((s, i) => { box(g, s, 80, 62 + i * 30, 124, 24, { c: i === 2 ? 'red' : 'blue', o: at(0), size: 12 }); if (i < 2) g.line([[22, 62 + i * 30], [138, 62 + i * 30]], { c: 'red', w: 3, upto: end ? 1 : at(1), o: end ? 1 : at(1) }); });
      const o1 = end ? 1 : at(1); g.arrow([150, 122], [244, 122], { c: 'red', w: 2, upto: o1, o: o1 }); T(g, 'Eve', 196, 108, { c: 'red', o: o1 }); T(g, 'Bob sees', 316, 92, { c: 'yellow', bold: true, o: o1 }); box(g, offers[2], 316, 122, 124, 24, { c: 'red', o: o1, size: 12 });
      const o2 = end ? 1 : at(2); box(g, 'MAC of 3 offers', 80, 182, 124, 26, { c: 'blue', o: o2, size: 12 }); box(g, 'MAC of 1 offer', 316, 182, 124, 26, { c: 'yellow', o: o2, size: 12 });
      const o3 = end ? 1 : at(3), fast = t < out; g.line([[60, 226], [340, 226]], { c: 'soft', w: 2, o: o3 }); g.dot([60 + (Math.min(t, 120) / 120) * 280, 226], { c: 'red', r: 6, o: o3 }); g.line([[60 + (out / 120) * 280, 216], [60 + (out / 120) * 280, 236]], { c: 'yellow', w: 2.5, o: o3 }); T(g, `Eve: ${t} s`, 60 + (Math.min(t, 120) / 120) * 280, 246, { size: 12, c: 'red', o: o3 }); T(g, 'timeout 60 s', 60 + (out / 120) * 280, 206, { size: 12, c: 'yellow', o: o3 });
      const os = end ? (signed ? 1 : 0) : during(at(4), 0, 0.6); if (os > 0) box(g, 'server signs the whole record', 200, 152, 196, 24, { c: 'green', o: os, size: 12 });
      const caught = signed || !fast, oc = end ? 1 : Math.max(at(3), at(4)); if (oc > 0) { (caught ? check : cross)(g, 200, 182, oc); T(g, caught ? (signed ? 'signature fails: Alice stops' : 'too slow: handshake times out') : 'Eve fixes the MACs: weak key accepted', 200, 280, { c: caught ? 'green' : 'red', bold: true, o: oc }); }
    },
  },
  '23.4': {
    title: 'Extract, then expand',
    beats: [
      { say: 'A shared Diffie–Hellman value is not a random string. Here mod 23 with $g = 2$, whose powers form a group of 11: half the numbers never occur.' },
      { say: 'Used raw as a key, that is one bit of every key already known. In real groups the gaps are subtler, but they are there.' },
      { say: 'Extract hashes the value with a salt into one key PRK that looks uniform, gaps and all smoothed away.', move: 3 },
      { say: 'Expand then makes as many bytes as needed, block by block, each block an HMAC of the last, a label and a counter.' },
      { say: 'Different labels, such as “c2s” and “s2c”, give keys that look unrelated, though both came from one shared value.' },
      { say: 'Ask for more bytes and watch the blocks: with SHA-256 each block gives 32.' },
    ],
    controls: [{ id: 'l', label: 'bytes wanted', min: 1, max: 160, step: 1, value: 76 }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, X = (i) => 34 + i * 15;
      range(22, (i) => { const x = i + 1, inG = ORDER11.includes(x); g.rect(X(i) - 6, 40, 12, 22, { c: inG ? 'blue' : 'faint', fill: inG ? 0.5 : 0.05, w: 1, o: at(0) * (end ? 0.5 : 1) }); if (x % 3 === 1) T(g, String(x), X(i), 74, { size: 12, c: 'soft', o: at(0) * (end ? 0.5 : 1) }); }); L(g, 'possible shared values, 1 to 22', 28, 24, { c: 'blue', o: at(0) * (end ? 0.5 : 1) });
      T(g, 'half the values never occur', 200, 96, { c: 'red', o: at(1) * (end ? 0.5 : 1) });
      const o2 = end ? 1 : at(2); g.arrow([200, 106], [200, 126], { c: 'yellow', w: 2, upto: o2, o: o2 }); box(g, 'PRK = HMAC(salt, value)', 200, 142, 210, 28, { c: 'yellow', o: o2 });
      const l = end ? v.l : 64, nb = Math.ceil(l / 32), o3 = end ? 1 : at(3), W = Math.min(64, 340 / Math.max(1, nb)); range(nb, (i) => { const x = 200 + (i - (nb - 1) / 2) * W, o = end ? 1 : step(o3, i, nb); box(g, `T${i + 1}`, x, 206, W - 8, 26, { c: 'green', o, size: 12 }); g.line([[200, 156], [x, 192]], { c: 'green', w: 1.2, o: o * 0.6 }); });
      if (end) T(g, `${l} byte${l > 1 ? 's' : ''}: ${nb} block${nb > 1 ? 's' : ''}, ${nb * 32 - l} cut off`, 200, 244, { c: 'green' }); else { const o4 = at(4); T(g, 'label “c2s”: one key', 120, 250, { c: 'green', size: 12, o: o4 }); T(g, 'label “s2c”: another', 284, 250, { c: 'pink', size: 12, o: o4 }); }
      T(g, 'block i = HMAC(PRK, block i−1, label, i)', 200, 284, { size: 12, c: 'soft', o: o3 });
    },
  },
};
