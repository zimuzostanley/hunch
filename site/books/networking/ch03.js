// Chapter 3: what each layer adds and reads, what a router rewrites, and how much fits in a frame.
import { int, pick, sample, round } from '../kit.js';
import { n, F, P, X, tab, sk } from './lib.js';

const LISTEN = [['TCP', 80, 'the web server'], ['TCP', 22, 'the SSH server'], ['UDP', 53, 'the DNS resolver'], ['TCP', 443, 'the web server'], ['UDP', 123, 'the time server'], ['TCP', 25, 'the mail server'], ['TCP', 53, 'the DNS resolver'], ['UDP', 443, 'the QUIC server']];
const OUT = {
  fcs: 'The link layer drops the frame silently: its check sequence is wrong',
  mac: 'The link layer ignores the frame: it is addressed to another card',
  v6: 'The link layer has no IPv6 to hand it to, and drops the frame',
  rst: 'TCP finds no listener on that port and answers with a reset',
  icmp: 'UDP finds no listener, and the host answers with an ICMP port unreachable',
};
const FACTS = (r, path) => [
  ['The destination IP address', 1, 1], ['The source IP address', 1, 1], ['The TTL the packet has left', 1, 1], ['The length of the packet', 1, 1],
  ['The destination port', 1, 1], ['The TCP sequence number', 1, 1],
  [`The path /${path} that is being requested`, 0, 1], ['The cookie the browser sends', 0, 1], ['The text of the page that comes back', 0, 1],
  ['The MAC address of the server\'s network card', 0, 0], [`The MAC address of the laptop that sent the request`, 0, 0]];

export default {
  n: 3,
  film: { encapsulation: '1.1', 'hop-rewrite': '3', 'up-the-stack': '3.1', 'hop-trace': '3', 'mtu-and-mss': '3.1', 'who-can-read': '3.1' },
  skills: [
    sk('up-the-stack', 'Three questions on the way up',
      [1300, 60, (r) => {
        const socks = sample(r, LISTEN, 3), mode = pick(r, ['ok', 'ok', 'ok', 'ok', 'fcs', 'mac', 'v6']), proto = pick(r, ['TCP', 'UDP']), port = r() < 0.75 ? pick(r, socks)[1] : pick(r, [80, 53, 443, 8080]), hit = socks.find((s) => s[0] === proto && s[1] === port);
        if (new Set(socks.map((s) => `${s[0]}${s[1]}`)).size < 3 || socks.filter((s) => s[1] === port).length > 1) return null;
        const right = mode !== 'ok' ? OUT[mode] : hit ? `It is delivered to ${hit[2]}` : proto === 'TCP' ? OUT.rst : OUT.icmp, near = socks.find((s) => s[1] === port && s[0] !== proto);
        const wrong = [...Object.values(OUT), ...socks.map((s) => `It is delivered to ${s[2]}`)].filter((x) => x !== right), first = [near && !hit ? `It is delivered to ${near[2]}` : null, mode === 'ok' ? null : hit ? `It is delivered to ${hit[2]}` : null].filter((x) => x && x !== right);
        const rows = [['Destination MAC', mode === 'mac' ? 'another host\'s' : 'this host\'s'], ['Check sequence', mode === 'fcs' ? 'does not match' : 'matches'], ['EtherType', mode === 'v6' ? '0x86DD' : '0x0800'], ['IP protocol', proto === 'TCP' ? 6 : 17], ['Source port', int(r, 49152, 65000)], ['Destination port', port]];
        return P(r, `A host runs IPv4 only. Its listeners are ${socks.map((s) => `${s[0]} ${s[1]} (${s[2].replace('the ', '')})`).join(', ')}. A frame arrives with the fields shown. What happens to it?`, right, [...first, ...sample(r, wrong.filter((x) => !first.includes(x)), 3 - first.length)].slice(0, 3),
          [mode === 'fcs' ? 'The link layer checks the frame first. A bad check sequence ends it there, and no layer above is told.' : mode === 'mac' ? 'A card accepts frames for its own address or for everyone. This one is for neither.' : mode === 'v6' ? 'EtherType 0x86DD says the payload is IPv6, which this host does not run. 0x0800 would be IPv4.' : 'The frame is sound and for this card, and EtherType 0x0800 hands the payload to IPv4.', ...(mode === 'ok' ? [`Protocol ${proto === 'TCP' ? 6 : 17} hands it to ${proto}.`, hit ? `${proto} port ${port} belongs to ${hit[2]}.` : `Nothing listens on ${proto} port ${port}${near ? `. The listener on ${near[0]} ${port} is a different socket: the protocol is part of the key` : ''}.`] : []), `${right}.`], { show: tab(['Field', 'Value'], rows) });
      }],
      [1600, 100, (r) => {
        const tcp = r() < 0.6, [, port, prog] = pick(r, LISTEN.filter((s) => (s[0] === 'TCP') === tcp)), N0 = int(r, 20, 1400), h = tcp ? 20 : 8, Fr = N0 + h + 38, t = tcp ? 'TCP' : 'UDP', num = tcp ? 6 : 17;
        const lines = [`The card receives a frame of ${n(Fr)} bytes. Its check sequence matches and the destination MAC is the card's own.`, `The link layer removes its 14-byte header and 4-byte trailer, leaving ${n(Fr - 18)} bytes. EtherType 0x0800 means IPv4.`, `IP checks its own header, removes those 20 bytes, and is left with ${n(Fr - 38)}. Protocol ${num} means ${t}.`, `${t} removes its ${h}-byte header, leaving ${n(N0)} bytes for port ${port}: ${prog}.`];
        return X(r, `A frame carrying ${n(N0)} bytes of application data arrives at a server. There are no IP or TCP options.`, lines, [
          { at: 1, line: `The link layer removes its 14-byte header, leaving ${n(Fr - 14)} bytes. EtherType 0x0800 means IPv4.`, why: 'The frame also ends with a 4-byte check sequence, which belongs to the link layer and comes off here.' },
          { at: 1, line: `The link layer removes its 14-byte header and 4-byte trailer, leaving ${n(Fr - 18)} bytes. EtherType 0x0806 means IPv4.`, why: 'EtherType 0x0806 is ARP. IPv4 is 0x0800.' },
          { at: 2, line: `IP checks its own header, removes those 20 bytes, and is left with ${n(Fr - 38)}. Protocol ${tcp ? 17 : 6} means ${t}.`, why: 'Protocol 6 is TCP and 17 is UDP.' },
          { at: 2, line: `IP checks its own header, removes those 14 bytes, and is left with ${n(Fr - 32)}. Protocol ${num} means ${t}.`, why: 'An IPv4 header without options is 20 bytes. 14 is the Ethernet header.' },
          { at: 3, line: `${t} removes its ${tcp ? 8 : 20}-byte header, leaving ${n(Fr - 38 - (tcp ? 8 : 20))} bytes for port ${port}: ${prog}.`, why: 'A TCP header is 20 bytes without options, and a UDP header is 8.' },
        ], ['The check sequence is removed by IP, not by the link layer.', 'The destination port is read before the IP header is removed.'], [`${n(Fr)} bytes arrive, and $${Fr} - 18 - 20 - ${h} = ${N0}$ reach the program.`, 'Each layer reads one small field written by its twin on the sender: EtherType, then protocol, then port.']);
      }]),
    sk('hop-trace', 'One packet, hop by hop',
      [1650, 110, (r) => {
        const m = sample(r, ['0a', '1b', '2c', '3d', '4e', '5f', '6a', '7b', '8c', '9d'], 6).map((x) => `:${x}`), src = `198.51.100.${int(r, 2, 250)}`, dst = `203.0.113.${int(r, 2, 250)}`, t = pick(r, [64, 128, 255]);
        const row = (a, b, ttl, s = src, d = dst) => `MAC ${a} to ${b}, IP ${s} to ${d}, TTL ${ttl}`, lines = [`Laptop to R1: ${row(m[0], m[1], t)}`, `R1 to R2: ${row(m[2], m[3], t - 1)}`, `R2 to the server: ${row(m[4], m[5], t - 2)}`];
        return X(r, 'A laptop sends one packet to a server through routers R1 and R2. No address translation is done. Each line shows the frame on one of the three links.', lines, [
          { at: 0, line: `Laptop to R1: ${row(m[0], m[5], t)}`, why: 'A MAC address means something only on its own link. The frame is addressed to the next hop, R1.' },
          { at: 1, line: `R1 to R2: ${row(m[0], m[3], t - 1)}`, why: 'A router builds a new frame, and the source MAC is that of its own outgoing interface.', others: ['The destination MAC must stay the same from end to end.', 'A router copies the frame it received and changes only the checksum.'] },
          { at: 1, line: `R1 to R2: ${row(m[2], m[3], t)}`, why: 'Every router lowers the TTL by one before forwarding.' },
          { at: 1, line: `R1 to R2: ${row(m[1], m[3], t - 1)}`, why: 'A router has a different MAC address on each interface. The frame leaves from the outer one.', others: ['The destination MAC must stay the same from end to end.', 'A router copies the frame it received and changes only the checksum.'] },
          { at: 2, line: `R2 to the server: ${row(m[4], m[5], t - 2, src, dst.replace(/\d+$/, '1'))}`, why: 'IP addresses name the two ends of the journey and are not changed by routers.' },
          { at: 2, line: `R2 to the server: ${row(m[4], m[5], t - 1)}`, why: 'Two routers have handled the packet, so the TTL has fallen by two.' },
        ], ['The destination MAC must stay the same from end to end.', 'A router copies the frame it received and changes only the checksum.'], ['The packet inside kept its two IP addresses. Only its TTL changed, by one per router.', 'The frame round it was thrown away and rebuilt on every link.'],
        { show: tab(['Interface', 'MAC'], [['Laptop', m[0]], ['R1, towards the laptop', m[1]], ['R1, towards R2', m[2]], ['R2, towards R1', m[3]], ['R2, towards the server', m[4]], ['Server', m[5]]]) });
      }]),
    sk('mtu-and-mss', 'What fits in one frame',
      [1200, 50, (r) => {
        const mtu = pick(r, [1500, 1492, 1400, 1280, 9000]), v = pick(r, [4, 6]), ipH = v === 4 ? 20 : 40, opt = pick(r, [0, 12]), mss = mtu - ipH - 20 - opt, S = 1000 * int(r, 20, 900), k = Math.ceil(S / mss);
        return F(`A link has an MTU of ${n(mtu)} bytes. TCP runs over IPv${v} (a ${ipH}-byte header), and each TCP header is 20 bytes${opt ? ` plus ${opt} bytes of options` : ' with no options'}. What is the most application data one packet can carry? How many packets does a ${n(S)}-byte file need?`, [['Data per packet', mss, 0, 'bytes'], ['Packets', k]],
          ['The MTU is the largest IP packet the link will carry, so both headers have to fit inside it.', `$${mtu} - ${ipH} - ${20 + opt} = ${mss}$ bytes of data.`, `$${S} / ${mss} = ${round(S / mss, 2)}$, so ${n(k)} packets, the last one part full.`]);
      }],
      [1450, 90, (r) => {
        const small = 4 * int(r, 320, 375), big = 100 * int(r, 40, 90), v = pick(r, [4, 6]), tcpH = pick(r, [20, 32]), h = (v === 4 ? 20 : 40) + tcpH, a = small - h, b = big - h, oa = (100 * (h + 18)) / (small + 18), ob = (100 * (h + 18)) / (big + 18);
        return F(`A bulk transfer fills every packet: an IPv${v} header of ${h - tcpH} bytes, a TCP header of ${tcpH}, and 18 bytes of Ethernet framing round the packet. What percentage of each frame is not data with an MTU of ${n(small)}, and with jumbo frames of ${n(big)} (2 decimal places)? How many times fewer frames do the jumbo frames need (1 decimal place)?`, [[`MTU ${small}`, oa, 0.006, '%'], [`MTU ${big}`, ob, 0.006, '%'], ['Times fewer', b / a, 0.06]],
          [`Every frame spends $${h} + 18 = ${h + 18}$ bytes on headers and the check sequence.`, `$${h + 18}/${small + 18} = ${round(oa, 2)}\\%$ and $${h + 18}/${big + 18} = ${round(ob, 2)}\\%$.`, `Data per frame is ${n(a)} against ${n(b)}, so $${b}/${a} = ${round(b / a, 1)}$ times fewer frames, and that many fewer interrupts and header checks.`, 'Jumbo frames need every link on the path to agree, which is easy inside one data centre and impossible across the public internet.']);
      }]),
    sk('who-can-read', 'What a router can and cannot see',
      [1400, 70, (r) => {
        const path = pick(r, ['cart', 'inbox', 'salary', 'search', 'orders', 'notes']), host = `${pick(r, ['shop', 'mail', 'bank', 'wiki'])}.example.${pick(r, ['org', 'net', 'com'])}`, six = sample(r, FACTS(r, path), 6), tls = six.filter((x) => x[1]).length, plain = six.filter((x) => x[2]).length; if (tls === plain || plain === 6) return null;
        return F(`A browser loads https://${host}/${path}. A router in the middle of the path, in somebody else's network, copies every bit that passes but holds no keys. How many of the things listed can it learn? How many could it learn if the page were fetched over plain http?`, [['With https', tls], ['With http', plain]],
          ['TLS encrypts what the application sends: the request, its headers and the reply. It sits above TCP, so the IP and TCP headers still travel in the clear.', `So with https it reads the ${tls} that live in those two headers.`, `Over plain http the request and the page are readable too: ${plain}.`, 'A MAC address never travels beyond its own link, so a router elsewhere cannot see either end\'s MAC, whatever is encrypted.'], { show: tab(['What'], six.map((x) => [x[0]])) });
      }]),
  ],
};
