// Chapter 27: when a copied phone stops reading (the Double Ratchet heals at the copied side's next fresh pair), X3DH's four
// Diffie–Hellmans against stolen keys, the receiving chain with skipped keys, safety numbers, deniability, and sealed sender's timing leak.
import { L, T, box, check, cross, during, live, mark, px, range, step } from './b-lib.js';

// Lesson 27: who sent each message; a run is a stretch from one sender, and each run starts with that sender's fresh pair.
const W = 'AAABBAAABBBA', RUN = (() => { const o = []; let k = -1; [...W].forEach((w, i) => { if (!i || w !== W[i - 1]) k++; o.push(k); }); return o; })();
// Copy S's phone after message t (1-based): the spy holds S's latest private ratchet key and every live chain key.
// Open: the rest of the current run, and the run whose fresh key meets S's copied one.
const opened = (t, S) => { const cur = RUN[t - 1]; let kS = -1; for (let i = 0; i < t; i++) if (W[i] === S) kS = RUN[i]; return range(W.length, (i) => i >= t && (RUN[i] === cur || RUN[i] === kS + 1)); };

// Lesson 27.1: X3DH pairs. Each DH needs one private half.
const KEYS = { ika: [80, 96, 'IK_A'], eka: [80, 196, 'EK_A'], ikb: [318, 70, 'IK_B'], spk: [318, 140, 'SPK_B'], opk: [318, 210, 'OPK_B'] };
const DHS = [['ika', 'spk'], ['eka', 'ikb'], ['eka', 'spk'], ['eka', 'opk']];
const STEAL = [['nothing', []], ['Alice’s identity key', ['ika']], ['Bob’s identity key', ['ikb']], ['both identity keys', ['ika', 'ikb']], ['Bob’s signed prekey', ['spk']], ['Bob’s identity key and signed prekey', ['ikb', 'spk']], ['all three of Bob’s keys', ['ikb', 'spk', 'opk']], ['Alice’s ephemeral key, kept by a bug', ['eka']]];

// Lesson 27.2: the toy chain of the source, f(k, c) = 3k + c mod 97 from CK_0 = 10.
const CK = [10, 32, 1, 5, 17], MK = [31, 0, 4, 16, 52];

// Lesson 27.5: who was uploading in each window when Bob got a sealed message.
const USERS = ['Asha', 'Ben', 'Chloe', 'Dan', 'Elena', 'Farid'], WIN = ['9:01', '9:07', '9:15', '9:22', '9:30'];
const ON = [[1, 0, 1, 1, 1, 0], [0, 1, 1, 0, 1, 1], [1, 0, 1, 1, 1, 0], [0, 0, 1, 1, 0, 1], [1, 1, 1, 0, 0, 0]];

export default {
  27: {
    title: 'When a copied phone stops reading',
    beats: [
      { say: 'Twelve messages between Alice and Bob. Each run of messages from one side starts with a fresh Diffie–Hellman key pair.' },
      { say: 'Inside a run, message keys come from a hash chain. The chain only moves forward.' },
      { say: 'A spy copies Alice’s phone once, after message 2: her current private ratchet key and every chain key.', move: 3 },
      { say: 'Message 3 is open. So is Bob’s reply: his fresh key is mixed with Alice’s private key, which the spy holds.' },
      { say: 'When Alice sends again she makes a new pair. The spy has neither private half of that exchange, so from message 6 the chat is shut.' },
      { say: 'Messages 1 and 2 were shut all along: their keys were wiped, and a hash cannot be run backwards.' },
      { say: 'Move the copy, or copy Bob’s phone instead. Healing waits for the copied side to send with a new pair.' },
    ],
    controls: [{ id: 't', label: 'copied after message', min: 1, max: 11, step: 1, value: 2 }, { id: 's', label: 'phone copied', min: 0, max: 1, step: 1, value: 0, format: (x) => ['Alice', 'Bob'][x] }],
    draw(g, at, v) {
      px(g); live(g, at(6)); const end = at(6) > 0, t = end ? v.t : 2, S = end ? 'AB'[v.s] : 'A', X = (i) => 34 + i * 30, Y = (w) => (w === 'A' ? 110 : 190), open = opened(t, S);
      L(g, 'Alice', 20, 82, { bold: true, o: at(0) }); L(g, 'Bob', 20, 244, { bold: true, o: at(0) });
      const o1 = end ? 1 : at(1); [...W].forEach((w, i) => { if (i && RUN[i] === RUN[i - 1]) g.arrow([X(i - 1) + 12, Y(w)], [X(i) - 12, Y(w)], { c: 'soft', w: 2, o: o1 }); });
      if (!end) T(g, 'one run, one hash chain', 104, 142, { size: 12, c: 'soft', o: o1 * (1 - at(2)) });
      const spy = end ? 1 : at(2), heal = end ? 1 : at(4), back = end ? 1 : at(5);
      [...W].forEach((w, i) => {
        const o = end ? 1 : step(at(0), i, W.length), red = open[i] ? (end ? 1 : during(at(3), 0, 0.6)) : 0, shut = i >= t && !open[i] ? heal : 0, old = i < t ? back : 0, x = X(i), y = Y(w), ly = y + (w === 'A' ? 24 : -24);
        box(g, '', x, y, 24, 24, { c: w === 'A' ? 'blue' : 'yellow', o: o * (1 - 0.6 * old) });
        [[red, 'red', 0.45, 'read'], [shut, 'green', 0.2, 'shut']].forEach(([k, c, fill, s]) => { if (k > 0) { g.rect(x - 12, y - 12, 24, 24, { c, fill, w: 1.8, o: o * k }); T(g, s, x, ly, { size: 12, c, o: o * k }); } });
        if (old > 0) g.line([[x - 12, y + 12], [x + 12, y - 12]], { c: 'soft', w: 2, upto: old, o });
        T(g, String(i + 1), x, y, { size: 12, o: o * (1 - 0.5 * old) });
        if (!i || RUN[i] !== RUN[i - 1]) g.dot([x - 9, y + (w === 'A' ? -18 : 18)], { r: 3.5, c: 'pink', o });
      });
      if (!end) { L(g, '● a fresh key pair', 230, 272, { size: 12, c: 'pink', o: at(0) * (1 - at(2)) }); L(g, 'struck out: keys wiped', 230, 272, { size: 12, c: 'soft', o: at(5) }); }
      const xc = (X(t - 1) + X(t)) / 2, yc = S === 'A' ? 110 : 190; g.arrow([xc, S === 'A' ? 44 : 256], [xc, yc + (S === 'A' ? -16 : 16)], { c: 'red', w: 2.5, upto: spy, o: spy }); T(g, `${S === 'A' ? 'Alice' : 'Bob'}’s phone copied`, Math.min(Math.max(xc, 90), 310), S === 'A' ? 32 : 268, { c: 'red', size: 12, o: spy });
      if (end) { const n = open.filter(Boolean).length; T(g, `${n} later message${n === 1 ? '' : 's'} read`, S === 'A' ? 200 : 200, S === 'A' ? 272 : 32, { c: 'red', bold: true }); }
    },
  },
  '27.1': {
    title: 'Four Diffie–Hellmans with someone asleep',
    beats: [
      { say: 'Bob is asleep. The server holds his bundle: his identity key, a prekey he signed, and one-time prekeys.' },
      { say: 'Alice has her identity key, and makes a fresh ephemeral key for this one chat.' },
      { say: 'She does four Diffie–Hellmans, each pairing one of her keys with one of his, and hashes them into the session key.', move: 3 },
      { say: 'A thief needs all four. Each is computed from one private half of its pair and the public half of the other.' },
      { say: 'Steal both identity keys later: DH1 and DH2 fall, but DH3 and DH4 use Alice’s ephemeral key, wiped at once.' },
      { say: 'Pick what is stolen. The session key falls only when every line turns red.' },
    ],
    controls: [{ id: 'k', label: 'stolen', min: 0, max: STEAL.length - 1, step: 1, value: 3, format: (x) => STEAL[x][0] }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, stolen = end ? STEAL[v.k][1] : at(4) > 0 ? ['ika', 'ikb'] : [];
      const o0 = at(0); g.rect(262, 46, 112, 190, { c: 'soft', w: 1.2, o: o0 * 0.8, dash: true }); T(g, 'server', 318, 250, { size: 12, c: 'soft', o: o0 }); T(g, 'Bob, asleep', 318, 30, { size: 12, c: 'soft', o: o0 });
      T(g, 'Alice', 80, 52, { size: 12, c: 'soft', o: at(1) });
      DHS.forEach(([a, b], i) => { const [x1, y1] = KEYS[a], [x2, y2] = KEYS[b], o = end ? 1 : step(at(2), i, 4), red = stolen.includes(a) || stolen.includes(b), c = at(3) > 0 || end ? (red && (end || at(4) > 0) ? 'red' : 'green') : 'soft';
        g.line([[x1 + 40, y1], [x2 - 40, y2]], { c, w: 2.2, o, upto: end ? 1 : during(step(at(2), i, 4), 0, 0.8) }); const f = [0.3, 0.72, 0.5, 0.3][i], lx = x1 + 40 + (x2 - x1 - 80) * f, ly = y1 + (y2 - y1) * f;
        g.circle([lx, ly], 10, { c, fill: 0.9, w: 1.5, o }); T(g, String(i + 1), lx, ly, { size: 12, o, bold: true }); });
      Object.entries(KEYS).forEach(([k, [x, y, s]]) => { const o = k[k.length - 1] === 'a' ? at(1) : o0, red = stolen.includes(k); box(g, '', x, y, 80, 28, { c: red ? 'red' : k === 'eka' ? 'pink' : 'blue', o, fill: red ? 0.4 : 0.14 }); g.tex(s.replace('_', '_{') + '}', [x, y], { size: 14, o }); });
      if (!end) T(g, 'each line: one private half + one public half', 200, 286, { size: 12, c: 'soft', o: at(3) * (1 - at(4)) });
      const falls = DHS.every(([a, b]) => stolen.includes(a) || stolen.includes(b)), o4 = end ? 1 : at(4); T(g, falls ? 'the session key falls' : 'the session key holds', 200, 274, { c: falls ? 'red' : 'green', bold: true, o: o4 });
    },
  },
  '27.2': {
    title: 'Keys for messages that come late',
    beats: [
      { say: 'Bob’s receiving chain, with the toy $f(k, c) = 3k + c \\bmod 97$: each chain key gives a message key, $f(k, 1)$, and the next chain key, $f(k, 2)$.' },
      { say: 'Message 0 arrives. Bob decrypts it with $MK_0$, then deletes $MK_0$ and $CK_0$.' },
      { say: 'Message 3 arrives before 1 and 2. Bob steps the chain to $CK_3$, keeping $MK_1$ and $MK_2$ for later.', move: 3 },
      { say: 'Message 1 turns up. Its stored key is used and deleted. $MK_2$ still waits.' },
      { say: 'A stored key is a key a thief could take. So Bob keeps at most two, and drops a header that asks him to skip more.' },
      { say: 'After message 0, choose which message arrives first.' },
    ],
    controls: [{ id: 'j', label: 'first to arrive after 0', min: 1, max: 4, step: 1, value: 3 }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, X = (i) => 40 + i * 80, j = end ? v.j : 3, refused = end && j - 1 > 2;
      // state per key: 'live', 'used' (deleted), 'kept'
      const st = (i) => { if (end) { if (i === 0) return 'used'; if (refused) return 'live'; if (i < j) return 'kept'; if (i === j) return 'used'; return 'live'; } if (i === 0 && at(1) > 0.5) return 'used'; if ((i === 1 || i === 2) && at(2) > 0.5) return i === 1 && at(3) > 0.5 ? 'used' : 'kept'; if (i === 3 && at(2) > 0.5) return 'used'; return 'live'; };
      const ckGone = (i) => (end ? !refused && i < j : (i === 0 && at(1) > 0.5) || (i > 0 && i < 3 && at(2) > 0.5));
      range(5, (i) => { const o = end ? 1 : step(at(0), i, 5), gone = ckGone(i); if (i < 4) g.arrow([X(i) + 36, 96], [X(i + 1) - 36, 96], { c: 'soft', w: 2, o }); g.arrow([X(i), 110], [X(i), 168], { c: 'soft', w: 2, o });
        box(g, '', X(i), 96, 72, 26, { c: gone ? 'faint' : 'blue', o }); g.tex(`CK_${i} = ${CK[i]}`, [X(i), 96], { size: 12, o: o * (gone ? 0.4 : 1) });
        const s = st(i), c = s === 'used' ? 'faint' : s === 'kept' ? 'yellow' : 'green'; box(g, '', X(i), 184, 72, 26, { c, o, fill: s === 'kept' ? 0.35 : 0.14 }); g.tex(`MK_${i} = ${MK[i]}`, [X(i), 184], { size: 12, o: o * (s === 'used' ? 0.4 : 1) });
        if (s === 'kept') T(g, 'stored', X(i), 212, { size: 12, c: 'yellow', o }); if (s === 'used') T(g, 'deleted', X(i), 212, { size: 12, c: 'soft', o }); });
      if (!end) { const o4 = at(4); T(g, 'at most 2 stored', 200, 254, { c: 'yellow', bold: true, o: o4 }); }
      if (end) T(g, refused ? `message ${j} asks to skip ${j - 1}: dropped` : j === 1 ? 'in order: nothing stored' : `${j - 1} stored for messages still on their way`, 200, 254, { c: refused ? 'red' : 'yellow', bold: true });
      const k = end ? -1 : at(3) > 0 ? 3 : at(2) > 0 ? 2 : at(1) > 0 ? 1 : 0, arr = end ? j : [-1, 0, 3, 1][k], u = end ? 1 : at(k);
      if (arr >= 0) { T(g, `message ${arr} arrives`, Math.max(70, Math.min(X(arr) + 36, 330)), 40, { c: 'pink', size: 12, o: u }); g.arrow([X(arr) + 30, 52], [X(arr) + 24, 168], { c: 'pink', w: 2, upto: u, o: u }); }
    },
  },
  '27.3': {
    title: 'The safety number catches a swapped key',
    beats: [
      { say: 'Alice and Bob each ask the server for the other’s identity key.' },
      { say: 'A dishonest server hands each of them Eve’s key instead. Eve relays every message, reading it on the way.' },
      { say: 'Each phone shows a safety number made from the two identity keys it is using.', move: 3 },
      { say: 'Alice’s number mixes her key with Eve’s; Bob’s mixes Eve’s with his. The two numbers differ.' },
      { say: 'Compared face to face, or by scanning a code, the mismatch shows. Read out inside the chat Eve relays, she can rewrite it.' },
      { say: 'Choose the server and how the numbers are compared.' },
    ],
    controls: [{ id: 'd', label: 'server', min: 0, max: 1, step: 1, value: 1, format: (x) => ['honest', 'swaps keys'][x] }, { id: 'c', label: 'compared', min: 0, max: 1, step: 1, value: 0, format: (x) => ['face to face', 'inside the chat'][x] }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, bad = end ? v.d === 1 : at(1) > 0, inChat = end ? v.c === 1 : false;
      // toy safety number of two keys: (xy + 7(x + y)) mod 9000 + 1000; Alice 37, Bob 58, Eve 91
      const sn = (x, y) => ((x * y + 7 * (x + y)) % 9000) + 1000, A = sn(37, bad ? 91 : 58), B = sn(58, bad ? 91 : 37);
      box(g, 'Alice', 60, 70, 80, 28, { c: 'blue', o: at(0) }); box(g, 'Bob', 340, 70, 80, 28, { c: 'green', o: at(0) }); box(g, 'server', 200, 70, 80, 28, { c: 'soft', o: at(0) });
      T(g, 'key 37', 60, 100, { size: 12, c: 'blue', o: at(0) }); T(g, 'key 58', 340, 100, { size: 12, c: 'green', o: at(0) });
      const o1 = end ? (bad ? 1 : 0) : at(1); box(g, 'Eve, key 91', 200, 140, 96, 28, { c: 'red', o: o1 });
      const kA = bad ? '91' : '58', kB = bad ? '91' : '37'; T(g, `Alice is given ${kA}`, 100, 190, { size: 12, c: bad ? 'red' : 'soft', o: Math.max(at(0), o1) }); T(g, `Bob is given ${kB}`, 300, 190, { size: 12, c: bad ? 'red' : 'soft', o: Math.max(at(0), o1) });
      const o2 = end ? 1 : at(2); box(g, String(A), 100, 226, 76, 28, { c: 'blue', o: o2, size: 14, bold: true }); box(g, String(B), 300, 226, 76, 28, { c: 'green', o: o2, size: 14, bold: true }); T(g, 'safety numbers', 200, 226, { size: 12, c: 'soft', o: o2 });
      const o3 = end ? 1 : at(3), same = A === B, seen = !inChat; T(g, same ? 'they match' : inChat ? 'Eve rewrites what is read out: “they match”' : 'they differ: the swap is caught', 200, 272, { c: same ? 'green' : seen ? 'green' : 'red', bold: true, o: o3 });
      if (o3 > 0 && !same) mark(g, seen, 200, 252, o3);
      if (!end && at(4) > 0) T(g, 'read out inside the chat, Eve can rewrite it', 200, 112, { size: 12, c: 'red', o: at(4) });
    },
  },
  '27.4': {
    title: 'Convincing to Bob, deniable to a judge',
    beats: [
      { say: 'Alice’s message carries a tag made with a key she shares with Bob.' },
      { say: 'Bob checks the tag. Only he and Alice hold the key, and he did not make it, so Alice did.' },
      { say: 'Bob shows it to a judge. But Bob holds the same key: he could have made the tag himself.', move: 3 },
      { say: 'Had Alice signed with her private key, only she could have made it, and the judge would be convinced too.' },
      { say: 'Signal authenticates with shared Diffie–Hellman secrets: convincing to Bob now, deniable to anyone later.' },
      { say: 'Choose the tag and who looks at it.' },
    ],
    controls: [{ id: 'm', label: 'tag', min: 0, max: 1, step: 1, value: 0, format: (x) => ['MAC, shared key', 'signature'][x] }, { id: 'w', label: 'checked by', min: 0, max: 1, step: 1, value: 1, format: (x) => ['Bob', 'a judge'][x] }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, s = end ? v.m : at(3) * (1 - at(4)), judge = end ? v.w === 1 : at(2) > 0, o0 = at(0), o1 = end ? 1 : at(1);
      box(g, 'Alice', 60, 60, 80, 28, { c: 'blue', o: o0 }); box(g, 'Bob', 200, 60, 80, 28, { c: 'green', o: o0 }); box(g, 'judge', 340, 60, 80, 28, { c: 'soft', o: end ? 1 : at(2) });
      g.arrow([102, 60], [158, 60], { c: 'blue', w: 2, o: o0 }); g.arrow([242, 60], [298, 60], { c: 'soft', w: 2, o: end ? (judge ? 1 : 0) : at(2) });
      box(g, 'tag under the key Alice and Bob share', 200, 120, 270, 28, { c: 'yellow', o: o0 * (1 - s), size: 12 }); box(g, 'signed with Alice’s private key', 200, 120, 270, 28, { c: 'pink', o: s, size: 12 });
      T(g, 'who could have made this tag?', 200, 166, { size: 12, c: 'soft', o: o1 }); box(g, 'Alice', 200 - 50 * (1 - s), 198, 80, 26, { c: 'blue', o: o1, size: 12 }); box(g, 'Bob', 250, 198, 80, 26, { c: 'green', o: o1 * (1 - s), size: 12 });
      const o2 = end ? 1 : Math.max(at(1), at(2)), say = (sig) => { const sure = sig || !judge; return [sure ? (judge ? 'the judge is convinced' : 'Bob is sure it was Alice') : 'the judge is not: Bob could have made it', sure ? (judge && sig ? 'red' : 'green') : 'yellow']; };
      [[0, 1 - s], [1, s]].forEach(([sig, k]) => { if (k > 0) { const [t, c] = say(sig); T(g, t, 200, 252, { c, bold: true, o: o2 * k }); } });
      if (!end && at(4) > 0) T(g, 'MAC: authentic to Bob, deniable to all', 200, 282, { size: 12, c: 'green', o: at(4) });
    },
  },
  '27.5': {
    title: 'Sealed sender, found by timing',
    beats: [
      { say: 'With sealed sender the envelope names only the recipient. The sender’s name is inside, encrypted to Bob.' },
      { say: 'But the server, or anyone watching the network, still sees who is uploading at each moment.' },
      { say: 'Bob gets a sealed message at 9:01. Four users were uploading then: the sender is one of them.', move: 3 },
      { say: 'He gets more at 9:07 and 9:15. The sender must be in every one of these sets.' },
      { say: 'By 9:22 only one name is left in all of them. Timing alone has named the sender.' },
      { say: 'Choose how many of Bob’s messages the watcher sees.' },
    ],
    controls: [{ id: 'n', label: 'messages seen', min: 1, max: 5, step: 1, value: 3 }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, n = end ? v.n : at(4) > 0 ? 4 : at(3) > 0 ? 3 : at(2) > 0 ? 1 : 0, X = (w) => 140 + w * 52, Y = (u) => 92 + u * 28;
      const o0 = at(0); box(g, 'to: Bob   from: ▒▒▒▒▒', 200, 30, 210, 26, { c: 'yellow', o: o0 * (1 - at(1)), size: 12 });
      const o1 = end ? 1 : at(1); USERS.forEach((u, i) => L(g, u, 24, Y(i), { size: 13, o: o1 })); WIN.forEach((w, j) => T(g, w, X(j), 64, { size: 12, c: j < n ? 'pink' : 'soft', o: o1 }));
      const cand = USERS.map((_, i) => range(n, (j) => ON[j][i]).every(Boolean));
      const show = (j) => (end ? 1 : j === 0 ? at(2) : j < 3 ? step(at(3), j - 1, 2) : j === 3 ? at(4) : 0);
      WIN.forEach((_, j) => USERS.forEach((u, i) => { if (!ON[j][i]) return; const k = j < n ? show(j) : 0; g.dot([X(j), Y(i)], { r: 5, c: 'soft', o: o1 * 0.35 * (1 - k) }); if (k > 0) g.dot([X(j), Y(i)], { r: 5, c: 'pink', o: o1 * k }); }));
      if (n > 0) USERS.forEach((u, i) => { if (cand[i]) g.rect(16, Y(i) - 11, 72, 22, { c: 'green', w: 1.6, o: o1 }); });
      const left = USERS.filter((_, i) => cand[i]); if (n > 0) T(g, left.length === 1 ? `only ${left[0]} fits every message` : `${left.length} candidates: ${left.join(', ')}`, 200, 274, { c: left.length === 1 ? 'red' : 'yellow', bold: true, o: end ? 1 : Math.max(at(2), 0) });
    },
  },
};
