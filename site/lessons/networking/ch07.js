// Chapter 7: how a switch learns where everyone is, and what a small frame costs.
import { during } from '../stage.js';
import { lesson, slide, dp, fly, box } from './lib.js';

// ---- 7.1 Four hosts round one switch. The table fills from source addresses only.
const HOSTS = [['A', [70, 60]], ['B', [330, 60]], ['C', [70, 200]], ['D', [330, 200]]], SW = [200, 130], PORT = (i) => [SW[0] + (i % 2 ? 48 : -48),SW[1] + (i < 2 ? -14 : 14)];
const send = (g, from, to, t, known, c = 'yellow') => { if (t <= 0 || t >= 1) return; const a = during(t, 0, 0.45), b = during(t, 0.55, 1); fly(g, [HOSTS[from][1], PORT(from)], a, '', { c }); HOSTS.forEach((_, i) => { if (i !== from && (known ? i === to : true)) fly(g, [PORT(i), HOSTS[i][1]], b * 0.72, '', { c, o: i === to ? 1 : 0.55 }); }); };
lesson('7.1', 'A switch learns from who is speaking', [
  'A new switch knows nothing. Its table of who is on which port is empty.',
  'A sends a frame to B. The switch reads the sender’s address first: A must be on port 1. It writes that down.',
  'It has no idea where B is, so it sends the frame out of every other port. C and D get a frame they did not need.',
  'B replies. Now the switch learns B on port 2. And it already knows where A is, so the reply goes out of port 1 only.',
  'It learns only from senders. D has said nothing, so D is still unknown, and a frame for D would be sent everywhere.',
  'Choose a sender and a destination, with A, B and C known. Which choices make the switch flood, and which teach it something?',
], [slide('f', 'from', 1, 4, 3, 1, (x) => 'ABCD'[x - 1]), slide('t', 'to', 1, 4, 4, 1, (x) => 'ABCD'[x - 1])], (g, at, v) => {
  const end = at(5), known = end ? [1, 1, 1, v.f === 4 ? 1 : 0] : [at(1) > 0.4, at(3) > 0.4, 0, 0], show = at(0);
  const from = v.f - 1, to = v.t - 1, same = from === to, hit = to !== 3;
  HOSTS.forEach(([, p], i) => { g.line([p, PORT(i)], { c: 'soft', w: 1.5, o: show }); if (!end || same) return; if (i === from) g.line([p, PORT(i)], { c: 'yellow', w: 4 }); else if (!hit || i === to) g.line([PORT(i), p], { c: hit ? 'green' : 'yellow', w: 4, o: i === to ? 1 : 0.6 }); });
  HOSTS.forEach(([name, p]) => g.node(name, p, { c: 'blue', o: show }));
  box(g, SW, 96, 44, 'switch', { c: 'soft', o: show, size: 13 }); HOSTS.forEach((_, i) => g.text(String(i + 1), [SW[0] + (i % 2 ? 39 : -39), SW[1] + (i < 2 ? -12 : 12)], { size: 11, c: 'yellow', o: show })); g.text('port numbers in yellow', [200, 92], { size: 11, c: 'soft', o: show * (1 - at(1)) });
  g.text('address', [176, 242], { size: 11, c: 'soft', o: show }); g.text('port', [224, 242], { size: 11, c: 'soft', o: show });
  HOSTS.forEach(([name], i) => { const o = known[i] ? 1 : 0; g.text(name, [176, 254 + i * 13], { size: 12, bold: true, c: 'green', o: o * show }); g.text(String(i + 1), [224, 254 + i * 13], { size: 12, c: 'green', o: o * show }); });
  if (!known.some(Boolean)) g.text('(empty)', [200, 258], { size: 12, c: 'soft', o: show });
  if (!end) { if (at(2) === 0) send(g, 0, 1, at(1) * 0.34); else if (at(3) === 0) send(g, 0, 1, 0.34 + at(2) * 0.61, false); else if (at(4) === 0) send(g, 1, 0, at(3) * 0.95, true, 'green'); if (at(4) > 0) { g.circle(HOSTS[3][1], 19, { c: 'red', w: 2.5, o: at(4) }); g.text('never spoke', [330, 228], { size: 12, c: 'red', o: at(4) }); } return; }
  g.text(same ? 'choose two different hosts' : hit ? `known: out of port ${to + 1} only` : 'D is unknown: sent out of every other port', [200, 16], { size: 13, bold: true, c: same ? 'soft' : hit ? 'green' : 'yellow', o: end });
  g.text(from === 3 && !same ? 'and the switch learns D' : '', [330, 228], { size: 12, c: 'green' });
});

// ---- 7.2 One frame on the wire, to scale, and the share of it that is payload.
lesson('7.2', 'What a small frame costs', [
  'Every Ethernet frame carries the same fixed baggage. First a 14-byte header: two addresses and a type.',
  'After the payload comes a 4-byte check. Before the frame come 8 bytes of preamble, and after it the wire must rest for 12.',
  'That is 38 byte-times of overhead whatever the payload. Round a full 1,500-byte payload it hardly shows: 97.5% of the wire is payload.',
  ['Shrink the payload and the baggage stays. Below 46 bytes the payload is padded, so the frame never gets shorter than this.', 3],
  'Plot the payload’s share against its size. Nearly all the gain comes in the first few hundred bytes.',
  'Slide the payload. How big must it be for 90%? What do 9,000-byte jumbo frames add over 1,500?',
], [slide('p', 'payload bytes', 1, 9000, 400, 1)], (g, at, v) => {
  const end = at(5), p = end ? v.p : at(3) > 0 ? Math.round(1500 - 1470 * at(3)) : 1500, body = Math.max(p, 46), total = body + 38, W = 340, x0 = 30, sc = W / total;
  const parts = [['preamble 8', 8, 'soft', at(1)], ['header 14', 14, 'blue', at(0)], ['payload', p, 'green', at(0)], ['pad', body - p, 'faint', at(0)], ['check 4', 4, 'blue', at(1)], ['gap 12', 12, 'soft', at(1)]];
  let x = x0; parts.forEach(([name, size, c, o]) => { const w = size * sc; if (size > 0) { g.rect(x, 40, w, 34, { c, fill: name === 'payload' ? 0.6 : 0.3, w: 1.5, o }); if (w > 52) g.text(name === 'payload' ? `payload ${p}` : name, [x + w / 2, 57], { size: 12, o }); } x += w; });
  g.text('one frame on the wire, to scale', [200, 24], { size: 11, c: 'soft', o: at(0) });
  const share = (100 * p) / total, o2 = Math.max(at(2), end);
  g.text(`${total} byte-times, ${dp(share, 1)}% payload`, [200, 96], { size: 14, bold: true, c: share > 90 ? 'green' : share > 60 ? 'yellow' : 'red', o: o2 });
  if (p < 46) g.text(`padded with ${46 - p} empty bytes`, [200, 114], { size: 12, c: 'soft', o: Math.max(at(3), end) });
  const curve = Math.max(at(4), end), X = (q) => 50 + Math.sqrt(Math.min(q, 9000) / 9000) * 310, Yc = (s) => 262 - s * 1.2;
  g.line([[50, 262], [362, 262]], { c: 'soft', w: 1.5, o: curve }); g.line([[50, 262], [50, 140]], { c: 'soft', w: 1.5, o: curve });
  g.line(Array.from({ length: 181 }, (_, i) => { const q = 1 + i * 50; return [X(q), Yc((100 * q) / (Math.max(q, 46) + 38))]; }), { c: 'green', w: 2.5, upto: curve });
  g.dot([X(p), Yc(share)], { c: 'yellow', r: 5, o: curve });
  [[0, '0'], [100, '100'], [500, '500'], [1500, '1,500'], [4000, '4,000'], [9000, '9,000']].forEach(([q, s]) => g.text(s, [X(q), 276], { size: 11, c: 'soft', o: curve })); g.text('100%', [30, 142], { size: 11, c: 'soft', o: curve }); g.text('payload bytes', [206, 290], { size: 11, c: 'soft', o: curve });
  g.line([[X(1500), 262], [X(1500), Yc(97.5)]], { c: 'soft', w: 1, dash: true, o: end });
});
