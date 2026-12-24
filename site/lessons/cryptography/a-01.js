// Chapter 1: the game that defines secrecy, what each part of a packet is for, keys for a crowd.
import { L, R, T, arrow, box, clamp, clock, cross, dp, during, film, hex, key, link, mix, range, slide, tickMark } from './a-lib.js';

/** A stand-in for encryption: four hex digits that depend on the message and the random number. */
const enc = (m, n) => hex((([...m].reduce((t, c) => t * 131 + c.charCodeAt(0), 7) * 40503 + n * 48271 * 977) >>> 3) & 0xffff, 4);
const slip = (g, s, x, y, c, o = 1, w = 62) => box(g, s, x - w / 2, y - 12, w, 24, { c, fill: 0.2, o, mono: /^[0-9A-F]{4}$/.test(s), size: 13 });

const game = film('A game that says what secret means', [
  'The attacker writes two messages of equal length, SURE and NOPE. The other side holds a key.',
  ['A hidden coin picks one of the two, and only its encryption comes back. The attacker must say which it was.', 4],
  'A blind guess is right half the time. So the score that counts is how far above one half the attacker gets.',
  ['Before the game, let the attacker ask for the encryption of NOPE. If encryption never varies, it can simply compare.', 4],
  'Same output, same message: it wins every time. However strong the cipher inside, repeating itself was enough to lose.',
  ['Put a fresh random number into every encryption and NOPE looks different each time. The comparison finds nothing.', 4],
  'It fails only if a random number repeats. Set how many values there are, and how many samples of NOPE the attacker collects first.',
], [slide('b', 'nonce bits', 1, 16, 4), slide('q', 'samples', 1, 64, 4)], (g, at, v) => {
  const end = at(6), old = 1 - at(5), A = [70, 60], C = [330, 60];
  box(g, '', 14, 26, 112, 150, { c: 'red', fill: 0.06, o: at(0) }); T(g, 'attacker', 70, 40, { c: 'red', o: at(0), bold: true });
  box(g, '', 274, 26, 112, 150, { c: 'blue', fill: 0.06, o: at(0) }); T(g, 'key holder', 330, 40, { c: 'blue', o: at(0), bold: true }); key(g, 330, 62, { o: at(0) });
  slip(g, 'SURE', mix(70, 70, 0), 70, 'ink', at(0)); slip(g, 'NOPE', 70, 100, 'ink', at(0));
  const go = during(at(1), 0, 0.35), coin = during(at(1), 0.3, 0.55), back = during(at(1), 0.55, 1);
  if (go > 0 && go < 1) { slip(g, 'SURE', mix(70, 330, go), 70, 'ink', 0.7); slip(g, 'NOPE', mix(70, 330, go), 100, 'ink', 0.7); }
  g.circle([330, 96], 13, { c: 'yellow', w: 2, o: coin, fill: 0.15 }); T(g, '?', 330, 96, { c: 'yellow', o: coin, bold: true });
  // The challenge, on its way back. It is the encryption of NOPE.
  const c = at(5) > 0 ? enc('NOPE', 11) : enc('NOPE', 0); slip(g, c, mix(330, 200, back), 134, 'yellow', during(at(1), 0.5, 0.65)); T(g, 'challenge', 200, 156, { c: 'yellow', size: 12, o: back });
  // What was asked for beforehand.
  const ask = during(at(3), 0, 0.5), got = during(at(3), 0.5, 1); arrow(g, [128, 92], [270, 92], { c: 'soft', upto: ask, o: 0.8 * ask * (1 - end) }); T(g, 'encrypt NOPE', 200, 80, { c: 'soft', size: 12, o: ask * (1 - end) });
  slip(g, at(5) > 0.5 ? enc('NOPE', 5) : enc('NOPE', 0), mix(330, 70, got), 134, 'green', got * (1 - end)); T(g, 'its sample', 70, 156, { c: 'green', size: 12, o: got * (1 - end) });
  const same = at(4) * old, diff = during(at(5), 0.5, 1) * (1 - end); T(g, '=', 147, 134, { size: 22, bold: true, c: 'green', o: same }); T(g, '≠', 147, 134, { size: 22, bold: true, c: 'red', o: diff });
  if (end > 0) { T(g, `${v.q} sample${v.q > 1 ? 's' : ''}`, 70, 134, { c: 'green', o: end }); T(g, 'of NOPE', 70, 152, { c: 'green', o: end }); }
  // The score.
  const N = 2 ** v.b, hit = 1 - (1 - 1 / N) ** v.q, free = 1 - (1 - 1 / 65536) ** 1, win = end > 0 ? mix(0.5, 0.5 + hit / 2, end) : mix(mix(0.5, 1, at(4)), 0.5 + free / 2, at(5)), X = (p) => 40 + 320 * p, o = at(2);
  g.rect(X(0), 214, 320, 16, { c: 'soft', fill: 0.1, w: 1.5, o }); g.rect(X(0), 214, 160 * o, 16, { c: 'soft', fill: 0.5, w: 0, o }); if (win > 0.501) g.rect(X(0.5), 214, 320 * (win - 0.5), 16, { c: 'red', fill: 0.75, w: 0, o });
  g.line([[X(0.5), 208], [X(0.5), 236]], { c: 'ink', w: 2, o }); T(g, 'luck: 1/2', X(0.5), 246, { size: 12, c: 'soft', o }); L(g, 'chance of winning', X(0), 200, { o }); R(g, dp(win, win > 0.5 && win < 0.505 ? 4 : 3).replace(/\.?0+$/, ''), X(1), 200, { bold: true, size: 16, o });
  T(g, `advantage, 2 × (chance − 1/2):  ${end > 0 ? dp(hit, hit < 0.01 ? 5 : 3) : dp(2 * win - 1, 3).replace('0.000', 'about 0').replace('1.000', '1')}`, 200, 274, { c: win > 0.6 ? 'red' : 'soft', o });
});

const PARTS = [[-50, 'reads the body'], [0, 'changes the body'], [0, 'sends it again'], [0, 'Alice denies sending it']];
const parts = film('What each part of a packet stops', [
  'Alice sends a payment order across a network that belongs to the attacker. Four things can go wrong with it.',
  'Encrypt the body. Now it can’t be read. But bits of it can still be flipped on the way, and nobody would notice.',
  'Add a tag, computed from the ciphertext with a second shared key. Change one bit and the tag no longer fits.',
  'The tag says nothing about when. Record the packet, send it again tomorrow, and it passes: every bit is right.',
  'So number the packets, and let the tag cover the number. A repeat now carries a number already used.',
  'One hole is left. Bob holds the same key, so he could have made that tag himself. It can’t convince a judge.',
  'A signature is made with a key only Alice has, and that closes it. Take parts away and see which attack gets through.',
], [slide('e', 'cipher', 0, 1, 1, 1, (x) => (x ? 'on' : 'off')), slide('t', 'check', 0, 2, 2, 1, (x) => ['none', 'tag', 'signed'][x]), slide('n', 'number', 0, 1, 1, 1, (x) => (x ? 'on' : 'off'))], (g, at, v) => {
  const end = at(6) >= 1, e = end ? v.e : at(1), t = end ? Math.min(1, v.t) : at(2), n = end ? v.n : at(4), sig = end ? (v.t === 2 ? 1 : 0) : at(6);
  // The packet: number, body, check.
  T(g, 'number', 58, 34, { size: 12, c: 'soft', o: n }); box(g, '107', 24, 46, 68, 38, { c: 'blue', o: n });
  T(g, 'body', 184, 34, { size: 12, c: 'soft', o: at(0) }); box(g, '', 98, 46, 172, 38, { c: e > 0.5 ? 'yellow' : 'ink', o: at(0) }); T(g, 'PAY BOB £200', 184, 65, { o: at(0) * (1 - e), size: 15 }); T(g, '8F 1C E0 47 B2 9D', 184, 65, { o: e, size: 14, mono: true, c: 'yellow' });
  const old = clamp(1 - 2 * sig), fresh = clamp(2 * sig - 1); T(g, 'tag', 326, 34, { size: 12, c: 'soft', o: t * old }); T(g, 'signature', 326, 34, { size: 12, c: 'soft', o: t * fresh }); box(g, '', 276, 46, 100, 38, { c: 'green', o: t, fill: 0.14 + 0.2 * sig * (1 - sig) }); T(g, 'shared key', 326, 65, { o: t * old }); T(g, 'only Alice', 326, 65, { o: t * fresh });
  const cover = t * at(2); g.line([[n > 0.5 ? 26 : 100, 94], [268, 94]], { c: 'green', w: 3, o: cover }); L(g, end && v.n && !v.t ? '' : 'covered by the check', n > 0.5 ? 26 : 100, 108, { size: 12, c: 'green', o: cover });
  // The four attacks.
  const stop = end ? [v.e, v.t > 0, v.t > 0 && v.n, v.t === 2].map(Number) : [at(1), at(2), at(4), at(6)], look = [at(0), at(1), at(3), at(5)];
  PARTS.forEach(([, s], i) => { const y = 146 + i * 36, o = during(at(0), 0.2 + i * 0.15, 0.5 + i * 0.15), s1 = stop[i]; g.rect(24, y - 14, 352, 28, { c: s1 > 0.5 ? 'green' : 'red', fill: 0.08 + 0.12 * (look[i] > 0 && s1 < 0.5 && !end ? look[i] : 0), w: 1.5, o }); L(g, i === 3 ? s : `Attacker ${s}`, 40, y, { o, size: 14 });
    R(g, s1 > 0.5 ? 'stopped' : 'gets through', 336, y, { c: s1 > 0.5 ? 'green' : 'red', o }); if (s1 > 0.5) tickMark(g, 358, y, { o }); else cross(g, 358, y, { o, s: 5 }); });
});

const crowd = film('Keys for a crowd', [
  'Two people who share a secret key need one key. Three people who want to talk in pairs need three.',
  ['Each newcomer needs a separate key with everyone already there. Watch the lines, not the people.', 4],
  'Ten people, 45 keys, and each one had to be carried secretly before anyone could talk. It grows with the square.',
  'Now give each person a pair instead: a lock to publish and a key to keep. Ten locks, on open display, serve everybody.',
  'To write to someone, use their published lock. No secret had to travel first, which is the whole point.',
  'But that kind of lock is slow. So use it once, to send a small fresh key, and let a fast cipher carry the rest.',
  'Change the size of the crowd and compare what must be shared in secret with what is merely published.',
], [slide('n', 'people', 2, 16, 12)], (g, at, v) => {
  const end = at(6) >= 1, grow = end ? v.n : at(1) > 0 ? 3 + 7 * at(1) : 2 + at(0), n = Math.ceil(grow - 1e-9), C = [120, 150], r = 88, P = (i) => clock(...C, r, i, n), pub = at(3), few = end ? 0.35 : 1 - 0.9 * pub;
  range(n).forEach((i) => range(i).forEach((j) => link(g, P(i), P(j), { c: 'yellow', w: 1.4, o: 0.75 * few * (i === n - 1 ? grow - n + 1 : 1) })));
  const send = at(4) * (1 - during(at(6), 0, 0.3)), a = P(0), b = P(Math.min(n - 1, 3)); if (send > 0) { arrow(g, mix(a, b, 0.14), mix(a, b, 0.84), { c: 'green', w: 3, upto: send, o: send }); }
  range(n).forEach((i) => { const o = i === n - 1 ? grow - n + 1 : 1; g.node('ABCDEFGHIJKLMNOP'[i], P(i), { r: 12, c: i === 3 && send > 0.5 ? 'green' : 'blue', o }); if (pub > 0) { const q = clock(...C, r + 20, i, n); g.rect(q[0] - 5, q[1] - 3, 10, 8, { c: 'green', fill: 0.8, w: 0, o: pub * o }); g.circle([q[0], q[1] - 3], 3.5, { c: 'green', w: 1.8, from: 180, to: 360, o: pub * o }); } });
  const big = Math.round((n * (n - 1)) / 2); L(g, `${n} people`, 246, 56, { size: 18, bold: true, o: at(0) }); L(g, 'one shared key per pair', 246, 92, { size: 12, c: 'soft', o: at(0) }); L(g, `${big} secret key${big > 1 ? 's' : ''}`, 246, 112, { size: 16, bold: true, c: 'yellow', o: at(0) }); g.tex('\\tfrac{n(n-1)}{2}', [246, 142], { size: 16, align: 'left', c: 'yellow', o: at(2) });
  L(g, 'one published lock each', 246, 180, { size: 12, c: 'soft', o: pub }); L(g, `${n} locks, 0 shared`, 246, 200, { size: 15, bold: true, c: 'green', o: pub });
  const h = at(5) * (1 - during(at(6), 0, 0.3)); box(g, 'slow lock: 32 bytes', 246, 224, 138, 22, { c: 'green', size: 12, o: h }); box(g, 'fast cipher: the rest', 246, 250, 138, 22, { c: 'yellow', size: 12, o: h }); if (end) L(g, `each person guards ${n - 1}\nkeys, or just 1`, 246, 246, { size: 12, c: 'soft' });
});

export default { '1.1': game, '1.2': parts, '1.3': crowd };
