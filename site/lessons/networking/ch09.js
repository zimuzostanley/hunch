// Chapter 9: a forged answer moves a conversation.
import { during, mix } from '../stage.js';
import { lesson, slide, fly, box, words } from './lib.js';

const A = [70, 70], G = [330, 70], M = [200, 200], SW = [200, 100];
lesson('9.1', 'How a forged answer moves a conversation', [
  'A sends its internet traffic to the gateway G. Its table says which hardware address G has, and frames go straight there.',
  'M is another machine on the same switch. It sends A an answer nobody asked for: “G is at my hardware address.”',
  'A cannot check. It overwrites its entry. Its packets still say “to the internet”, but the frames round them now go to M.',
  'M reads each one and passes it on to the real G, so nothing seems wrong. Replies still come straight back, though.',
  'So M tells G a second lie: “A is at my hardware address.” Now both directions pass through M.',
  'Choose how many lies M tells. Then fix G’s address in A’s table by hand, and see which direction that saves.',
], [slide('l', 'lies told', 0, 2, 2, 1), slide('s', 'A’s entry for G', 0, 1, 0, 1, (x) => (x ? 'fixed' : 'learnt'))], (g, at, v) => {
  const end = at(5), lies = end ? v.l : at(4) > 0.3 ? 2 : at(2) > 0 ? 1 : 0, pinned = end && v.s === 1, outBad = lies >= 1 && !pinned, backBad = lies >= 2, show = at(0);
  g.line([A, SW], { c: 'soft', w: 2, o: show }); g.line([G, SW], { c: 'soft', w: 2, o: show }); g.line([M, SW], { c: 'soft', w: 2, o: at(1) });
  // The paths that frames take. The two directions run side by side, under the names.
  const out = outBad ? [A, SW, M, SW, G] : [A, SW, G], back = backBad ? [G, SW, M, SW, A] : [G, SW, A], lift = (pts, d) => pts.map(([x, y]) => [x + (y > 150 ? d : 0), y + (y > 150 ? 0 : d)]);
  if (end) { g.line(lift(out, -5), { c: 'blue', w: 3, o: 0.9 * end }); g.line(lift(back, 5), { c: 'green', w: 3, o: 0.9 * end }); }
  box(g, SW, 70, 26, '', { c: 'soft', o: show }); g.text('switch', [200, 72], { size: 12, o: show }); g.node('A', A, { c: 'blue', o: show, r: 16 }); g.node('G', G, { c: 'green', o: show, r: 16 }); g.node('M', M, { c: 'red', o: at(1), r: 16 });
  g.text('to the internet', [372, 36], { size: 11, c: 'soft', o: show, align: 'right' });
  // The tables.
  words(g, 'A’s table', 14, 132, { size: 11, c: 'soft', o: show }); words(g, `G is at ${outBad ? 'M' : 'G'}${pinned ? ' (fixed)' : ''}`, 14, 148, { size: 13, bold: true, c: outBad ? 'red' : 'green', o: show });
  words(g, 'G’s table', 296, 132, { size: 11, c: 'soft', o: show }); words(g, `A is at ${backBad ? 'M' : 'A'}`, 296, 148, { size: 13, bold: true, c: backBad ? 'red' : 'green', o: show });
  if (!end) {
    if (at(1) === 0) fly(g, out, at(0) * 0.9, 'out', { c: 'blue' });
    else if (at(2) === 0) fly(g, [M, SW, A], at(1) * 0.9, 'G = M', { c: 'red', w: 44 });
    else if (at(3) === 0) fly(g, [A, SW, M], at(2) * 0.9, 'out', { c: 'blue' });
    else if (at(4) === 0) { fly(g, [M, SW, G], during(at(3), 0, 0.5), 'out', { c: 'blue' }); fly(g, [G, SW, A], during(at(3), 0.5, 1) * 0.9, 'back', { c: 'green', w: 36 }); }
    else { fly(g, [M, SW, G], during(at(4), 0, 0.3), 'A = M', { c: 'red', w: 44 }); fly(g, back, during(at(4), 0.35, 1) * 0.9, 'back', { c: 'green', w: 36 }); }
    return;
  }
  words(g, 'blue: A to the internet', 14, 244, { size: 12, c: 'blue', o: end }); words(g, 'green: replies to A', 14, 262, { size: 12, c: 'green', o: end });
  g.text(outBad && backBad ? 'M reads both directions' : outBad ? 'M reads what A sends' : backBad ? 'M reads the replies' : 'M reads nothing', [200, 288], { size: 14, bold: true, c: outBad || backBad ? 'red' : 'green', o: end });
});

// ---- 9.2 Four hosts on one link, each named by the end of its address. B and D share an ending.
const HOSTS = [['B', '4b57:3a1c'], ['C', '4b12:9f04'], ['D', 'a057:3a1c'], ['E', '7700:0e21']], HX = (i) => 60 + i * 93, ending = (s) => s.slice(2);
const tail = (e) => { const [a, b] = e.split(':').map((x) => parseInt(x, 16).toString(16)); return `ff02::1:ff${a.padStart(2, '0')}:${b}`; }, wireMac = (e) => `33:33:ff:${e.slice(0, 2)}:${e.slice(3, 5)}:${e.slice(5)}`;
lesson('9.2', 'A question that only a few hosts hear', [
  'A host wants the hardware address of B, at 2001:db8::4b57:3a1c. ARP would have shouted to every host on the link.',
  'IPv6 is quieter. It takes the last 24 bits of the address it is looking for: the last six hex digits, 57:3a1c.',
  'Those digits go on the end of a fixed start, ff02::1:ff. That names a group: ff02::1:ff57:3a1c, called the solicited-node group.',
  'Every host joins the group made from its own address. B is in this one. So is D, because its last six digits happen to be the same.',
  'On the wire a group needs a hardware address too. It is 33:33, then the last four bytes of the group: 33:33:ff:57:3a:1c.',
  'The question goes to that address. The cards in C and E drop it unread. B and D look at it, and only B answers.',
  'Look for a different host. See how the group is written, where leading zeros are dropped, and who hears the question.',
], [slide('w', 'looking for', 0, 3, 3, 1, (i) => HOSTS[i][0])], (g, at, v) => {
  const end = at(6), w = end ? v.w : 0, full = HOSTS[w][1], e = ending(full), mac = Math.max(at(4), end), grp = Math.max(at(2), end), T = (s, x, y, o) => g.text(s, [x, y], { size: 15, mono: true, align: 'left', ...o });
  // Three lines, one above the other, each keeping the last six digits in yellow.
  g.text('the address', [14, 26], { size: 12, c: 'soft', align: 'left', o: at(0) }); T('2001:db8::', 122, 26, { o: at(0) }); T(full.slice(0, 2), 212, 26, { o: at(0) }); T(e, 230, 26, { c: at(1) > 0.4 || end ? 'yellow' : 'ink', bold: at(1) > 0.4 || !!end, o: at(0) });
  g.line([[230, 40], [293, 40]], { c: 'yellow', w: 2, upto: at(1) }); g.text('24 bits', [330, 40], { size: 12, c: 'yellow', o: at(1) * (1 - end) });
  g.text('its group', [14, 66], { size: 12, c: 'soft', align: 'left', o: grp }); const short = tail(e), cut = 'ff02::1:ff'.length; T(short.slice(0, cut), 122, 66, { c: 'blue', o: grp }); T(short.slice(cut), 212, 66, { c: 'yellow', bold: true, o: end ? 1 : during(at(2), 0.4, 1) });
  g.text('on the wire', [14, 100], { size: 12, c: 'soft', align: 'left', o: mac }); T('33:33:', 122, 100, { c: 'pink', o: mac }); T('ff:', 176, 100, { c: 'blue', o: mac }); T(wireMac(e).slice(9), 203, 100, { c: 'yellow', bold: true, o: end ? 1 : during(at(4), 0.4, 1) });
  g.line([[14, 168], [386, 168]], { c: 'soft', w: 2, o: at(0) });
  HOSTS.forEach(([name, s], i) => {
    const inside = ending(s) === e, asked = end ? 1 : at(5), joined = Math.max(at(3), end), c = inside && joined > 0.4 ? 'green' : asked > 0.6 ? 'faint' : 'soft';
    g.line([[HX(i), 168], [HX(i), 188]], { c: 'soft', w: 2, o: at(0) }); g.rect(HX(i) - 42, 188, 84, 40, { c, fill: inside && joined > 0.4 ? 0.3 : 0.1, w: 1.5, o: at(0) }); g.text(name, [HX(i), 199], { size: 13, bold: true, o: at(0) }); g.text(`…${s}`, [HX(i), 216], { size: 11, mono: true, o: at(0) });
    g.text(inside ? 'in the group' : 'not in it', [HX(i), 242], { size: 12, c: inside ? 'green' : 'soft', o: joined }); g.text(i === w ? 'answers' : inside ? 'reads it' : 'drops it', [HX(i), 260], { size: 12, bold: i === w, c: i === w ? 'yellow' : inside ? 'green' : 'soft', o: end ? 1 : during(at(5), 0.6, 1) });
  });
  if (!end) fly(g, [[20, 154], [380, 154]], at(5) > 0 ? at(5) * 0.95 : at(0) * 0.9 * (at(1) > 0 ? 0 : 1), 'who?', { w: 38, c: at(5) > 0 ? 'green' : 'red' });
  const n = HOSTS.filter((h) => ending(h[1]) === e).length; g.text(`${n} of 4 hosts hear${n > 1 ? '' : 's'} the question`, [200, 286], { size: 14, bold: true, c: 'green', o: end });
});

// ---- 9.3 Five message types. A host, another host, a router and a better router.
const PA = [50, 150], PB = [160, 70], PR = [290, 70], PQ = [350, 150], HUB = [200, 150];
const MSG = [['133', 'any routers here?', 'to every router', PA, [PR, PQ], 'red'], ['134', 'I am a router: use this prefix', 'to every node', PR, [PA, PB, PQ], 'pink'], ['135', 'who has this address?', 'to B’s group', PA, [PB], 'yellow'], ['136', 'I do, at this hardware address', 'to the host that asked', PB, [PA], 'green'], ['137', 'there is a better way out', 'to one host', PR, [PA], 'blue'], ['135', 'does anyone have my address?', 'from ::, no address yet', PA, [PB], 'yellow']];
lesson('9.3', 'Five messages in place of ARP', [
  'IPv6 has no ARP. Hosts and routers on a link find each other with five short messages, each with a type number.',
  'Type 135 is a question. A wants the hardware address of B, so it asks the solicited-node group made from B’s address.',
  'Type 136 is the answer. B sends its hardware address straight back to the host that asked.',
  'Type 133 is a host calling for routers. It goes to the group that every router joins, ff02::2.',
  'Type 134 is a router announcing itself to every node, ff02::1. It carries the prefix, the first half of an address, and hosts build their own from it.',
  'Type 137 comes from a router to one host: for that destination, the other router is a better first hop.',
  'A new host checks its address first. It sends a 135 about the address it wants, from ::, which means no address yet. Silence means it is free.',
  'Pick a message. See who sends it, and who it is for.',
], [slide('m', 'message', 0, 5, 1, 1, (i) => (i === 5 ? '135 from ::' : MSG[i][0]))], (g, at, v) => {
  const end = at(7), order = [2, 3, 0, 1, 4, 5], now = end ? v.m : [6, 5, 4, 3, 2, 1].map((k) => (at(k) > 0 ? order[k - 1] : -1)).find((x) => x >= 0) ?? -1, t = end ? 0.72 : now < 0 ? 0 : at(order.indexOf(now) + 1), m = MSG[now];
  g.line([[50, 150], [350, 150]], { c: 'soft', w: 2, o: at(0) }); [PA, PB, PR, PQ].forEach((p) => g.line([p, [p[0], 150]], { c: 'soft', w: 2, o: at(0) })); g.dot(HUB, { c: 'soft', r: 3, o: at(0) });
  // Each copy stops just short of its reader, so that it never covers a name.
  const paths = (m?.[4] ?? []).map((to) => [m[3], [m[3][0], 150], [to[0], 150], to].filter((p, i, l) => !i || p[0] !== l[i - 1][0] || p[1] !== l[i - 1][1])), short = (l) => { const a = l.at(-2), b = l.at(-1), d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [...l.slice(0, -1), mix(b, a, (a[0] === b[0] ? 38 : 46) / d)]; };
  if (end) paths.forEach((l) => g.line(l, { c: m[5], w: 4, o: 0.7 }));
  const hit = (p) => m && t > 0.8 && m[4].includes(p); [[PA, 'A', 'host'], [PB, 'B', 'host'], [PR, 'R', 'router'], [PQ, 'Q', 'router']].forEach(([p, s, what]) => { if (hit(p) || (end && m[4].includes(p))) g.dot(p, { c: m[5], r: 23, ring: true }); g.node(s, p, { r: 17, size: 15, c: what === 'router' ? 'blue' : 'green', o: at(0) }); g.text(what, p[1] > 100 ? [p[0], p[1] + 33] : [p[0] + 28, p[1]], { size: 12, c: 'soft', align: p[1] > 100 ? 'center' : 'left', o: at(0) }); });
  if (m) { paths.forEach((l) => fly(g, short(l), (end || t) * 0.999, m[0], { w: 36, t: 18, c: m[5] }));
 g.text(`${m[0]}: ${m[1]}`, [200, 20], { size: 15, bold: true, c: m[5], o: Math.min(1, t * 3) }); }
  // The list fills up as the messages are met.
  MSG.slice(0, 5).forEach(([n, , who, , , c], i) => { const met = end ? 1 : at(order.indexOf(i) + 1), y = 204 + i * 19; g.text(n, [40, y], { size: 13, bold: true, c, align: 'left', o: met }); g.text(['router solicitation', 'router advertisement', 'neighbour solicitation', 'neighbour advertisement', 'redirect'][i], [76, y], { size: 13, align: 'left', o: met }); g.text(now === 5 && i === 2 ? 'from ::, to a group' : who, [376, y], { size: 12, c: 'soft', align: 'right', o: met }); });
});
