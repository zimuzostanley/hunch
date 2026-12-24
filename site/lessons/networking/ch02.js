// Chapter 2: the twenty bytes at the front of every IPv4 packet, and a lost packet that only the ends notice.
import { clamp, during } from '../stage.js';
import { lesson, slide, box, cross } from './lib.js';

const HEX = '45 00 00 3c 1c 46 40 00 40 06 0a 74 0a 00 00 01 0a 00 00 02'.split(' ');
// [first byte, one past the last, name, what these bytes say, what the field is for]
const FIELDS = [
  [0, 1, 'Version and length', 'version 4, header 5 words', 'lets IPv6 coexist, and says\nwhere the header ends'], [1, 2, 'Service class', '0: ordinary', 'a mark asking for\npriority treatment'],
  [2, 4, 'Total length', '0x003c = 60 bytes', 'the whole packet,\nat most 65,535 bytes'], [4, 6, 'Identification', '0x1c46', 'ties the pieces of a\nfragmented packet together'],
  [6, 8, 'Flags and offset', 'don’t fragment, offset 0', 'where a fragment belongs'], [8, 9, 'Time to live', '0x40 = 64 hops left', 'kills a packet that is\ncaught in a loop'],
  [9, 10, 'Protocol', '6: TCP is inside', 'which protocol is\nhanded the payload'], [10, 12, 'Header checksum', '0x0a74', 'catches a damaged header\nbefore it is acted on'],
  [12, 16, 'Source', '10.0.0.1', 'who sent it,\nunchanged end to end'], [16, 20, 'Destination', '10.0.0.2', 'where it is going,\nunchanged end to end'],
];
lesson('2.1', 'Twenty bytes at the front of every packet', [
  'Capture any IPv4 packet and it starts with twenty bytes like these, drawn four to a row.',
  'The first byte is two numbers. Version 4, and a header of 5 words: 5 times 4 is the twenty bytes.',
  'Bytes three and four are the length of the whole packet: hex 3c is 60 bytes.',
  'Byte nine counts down at every router, and the packet dies at zero. Byte ten says what is inside: 6 means TCP.',
  'The last eight bytes are two addresses, four bytes each. 0a 00 00 01 is 10.0.0.1.',
  'Every field is the trace of a problem somebody had. Slide across the bytes and read what each is for.',
], [slide('b', 'byte', 1, 20, 9)], (g, at, v) => {
  const end = at(5), of = (b) => FIELDS.findIndex((f) => b >= f[0] && b < f[1]), sel = end ? [of(v.b - 1)] : at(4) > 0 ? [8, 9] : at(3) > 0 ? [5, 6] : at(2) > 0 ? [2] : at(1) > 0 ? [0] : [], glow = end || Math.max(at(1), 0);
  HEX.forEach((h, i) => { const f = of(i), on = sel.includes(f), x = 24 + (i % 4) * 38, y = 44 + Math.floor(i / 4) * 40; g.rect(x, y, 34, 32, { c: on ? 'yellow' : 'soft', fill: on ? 0.35 * glow + 0.1 : 0.1, w: on ? 2 : 1, o: during(at(0), i / 30, i / 30 + 0.3) }); g.text(h, [x + 17, y + 16], { mono: true, size: 14, c: on ? 'yellow' : 'ink', o: during(at(0), i / 30, i / 30 + 0.3) }); });
  g.text('bytes 1 to 4', [100, 28], { c: 'soft', size: 12, o: at(0) }); g.text('bytes 17 to 20', [100, 256], { c: 'soft', size: 12, o: at(0) });
  sel.forEach((f, k) => { const y = sel.length > 1 ? 96 + k * 76 : 110, o = end || (at(4) > 0 ? at(4) : at(3) > 0 ? at(3) : at(2) > 0 ? at(2) : at(1));
    g.text(FIELDS[f][2], [290, y], { c: 'yellow', size: 15, bold: true, o }); g.text(FIELDS[f][3], [290, y + 24], { c: 'ink', size: 13, o }); if (end) g.text(FIELDS[f][4], [290, y + 64], { c: 'soft', size: 12, o: end }); });
});

const X = { A: 60, R: 200, B: 340 };
// What happens when the k-th packet of the handshake is lost: [from, to, label, lost] or a timer.
const STORY = {
  1: [['A', 'B', 'SYN 100', true], ['A', 'A’s timer runs out'], ['A', 'B', 'SYN 100 again'], ['B', 'A', 'SYN-ACK 300, ack 101'], ['A', 'B', 'ACK 301']],
  2: [['A', 'B', 'SYN 100'], ['B', 'A', 'SYN-ACK 300, ack 101', true], ['A', 'A’s timer runs out'], ['A', 'B', 'SYN 100 again'], ['B', 'A', 'SYN-ACK 300, ack 101'], ['A', 'B', 'ACK 301']],
  3: [['A', 'B', 'SYN 100'], ['B', 'A', 'SYN-ACK 300, ack 101'], ['A', 'B', 'ACK 301', true], ['B', 'B’s timer runs out'], ['B', 'A', 'SYN-ACK 300 again'], ['A', 'B', 'ACK 301 again']],
};
lesson('2.2', 'A lost packet that only the ends notice', [
  'A opens a connection to B through router R. It sends a SYN carrying its starting number, 100, and starts a timer.',
  'R drops the packet. It keeps no record and tells nobody. A router knows packets, not conversations.',
  'Only A knows a SYN was ever sent. No answer comes, and its timer runs out.',
  ['A sends the same SYN again. B answers with its own number and ack 101, and A acknowledges 301.', 4],
  'Both ends now hold both numbers. R holds nothing. The reliability was rebuilt at the edges, over a middle that promises nothing.',
  'Lose a different packet. One end is always waiting for an answer, and its timer notices. The repair never involves R.',
], [slide('k', 'packet lost', 1, 3, 1, 1, (k) => ['the SYN', 'the SYN-ACK', 'the last ACK'][k - 1])], (g, at, v) => {
  const end = at(5), rows = STORY[end ? v.k : 1], show = end ? rows.length : at(3) > 0 ? 2 + 3 * at(3) : at(2) > 0 ? 1 + at(2) : at(0) * 0.999;
  for (const [s, x] of Object.entries(X)) { box(g, [x, 22], 40, 22, s, { c: 'soft', size: 13 }); g.line([[x, 34], [x, 248]], { c: 'faint', w: 1.5 }); }
  rows.forEach((row, i) => { const y = 48 + i * 33, o = clamp(show - i); if (o <= 0) return;
    if (row.length === 2) { g.text(row[1], [row[0] === 'A' ? 130 : 270, y + 10], { c: 'yellow', size: 12, bold: true, o }); return; }
    const [a, b, label, lost] = row, x0 = X[a], x1 = lost ? X.R + (X[a] < X[b] ? -8 : 8) : X[b]; g.arrow([x0, y], [x1, y + (lost ? 8 : 16)], { c: lost ? 'red' : 'blue', w: 2, upto: o });
    g.text(label, [a === 'A' ? 124 : 276, y - (a === 'A' ? 4 : 7)], { c: lost ? 'red' : 'ink', size: 11, o }); if (lost) cross(g, [X.R, y + 9], 6, { c: 'red', w: 3, o: end ? 1 : at(1) }); });
  const know = Math.max(at(4), end); g.text('holds 100 and 300', [X.A + 8, 264], { c: 'green', size: 12, o: know }); g.text('holds nothing', [X.R, 264], { c: 'red', size: 12, o: know }); g.text(`noticed by ${end && v.k === 3 ? 'B' : 'A'}’s timer, repaired without R`, [200, 287], { c: 'yellow', size: 12, o: end }); g.text('holds 300 and 100', [X.B - 8, 264], { c: 'green', size: 12, o: know });
});
