// Chapter 3: the three small fields that steer a frame up the stack to one program.
import { clamp } from '../stage.js';
import { lesson, slide, box } from './lib.js';

const TYPES = [['0x0806', 'ARP', 70], ['0x0800', 'IPv4', 200], ['0x86DD', 'IPv6', 330]], PROTOS = [['6', 'TCP', 100], ['17', 'UDP', 230], ['1', 'ICMP', 340]], PORTS = [80, 22, 53];
const SOCKS = [['TCP', 80, 'web', 50], ['TCP', 22, 'SSH', 140], ['UDP', 53, 'DNS', 230]];
lesson('3.1', 'Three questions on the way up', [
  'A frame arrives at a server. Somewhere inside it are bytes for one program out of many.',
  'The link layer reads two bytes, the EtherType. 0x0800 means the payload goes to IPv4.',
  'IPv4 reads one byte, the protocol. 6 means the payload goes to TCP.',
  'TCP reads the destination port. 80 is the socket the web server opened.',
  'Three small fields, each written by the same layer on the sender. No layer looked inside anything but its own header.',
  'Change the three fields and follow the frame. Find the settings that reach nobody.',
], [slide('e', 'EtherType', 0, 2, 1, 1, (i) => TYPES[i][0]), slide('p', 'protocol', 0, 2, 0, 1, (i) => PROTOS[i][0]), slide('d', 'port', 0, 2, 0, 1, (i) => String(PORTS[i]))], (g, at, v) => {
  const end = at(5), e = end ? v.e : 1, p = end ? v.p : 0, d = end ? v.d : 0, depth = end ? 3 : at(1) + at(2) + at(3), root = [200, 262], y1 = 204, y2 = 136, y3 = 62;
  const edge = (a, b, label, on, part) => { g.line([a, b], { c: 'faint', w: 1.5, o: at(0) }); if (on) g.line([a, b], { c: 'yellow', w: 3, upto: clamp(part) }); const flat = Math.abs(b[0] - a[0]) > 1.5 * Math.abs(b[1] - a[1]); g.text(label, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (flat ? 13 : 0)], { size: 11, c: on && part > 0.5 ? 'yellow' : 'soft', o: at(0), dx: flat ? 0 : b[0] < a[0] ? -16 : b[0] > a[0] ? 26 : 22 }); };
  const sock = SOCKS.find((s) => s[0] === PROTOS[p][1] && s[1] === PORTS[d]);
  TYPES.forEach(([code, name, x], i) => { edge([root[0], root[1] - 12], [x, y1 + 12], code, i === e, depth); });
  PROTOS.forEach(([num, name, x], i) => { edge([200, y1 - 12], [x, y2 + 12], num, e === 1 && i === p, depth - 1); });
  SOCKS.forEach(([t, port, name, x]) => { const from = PROTOS.find((q) => q[1] === t)[2]; edge([from, y2 - 12], [x, y3 + 12], String(port), e === 1 && sock && sock[2] === name, depth - 2); });
  box(g, root, 60, 22, 'frame', { c: 'yellow', size: 12, o: at(0) });
  TYPES.forEach(([, name, x], i) => box(g, [x, y1], 52, 22, name, { c: i === e && depth > 0.9 ? 'yellow' : 'soft', size: 12, o: at(0) }));
  PROTOS.forEach(([, name, x], i) => box(g, [x, y2], 52, 22, name, { c: e === 1 && i === p && depth > 1.9 ? 'yellow' : 'soft', size: 12, o: at(0) }));
  SOCKS.forEach(([, , name, x]) => box(g, [x, y3], 52, 22, name, { c: e === 1 && sock && sock[2] === name && depth > 2.9 ? 'green' : 'soft', size: 12, o: at(0) }));
  g.text('programs', [320, y3], { c: 'soft', size: 12, o: at(0) });
  const fate = e === 0 ? 'ARP deals with it itself' : e === 2 ? 'no IPv6 on this host: dropped' : p === 2 ? 'ICMP is handled inside the kernel' : sock ? `delivered to the ${sock[2]} server` : p === 0 ? `no listener on TCP ${PORTS[d]}: a reset goes back` : `no listener on UDP ${PORTS[d]}: port unreachable`;
  g.text(fate, [200, 288], { c: sock && e === 1 && p < 2 ? 'green' : 'red', size: 13, bold: true, o: end });
  g.text('each field was written by its twin on the sender', [200, 20], { c: 'soft', size: 12, o: at(4) * (1 - end) });
});
