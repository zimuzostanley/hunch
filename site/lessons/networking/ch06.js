// Chapter 6: sending without asking, and the station nobody can hear.
import { during, mix } from '../stage.js';
import { seeded } from '../../books/kit.js';
import { lesson, slide, dp, fly, cross, upto } from './lib.js';

// ---- 6.1 Frames that start at random. W frame times across; a frame is one unit long.
const W = 40, STARTS = (() => { const r = seeded(102); return Array.from({ length: 130 }, () => r() * (W - 1)); })();
lesson('6.1', 'Why offering more gets less through', [
  'The simplest way to share a radio channel: when you have a frame, send it. Here frames start at random, about one in every five frame times.',
  'Two frames that overlap, even by a sliver, are both lost. The green ones had the air to themselves.',
  'Offer more traffic and more gets through. At first.',
  ['Keep going. Now nearly every frame hits another: the channel is busy all the time and carries almost nothing.', 3],
  'Plot what gets through against what is offered. It peaks at 18%, when half a frame is offered per frame time, and then it falls.',
  'Make every station start on the tick of a shared clock. A frame can now only hit one in its own slot, and the peak doubles to 37%.',
  'Set the load, with and without the clock. Each curve peaks where one frame is offered per danger window.',
], [slide('g', 'frames offered', 0.1, 3, 1, 0.1, (x) => dp(x, 1)), slide('s', 'shared clock', 0, 1, 1, 1, (x) => (x ? 'on' : 'off'))], (g, at, v) => {
  const end = at(6), G = end ? v.g : at(3) > 0 ? mix(0.5, 2.2, at(3)) * (1 - at(4)) + 0.5 * at(4) + (at(5) > 0 ? 0.5 * at(5) : 0) : mix(0.2, 0.5, at(2)), slot = end ? v.s === 1 : at(5) > 0.3;
  const k = Math.round(G * W), t = STARTS.slice(0, k).map((x) => (slot ? Math.floor(x) : x)), lost = t.map((x, i) => t.some((y, j) => j !== i && Math.abs(x - y) < (slot ? 0.5 : 1)));
  const x = (s) => 20 + s * 9, col = Math.max(at(1), 0);
  if (slot) for (let i = 0; i <= W; i += 1) g.line([[x(i), 24], [x(i), 92]], { c: 'faint', w: 1 });
  t.forEach((s, i) => g.rect(x(s), 28 + (i % 5) * 12, 9, 9, { c: col > 0.5 ? (lost[i] ? 'red' : 'green') : 'blue', fill: 0.8, w: 0, o: i < 8 ? at(0) : 1 }));
  g.text('time', [380, 104], { size: 11, c: 'soft', align: 'right', o: at(0) }); g.line([[20, 96], [380, 96]], { c: 'soft', w: 1, o: at(0) });
  const good = lost.filter((b) => !b).length;
  g.text(`${k} frames sent, ${good} got through`, [20, 118], { size: 13, align: 'left', o: col });
  const S = (q) => q * Math.exp(-(slot ? 1 : 2) * q), curve = Math.max(at(4), end);
  g.panel([50, 140, 300, 120], [0, 3, 0, 0.42], () => {
    g.line([[0, 0], [3, 0]], { c: 'soft', w: 1.5, o: curve }); g.line([[0, 0], [0, 0.42]], { c: 'soft', w: 1.5, o: curve });
    g.plot((q) => q * Math.exp(-2 * q), 0, 3, { c: 'blue', w: 2.5, upto: curve, o: slot ? 0.45 : 1 }); g.plot((q) => q * Math.exp(-q), 0, 3, { c: 'yellow', w: 2.5, upto: Math.max(at(5), end), o: slot ? 1 : 0.45 });
    g.dot([G, S(G)], { c: slot ? 'yellow' : 'blue', r: 5, o: curve });
  });
  g.text('share of the channel that carries good frames', [200, 134], { size: 11, c: 'soft', o: curve }); g.text('frames offered per frame time', [200, 276], { size: 11, c: 'soft', o: curve });
  g.line([[50 + (slot ? 100 : 50), 150], [50 + (slot ? 100 : 50), 260]], { c: slot ? 'yellow' : 'blue', w: 1, dash: true, o: end });
  [0, 1, 2, 3].forEach((q) => g.text(String(q), [50 + q * 100, 264], { size: 11, c: 'soft', o: curve }));
  g.text(`${Math.round(100 * S(G))}%`, [50 + G * 100 + (G > 2.5 ? -22 : 22), 140 + 120 - (S(G) / 0.42) * 120 - 10], { size: 13, bold: true, c: slot ? 'yellow' : 'blue', o: curve });
});

// ---- 6.2 Three radios on a line. Each is heard up to REACH away.
const AX = 80, PX = 180, Y = 118, REACH = 120;
lesson('6.2', 'The station nobody can hear', [
  'A and C both talk to the access point P. A radio only carries so far. The ring shows who can hear A: P can, and C cannot.',
  'A starts a long frame. C listens first, as the rules say, and hears nothing.',
  'So C sends too. The frames overlap at P, the one place that matters, and both are lost. Neither sender can tell.',
  'The fix is to ask first. A sends a tiny request. P answers that the air is taken, and for how long.',
  'C never heard the request, but it hears the answer, because the answer comes from P. It stays quiet until A has finished.',
  'Move C along the road, with and without asking first. When is it hidden, when does it hear A, and when is it too far to matter?',
], [slide('c', 'C, metres from P', 110, 380, 270, 5, (x) => `${Math.round(x - PX)}`), slide('ask', 'ask first', 0, 1, 0, 1, (x) => (x ? 'yes' : 'no'))], (g, at, v) => {
  const end = at(5), cx = end ? v.c : 270, ask = end ? v.ask === 1 : at(3) > 0, hearsA = Math.abs(cx - AX) <= REACH, reachP = Math.abs(cx - PX) <= REACH, hidden = !hearsA && reachP;
  g.line([[10, Y + 26], [390, Y + 26]], { c: 'faint', w: 1.5, o: at(0) });
  g.circle([AX, Y], REACH, { c: 'blue', w: 1.5, fill: 0.05, o: at(0) * (end ? 1 : 1 - 0.5 * at(2)) });
  if (!end && at(1) > 0 && at(3) === 0) g.circle([AX, Y], REACH * at(1), { c: 'blue', w: 2.5, o: 1 - at(2) * 0.5 });
  const cSends = end ? hidden && !ask : at(2) > 0 && at(3) === 0;
  if (cSends) g.circle([cx, Y], REACH * (end ? 1 : at(2)), { c: 'yellow', w: 2, fill: 0.05 });
  if (ask) { if (!end) fly(g, [[AX, Y - 30], [PX, Y - 30]], during(at(3), 0, 0.5), 'ask', { w: 30 }); g.circle([PX, Y], REACH * (end ? 1 : during(at(3), 0.5, 1)), { c: 'green', w: 2, fill: 0.06 }); }
  g.node('A', [AX, Y], { c: 'blue', o: at(0) }); g.node('P', [PX, Y], { c: 'green', o: at(0), r: 15 }); g.node('C', [cx, Y], { c: 'yellow', o: at(0) });
  g.text('heard as far as this', [AX + 6, Y - 64], { size: 12, c: 'blue', o: at(0) * (1 - at(1)) });
  const crash = end ? cSends : at(2) > 0.6 && at(3) === 0; if (crash) { cross(g, [PX, Y - 30], 9, { c: 'red', w: 3 }); g.text('both frames lost', [PX, 252], { size: 13, bold: true, c: 'red' }); }
  g.text('hears nothing', [cx, Y + 46], { size: 12, c: 'yellow', o: end ? 0 : at(1) * (1 - at(2)) });
  if (!end && at(4) > 0) { g.rect(cx - 30, Y + 40, 60 * (1 - 0.7 * at(4)), 8, { c: 'green', fill: 0.8, w: 0 }); g.text('C waits', [cx + 14, 224], { size: 12, c: 'green', o: at(4) }); }
  const say = !end ? '' : hearsA ? 'C hears A and waits its turn' : !reachP ? 'C cannot hear A, but it is too far to disturb P' : ask ? 'C is hidden from A, but P’s answer silences it' : 'C is hidden: it cannot hear A, yet it reaches P';
  g.text(say, [200, 272], { size: 14, bold: true, c: !end ? 'ink' : hidden && !ask ? 'red' : 'green', o: end });
  g.text(ask ? 'green ring: who hears P’s answer' : '', [200, 290], { size: 11, c: 'soft', o: end });
});

// ---- 6.3 The first byte of a hardware address, opened up. Four cards on one wire below it.
const REST = ['5e', '60', '12', '9b', '07'], h2 = (x) => x.toString(16).padStart(2, '0'), BYX = (i) => 60 + i * 56, BTX = (i) => 82 + i * 30 + (i > 3 ? 10 : 0), CARD = (i) => 65 + i * 90;
lesson('6.3', 'Two bits that say who a frame is for', [
  'A hardware address is six bytes, written in hex. Every frame begins with the address it is meant for.',
  'Open up the first byte. In binary, a4 is 1010 0100. Two of its bits have a special job: the last two.',
  'The last bit is 0, so the frame is for one card. The card with this address keeps it, and the others drop it.',
  'Turn that bit to 1 and the byte is a5. Now the address belongs to a group. Every card that has joined the group keeps the frame.',
  'Set all 48 bits to 1 and every byte is ff. That is the broadcast address, and every card keeps the frame.',
  'Back to one card. The bit next to the last says who chose its address: 0 for the maker of the card, 1 for software.',
  'Slide the first byte. Watch its second hex digit: an odd digit is always a group, and 2, 6, a or e is always an address set by software.',
], [slide('b', 'first byte', 0, 254, 166, 1, h2)], (g, at, v) => {
  const end = at(6), all = !end && at(4) > 0.5 && at(5) < 0.3, b = end ? v.b : at(5) > 0 ? (all ? 255 : at(5) > 0.6 ? 0xa6 : 0xa4) : all ? 255 : at(3) > 0.4 ? 0xa5 : 0xa4, open = at(1), grp = b & 1, soft = (b >> 1) & 1, judge = end || at(2) > 0;
  [h2(b), ...(all ? Array(5).fill('ff') : REST)].forEach((s, i) => { g.rect(BYX(i) - 20, 16, 40, 28, { c: i ? 'soft' : 'yellow', fill: 0.16, w: 1.5, o: at(0) }); g.text(s, [BYX(i), 30], { size: 16, mono: true, bold: !i, o: at(0) }); if (i) g.text(':', [BYX(i) - 28, 30], { size: 14, c: 'soft', o: at(0) }); });
  g.line([[BYX(0) - 20, 46], [BTX(0) - 13, 74]], { c: 'yellow', w: 1, dash: true, upto: open }); g.line([[BYX(0) + 20, 46], [BTX(7) + 13, 74]], { c: 'yellow', w: 1, dash: true, upto: open });
  [...b.toString(2).padStart(8, '0')].forEach((s, i) => { const c = i === 7 ? 'pink' : i === 6 ? 'blue' : 'soft'; g.rect(BTX(i) - 12, 76, 24, 28, { c, fill: i > 5 ? 0.45 : 0.1, w: 1.5, o: open }); g.text(s, [BTX(i), 90], { size: 15, mono: true, bold: true, o: open }); });
  g.text(grp ? '1: a group' : '0: one card', [BTX(7) + 20, 120], { size: 13, bold: true, c: 'pink', o: judge ? 1 : 0, align: 'center' });
  g.text(grp ? '' : soft ? '1: set by software' : '0: set by its maker', [BTX(6) - 18, 120], { size: 13, bold: true, c: 'blue', align: 'right', o: Math.max(at(5), end) });
  g.line([[30, 176], [370, 176]], { c: 'soft', w: 2, o: at(0) });
  const keep = all ? [1, 1, 1, 1] : grp ? [0, 1, 0, 1] : [0, 1, 0, 0], sure = end || at(2) > 0.4;
  upto(4).forEach((i) => { const on = sure && keep[i], x = CARD(i); g.line([[x, 176], [x, 196]], { c: 'soft', w: 2, o: at(0) }); g.rect(x - 32, 196, 64, 30, { c: on ? 'green' : 'soft', fill: on ? 0.4 : 0.1, w: 1.5, o: at(0) }); g.text(`card ${i + 1}`, [x, 211], { size: 13, o: at(0) }); g.text(on ? 'keeps it' : sure ? 'drops it' : '', [x, 240], { size: 12, bold: !!on, c: on ? 'green' : 'soft' }); });
  g.text('joined the group', [CARD(1), 256], { size: 11, c: 'pink', o: grp && !all ? 1 : 0 }); g.text('joined the group', [CARD(3), 256], { size: 11, c: 'pink', o: grp && !all ? 1 : 0 });
  if (!end) fly(g, [[34, 162], [366, 162]], at(5) > 0 ? at(5) : at(4) > 0 ? at(4) : at(3) > 0 ? at(3) : at(2) > 0 ? at(2) : at(1) > 0 ? 0 : at(0) * 0.9, 'frame', { w: 40 });
  g.text(all ? 'every card on the wire' : grp ? 'a group of cards' : soft ? 'one card, address set by software' : 'one card, address set by its maker', [200, 282], { size: 15, bold: true, c: all || grp ? 'pink' : 'blue', o: Math.max(end, all ? at(4) : 0) });
});
