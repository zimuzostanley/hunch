// Chapter 1: layers, peers and interfaces, the end-to-end argument, and finding which layer broke.
import { int, pick, shuffle, sample, round } from '../kit.js';
import { n, N, F, T, P, X, tab, code, range, sk } from './lib.js';

// ---------- Six checks, bottom to top, and what each one needs to have worked first.
const NEEDS = { link: [], gw: ['link'], ip: ['gw'], dns: ['ip'], port: ['ip'], http: ['dns', 'port'] };
const ORDER = ['link', 'gw', 'ip', 'dns', 'port', 'http'];
const ROOT = {
  link: 'The cable or the network card: layer 1 or 2',
  gw: 'The laptop cannot reach its own gateway: a fault on the local network',
  ip: 'Routing somewhere beyond the gateway: layer 3',
  dns: 'Name resolution: the DNS answer is missing',
  port: 'Nothing is listening on the server port: layer 4',
  http: 'The web application itself: layer 7',
};
/** A laptop, a site, and what each check prints when `root` is the one thing broken. */
function scene(r, root) {
  const gw = `192.168.${int(r, 0, 99)}.1`, addr = `203.0.113.${int(r, 2, 250)}`, name = `${pick(r, ['shop', 'mail', 'wiki', 'build', 'files', 'api', 'docs'])}.example.${pick(r, ['org', 'net', 'com'])}`;
  const ok = {}; for (const c of ORDER) ok[c] = c !== root && NEEDS[c].every((d) => ok[d]);
  const cmd = { link: 'ip link show eth0', gw: `ping ${gw}`, ip: `ping ${addr}`, dns: `dig ${name}`, port: `nc -zv ${addr} 443`, http: `curl https://${name}/` };
  const out = {
    link: ok.link ? 'state UP' : 'state DOWN',
    gw: ok.gw ? '3 sent, 3 received' : '3 sent, 0 received', ip: ok.ip ? '3 sent, 3 received' : '3 sent, 0 received',
    dns: ok.dns ? `answer ${addr}` : ok.ip ? 'SERVFAIL' : 'timed out',
    port: ok.port ? 'succeeded' : ok.ip ? 'connection refused' : 'timed out',
    http: ok.http ? '200 OK' : !ok.dns ? 'could not resolve host' : !ok.port ? (ok.ip ? 'connection refused' : 'timed out') : '500 Internal Server Error',
  };
  return { gw, addr, name, ok, cmd, out };
}
const WHY = {
  gw: 'A ping to the gateway has to cross the link, and the link is down.',
  ip: 'A packet for an outside address leaves through the gateway, and the gateway cannot be reached.',
  dns: 'The resolver is out on the internet, and the pings show that nothing out there can be reached.',
  port: 'A TCP connection to an outside address needs a working route to it, and there is none.',
};

// ---------- Protocols run between peers on two machines; interfaces run between neighbouring layers on one.
const PEERS = [['TCP', 'segment'], ['IP', 'packet'], ['Ethernet', 'frame'], ['UDP', 'datagram'], ['HTTP', 'message']];
const STACK = [['the browser', 'TCP', 'send'], ['TCP', 'IP', null], ['UDP', 'IP', null], ['IP', 'the Ethernet driver', null], ['a DNS client', 'UDP', 'sendto']];
const UP = [['Ethernet', 'IP', 'type'], ['IP', 'TCP', 'protocol'], ['IP', 'UDP', 'protocol'], ['TCP', 'the web server', 'destination port']];
function claim(r, peer) {
  if (peer) { const [a, unit] = pick(r, PEERS), [x, y] = pick(r, [['A', 'B'], ['the client', 'the server'], ['a laptop', 'a router']]); if (a !== 'IP' && a !== 'Ethernet' && y === 'a router') return null;
    return pick(r, [`${a} on ${x} and ${a} on ${y} agree on what each field of a ${unit} header means.`, `The rule for what ${a} on ${y} does with a ${unit} sent by ${a} on ${x}.`, `The layout of the ${a} ${unit} that ${x} builds and ${y} reads.`]); }
  if (r() < 0.55) { const [up, down, call] = pick(r, STACK), h = pick(r, ['A', 'B', 'the client']); return call ? `On ${h}, ${up} calls ${call}() to hand bytes to ${down}.` : `On ${h}, ${up} hands its data down to ${down}.`; }
  const [low, high, field] = pick(r, UP), h = pick(r, ['B', 'the server']); return `On ${h}, ${low} reads its ${field} field and passes the payload up to ${high}.`;
}

// ---------- Faults on the way from A to B: [words, caught by a link CRC, caught end to end]
function mishap(r, h) {
  const i = int(r, 1, h - 1), j = int(r, 1, h);
  return pick(r, [
    [`Noise flips a bit on the cable between R${i} and R${i + 1}.`, 1, 1], [`Interference cuts a frame short on the last link, R${h} to B.`, 1, 1], [`A bad connector garbles a frame between A and R1.`, 1, 1],
    [`A bad memory chip in R${j} flips a bit after the frame was checked and before the next frame is built.`, 0, 1], [`A's network driver copies a buffer wrongly before any frame is built.`, 0, 1], [`B's disk controller writes one block of the file wrongly.`, 0, 1], [`A bug in R${j} swaps two bytes while the packet waits in its queue.`, 0, 1],
    [`The file was already damaged on A's disk before A read it.`, 0, 0],
  ]);
}

// ---------- Jobs and the layer that does them, by OSI number.
const JOBS = (r) => { const a = `203.0.113.${int(r, 1, 250)}`, port = pick(r, [22, 25, 53, 80, 443]), mac = `02:00:00:00:00:${int(r, 16, 99)}`, path = pick(r, ['index.html', 'cart', 'search', 'login']); return [
  [`Choosing the next router on the way to ${a}`, 3], [`Deciding that a packet for ${a} matches the route ${a.replace(/\d+$/, '0')}/24`, 3], [`Lowering the TTL of a packet that is passing through`, 3],
  [`Telling a browser from a mail program on one host by port ${port}`, 4], ['Sending a lost segment again, end to end', 4], ['Putting bytes that arrived out of order back in order for the program', 4],
  [`Delivering a frame to the card with address ${mac} on this cable`, 2], ['Noticing by its check sequence that a frame was damaged on the cable', 2],
  ['Deciding whether a received voltage is a 1 or a 0', 1], ['Turning bits into pulses of light in a fibre', 1],
  [`Deciding what "GET /${path}" asks for`, 7], [`Looking up the address that belongs to a host name`, 7]]; };

export default {
  n: 1,
  film: { hourglass: '1.1', 'layer-jobs': '1.1', 'read-capture': '1.1', 'header-overhead': '1.1', 'packet-switching': '1', 'layer-fault': '1.1', 'peer-or-interface': '1.1', 'end-to-end': '1.2' },
  more: {
    'packet-switching': [[2000, 170, (r) => {
      const H = pick(r, [20, 40, 50, 80]), h = int(r, 2, 6), Fb = 100 * int(r, 20, 600), time = (k) => (k + h - 1) * (Fb / k + H), ideal = Math.sqrt(((h - 1) * Fb) / H); if (ideal < 4 || ideal > 60 || Math.abs(ideal - Math.round(ideal)) < 0.02) return null;
      const lo = Math.floor(ideal), k = time(lo) < time(lo + 1) ? lo : lo + 1; if (Math.abs(time(lo) - time(lo + 1)) < 1e-6) return null;
      return N(`A file of ${n(Fb)} bytes crosses ${h} links of equal rate. Each router receives a whole packet before sending it on. The file is cut into $k$ equal packets, each given a ${H}-byte header (sizes need not be whole bytes). Ignore propagation. Which whole number $k$ delivers the last bit soonest?`, k, [`The last bit arrives after $(k + ${h - 1})$ packet times, and a packet is $${Fb}/k + ${H}$ bytes.`, `So the time is proportional to $(k + ${h - 1})(${Fb}/k + ${H}) = ${H}k + ${(h - 1) * Fb}/k + \\text{constant}$.`, `The two terms that vary pull opposite ways, and their sum is least when they are equal: $k = \\sqrt{${(h - 1) * Fb}/${H}} = ${round(ideal, 2)}$.`, `Try the whole numbers either side: $k = ${lo}$ gives ${n(time(lo), 1)} and $k = ${lo + 1}$ gives ${n(time(lo + 1), 1)}.`, `So $k = ${k}$. More packets overlap better on the links, and fewer waste less on headers.`]);
    }]],
  },
  skills: [
    sk('layer-fault', 'Which layer broke',
      [1150, 60, (r) => {
        const root = pick(r, ORDER), s = scene(r, root), rows = shuffle(r, ORDER.map((c) => [s.cmd[c], s.out[c]])), bad = ORDER.filter((c) => !s.ok[c]);
        return P(r, `A laptop cannot load https://${s.name}/. Its gateway is ${s.gw} and its DNS resolver is out on the internet. These checks were run on it, in no particular order, with nothing cached. Which single fault explains every result?`, ROOT[root], ORDER.filter((c) => c !== root).map((c) => ROOT[c]),
          ['Put the checks in order from the bottom of the stack: link, gateway, outside address, name lookup, port, page.', `The lowest one that fails is "${s.cmd[root]}", which printed "${s.out[root]}".`, bad.length > 1 ? `The other ${bad.length - 1} failure${bad.length > 2 ? 's' : ''} all depend on it, so one fault is enough.` : 'Everything beneath it works, so the fault is at the very top.', `${ROOT[root]}.`], { show: tab(['Check', 'Result'], rows) });
      }],
      [1550, 100, (r) => {
        const root = pick(r, ORDER), base = scene(r, root), cand = ORDER.filter((c) => c !== root && !base.ok[c]);
        const faults = cand.map((c) => { const why = c === 'http' ? (base.ok.dns ? 'curl needs a TCP connection to port 443, and the line before shows there is none.' : 'curl has to resolve the name first, and the lookup failed.') : c === 'gw' ? WHY.gw : c === 'ip' && !base.ok.gw ? WHY.ip : c === 'dns' ? WHY.dns : c === 'port' ? WHY.port : null; if (!why) return null; const passed = { gw: '3 sent, 3 received', ip: '3 sent, 3 received', dns: `answer ${base.addr}`, port: 'succeeded', http: '200 OK' }[c]; return { at: ORDER.indexOf(c), line: `${base.cmd[c]}: ${passed}`, why, others: c === 'gw' ? [] : sample(r, ['A link that is up guarantees that the gateway answers.', 'A name lookup cannot fail when the server answers ping.', 'A refused connection means the route to the server is broken.'], 2) }; }).filter(Boolean);
        return X(r, `Six checks were run on one laptop, one after another. One fault was present throughout and nothing was cached. The gateway is ${base.gw}; the resolver is on the internet.`, ORDER.map((c) => `${base.cmd[c]}: ${base.out[c]}`), faults,
          ['A link that is up guarantees that the gateway answers.', 'A name lookup cannot fail when the server answers ping.', 'A refused connection means the route to the server is broken.'], [`The lowest failing check is "${base.cmd[root]}", and every later failure depends on it.`, `${ROOT[root]}.`]);
      }]),
    sk('peer-or-interface', 'Protocol or interface',
      [1100, 45, (r) => {
        const kinds = shuffle(r, [1, 0, ...range(1, 3).map(() => (r() < 0.5 ? 1 : 0))]), lines = kinds.map((k) => claim(r, k)); if (lines.includes(null) || new Set(lines).size < 5) return null; const ans = kinds.map((k, i) => (k ? 'ABCDE'[i] : '')).filter(Boolean);
        return T('A protocol is an agreement between the same layer on two machines. An interface is how one layer hands work to its neighbour on the same machine. Which of these lines describe a protocol? Give the letters in order.', ans.join(' '), 'letters, like A C E', ['Ask of each line: are both parties the same layer on different machines, or neighbouring layers on one machine?', ...kinds.map((k, i) => `${'ABCDE'[i]}: ${k ? 'two machines, one layer, so a protocol' : 'one machine, two layers, so an interface'}.`)].slice(0, 6), { show: tab(['', 'Statement'], lines.map((l, i) => ['ABCDE'[i], l])) });
      }]),
    sk('layer-jobs', 'Whose job is it',
      [1050, 40, (r) => {
        const jobs = sample(r, JOBS(r), 5); if (new Set(jobs.map((j) => j[1])).size < 3) return null;
        return T('Give the OSI layer number that does each job, in order A to E. Physical is 1, data link 2, network 3, transport 4 and application 7.', jobs.map((j) => j[1]).join(' '), 'five numbers, like 3 4 2 1 7', ['Link thinks one hop ahead, network thinks about the whole journey, transport about the two ends, and the application about meaning.', ...jobs.map((j, i) => `${'ABCDE'[i]}: layer ${j[1]}, ${['', 'physical: signals and bits', 'data link: one hop, MAC addresses, frame checks', 'network: IP addresses and routing', 'transport: ports, order and reliability between two ends', '', '', 'application: what the bytes mean'][j[1]]}.`)], { show: tab(['', 'Job'], jobs.map((j, i) => ['ABCDE'[i], j[0]])) });
      }]),
    sk('hourglass', 'The narrow waist',
      [1100, 45, (r) => {
        const L = int(r, 3, 30), A = int(r, 4, 99);
        return F(`There are ${L} kinds of link and ${A} applications. With no common middle layer, every application has to be adapted to every kind of link. With one agreed middle layer, each kind of link carries it and each application runs on it. How many adaptations does each design need? And how many more does each need when one new kind of link arrives?`, [['No waist', L * A], ['One waist', L + A], ['New link, no waist', A], ['New link, waist', 1]],
          [`Without a waist every pair needs its own work: $${L} \\times ${A} = ${L * A}$.`, `With a waist each thing meets it once: $${L} + ${A} = ${L + A}$.`, `A new kind of link must be taught to all ${A} applications, or to the waist alone.`, 'That is the hourglass: the middle is the one thing everybody shares, so it is kept as small as possible.']);
      }],
      [1450, 80, (r) => {
        const H = 100 * int(r, 5, 90), R = 10 * int(r, 3, 40), k = int(r, 20, 400), j = int(r, 2, 30); if (k > H) return null;
        return F(`A network has ${n(H)} hosts and ${R} routers. How many machines must change for each? (1) A new chat protocol used by ${k} of the hosts. (2) A new kind of cable on ${j} of the links, each joining its own two machines. (3) A new version of IP, in full use everywhere. (4) A new congestion controller in TCP, tried between two hosts.`, [['Chat', k], ['Cable', 2 * j], ['New IP', H + R], ['New TCP', 2]],
          [`Applications live only in the hosts that use them: ${k}.`, `A link technology matters only to the two ends of each link: $2 \\times ${j} = ${2 * j}$.`, `IP is the waist. Every host and every router speaks it: $${H} + ${R} = ${n(H + R)}$.`, 'TCP lives at the two ends only, so two consenting hosts can change it and the routers never notice. This is the end-to-end principle at work.']);
      }]),
    sk('read-capture', 'One line of a capture',
      [1300, 70, (r) => {
        const a = `192.168.1.${int(r, 2, 99)}`, b = `192.168.1.${int(r, 100, 250)}`, sp = int(r, 49152, 60999), dp = pick(r, [22, 25, 80, 443, 8080]), s0 = int(r, 1, 9000), len = int(r, 6, 1400), opt = pick(r, [0, 12]), toServer = r() < 0.6, m = (x) => `${x}${x}:${x}${x}:${x}${x}:${x}${x}:${x}${x}:${x}${x}`, [ma, mb] = sample(r, ['a', 'b', 'c', 'd', 'e'], 2).map(m);
        const lines = [`${toServer ? ma : mb} > ${toServer ? mb : ma}`, '  ethertype IPv4 (0x0800)', `${toServer ? a : b} > ${toServer ? b : a}:`, '  ttl 64, proto TCP (6)', `${toServer ? `${a}.${sp} > ${b}.${dp}` : `${b}.${dp} > ${a}.${sp}`}:`, `  Flags [P.], seq ${s0}:${s0 + len}, ack 1`, `  options ${opt ? '[nop,nop,TS]' : '[]'}`];
        return F(`tcpdump printed this for one frame. The Ethernet header is 14 bytes with a 4-byte check sequence after the data, the IPv4 header is 20 bytes, and the TCP header is 20 bytes, or 32 when it carries the timestamp option (TS). How many bytes of application data does it carry? How long is the whole frame? Which port number is the server's?`, [['Data', len, 0, 'bytes'], ['Frame', len + 58 + opt, 0, 'bytes'], ['Server port', dp]],
          [`The sequence numbers run from ${s0} up to, but not including, ${s0 + len}: ${len} bytes of data.`, `Wrap it: $${len} + ${20 + opt} + 20 + 14 + 4 = ${len + 58 + opt}$ bytes.`, `A service listens on a fixed, well-known port, and a client is given a high temporary one. So the server is ${dp}, and this frame is going ${toServer ? 'to' : 'from'} it.`, 'The three lines are three scopes: MAC addresses for this hop, IP addresses for the whole journey, ports for the two programs.'], { show: code(lines) });
      }]),
    sk('end-to-end', 'The end-to-end argument',
      [1300, 70, (r) => {
        const h = int(r, 3, 6), ev = range(1, 20).map(() => mishap(r, h)).filter((x, i, a) => a.findIndex((y) => y[0] === x[0]) === i).slice(0, 5); if (ev.length < 5) return null; const link = ev.filter((x) => x[1]).length, ends = ev.filter((x) => x[2]).length; if (link === ends) return null;
        return F(`A file goes from A to B through routers R1 to R${h}. Every link checks each frame with a CRC and resends bad ones. A also sends a checksum of the file as it read it, and B checks it against the file it wrote and read back. How many of these faults do the link checks catch? How many does the end-to-end check catch?`, [['Link checks', link], ['End to end', ends]],
          ['A link CRC is made by one sender and checked by the next receiver, so it sees only damage done on the wire between them.', `That is ${link} of the five. Damage done inside a machine happens before the next CRC is made, so the CRC is made over the damaged bytes.`, `The end-to-end check compares what A read with what B stored, so it catches damage anywhere between those two moments: ${ends} of the five.`, ends < 5 ? 'A file that was already wrong when A read it gives a matching checksum. No check can find damage done before it was made.' : 'So the link checks are a speed-up at best, and the end-to-end check is the one that correctness rests on.'], { show: tab(['Fault'], ev.map((x) => [x[0]])) });
      }],
      [1650, 110, (r) => {
        const a = int(r, 1, 3), b = int(r, 1, 3), p1 = pick(r, [5, 10, 20]), p2 = pick(r, [1, 2, 4, 5].filter((x) => x < p1)), S = 10 * int(r, 2, 30), q = (1 - p1 / 100) ** a * (1 - p2 / 100) ** b, silent = 100 * (1 - q), secs = S / q;
        return F(`A file crosses ${a} old router${a > 1 ? 's' : ''} and ${b} new. Links are perfect, but each old router damages the file in memory with probability ${p1 / 100}, each new one with ${p2 / 100}. What percentage arrive silently wrong (1 decimal place)? With an end-to-end check and full resends, a send taking ${S} s, what is the mean time to a good copy (nearest second)?`, [['Silently wrong', silent, 0.06, '%'], ['Average time', secs, 0.6, 's']],
          [`A file is intact only if every router leaves it alone: $${1 - p1 / 100}^{${a}} \\times ${1 - p2 / 100}^{${b}} = ${round(q, 4)}$.`, `So $${round(silent, 1)}\\%$ arrive wrong, and no link check notices: each CRC was made after the damage.`, `With the end-to-end check each send succeeds with probability ${round(q, 4)}, so the number of sends is geometric with mean $1/${round(q, 4)} = ${round(1 / q, 3)}$.`, `$${S} \\times ${round(1 / q, 3)} = ${round(secs, 0)}$ s. The check at the ends turns silent damage into a known cost.`]);
      }]),
  ],
};
