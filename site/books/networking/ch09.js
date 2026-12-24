// Chapter 9: reading ARP on the wire, diagnosing a broken neighbour table, and what a forged answer does.
import { int, pick, sample, shuffle } from '../kit.js';
import { n, N, P, X, O, hex, code, sk } from './lib.js';

const mac = (r) => `52:54:00:${hex(int(r, 0, 255), 2)}:${hex(int(r, 0, 255), 2)}:${hex(int(r, 1, 255), 2)}`;
const KIND = { ask: 'A question to everyone: who has this address?', tell: 'A true answer, sent to the one host that asked', self: 'A host announcing its own address, unasked', lie: 'An answer that contradicts the records: a forgery' };
const FAULT = {
  spoof: 'Another machine is answering for the gateway: a forged ARP reply',
  twin: 'Two machines have been given the same IP address',
  stale: 'The service moved to a standby that never announced itself',
  mask: 'This host has too wide a subnet mask, so it asks for a far host on its own link',
};
const NDP = [
  ['135', (a, t) => `from :: to the solicited-node group of ${t}, with target ${t}`, 'A host checking that nobody else already uses the address it wants'],
  ['135', (a, t) => `from ${a} to the solicited-node group of ${t}, with target ${t}`, 'A host asking for the hardware address of a neighbour'],
  ['136', (a, t) => `from ${t} to ${a}, with target ${t} and a link-layer address option`, 'A neighbour answering with its hardware address'],
  ['133', (a) => `from ${a} to ff02::2, the all-routers group`, 'A host asking any router on the link to announce itself'],
  ['134', (a, t, rt) => `from ${rt} to ff02::1, the all-nodes group, with a prefix option`, 'A router announcing the prefix, from which hosts build their own addresses'],
  ['137', (a, t, rt) => `from ${rt} to ${a}, naming ${t}`, 'A router telling a host of a better first hop'],
];

export default {
  n: 9,
  film: { 'arp-target': '9', 'solicited-node': '9.2','arp-on-the-wire': '9', 'cold-send': '9', 'neighbour-faults': '9.1', 'forged-answer': '9.1', 'ndp-messages': '9.3' },
  more: {
    'solicited-node': [[1950, 170, (r) => {
      const bits = int(r, 12, 32), p = int(r, 5, 95), groups = 2 ** bits; let none = 1, k = 1; while (1 - none < p / 100) { none *= 1 - k / groups; k++; }
      return N(`In IPv6 a neighbour solicitation wakes only the hosts in the target's multicast group. Suppose the low ${bits} bits of an address picked its group, and those bits were random. How many hosts must share a link before the chance that some two of them are in the same group reaches ${p}%? An answer within 1% counts.`, k,
        [`There are $2^{${bits}} = ${n(groups)}$ groups. This is the birthday problem.`, `With $k$ hosts the chance of no shared group is about $e^{-k^2 / (2 \\times ${groups})}$.`, `Set that to ${(1 - p / 100).toFixed(2)}: $k \\approx \\sqrt{2 \\times ${groups} \\times \\ln(1/${(1 - p / 100).toFixed(2)})} = ${n(Math.round(Math.sqrt(2 * groups * Math.log(1 / (1 - p / 100)))))}$.`, `Counting exactly gives ${n(k)}. Clashes begin near the square root of the number of groups, far sooner than the number of groups suggests.`, 'A clash costs little: one extra host is woken and ignores the message. An ARP broadcast wakes every host every time.'], { near: Math.max(1, 0.01 * k) });
    }]],
  },
  skills: [
    sk('arp-on-the-wire', 'An ARP message, field by field',
      [1400, 70, (r) => {
        const net = `192.168.${int(r, 0, 250)}`, ips = sample(r, Array.from({ length: 200 }, (_, i) => i + 2), 3).map((x) => `${net}.${x}`), macs = [mac(r), mac(r), mac(r), mac(r)], k = pick(r, ['ask', 'tell', 'self', 'lie']); if (new Set(macs).size < 4) return null;
        const rec = ips.map((ip, i) => `${ip}  is  ${macs[i]}`), s = k === 'lie' ? 2 : 0, t = 1, sha = k === 'lie' ? macs[3] : macs[s];
        const lines = k === 'ask' ? [`frame to  ff:ff:ff:ff:ff:ff`, 'op 1', `sender  ${ips[0]}`, `        ${macs[0]}`, `target  ${ips[1]}`, '        00:00:00:00:00:00'] : k === 'self' ? ['frame to  ff:ff:ff:ff:ff:ff', 'op 1', `sender  ${ips[0]}`, `        ${macs[0]}`, `target  ${ips[0]}`, '        00:00:00:00:00:00'] : [`frame to  ${macs[t]}`, 'op 2', `sender  ${ips[s]}`, `        ${sha}`, `target  ${ips[t]}`, `        ${macs[t]}`];
        return P(r, 'The switch keeps a record of which hardware address each IP address really has. One ARP message is captured. What is it?', KIND[k], Object.values(KIND).filter((x) => x !== KIND[k]),
          [`Operation ${k === 'ask' || k === 'self' ? '1 is a request, and it goes to the broadcast address' : '2 is a reply, and it goes to one host'}.`, k === 'self' ? 'Sender and target address are the same. Nobody was asked for: the host is telling everyone where it is, as it does when it starts up or takes over an address.' : k === 'ask' ? 'The target hardware address is all zeros because that is what the sender wants to know.' : `It claims that ${ips[s]} is at ${sha}. The records say ${macs[s]}.`, k === 'lie' ? 'The two differ. ARP itself has no way to check, which is why a switch that keeps records is needed.' : k === 'tell' ? 'They agree.' : 'A request names the sender truthfully here, so nothing contradicts the records.', KIND[k].replace(/([^?])$/, '$1.')], { show: code([...rec, '', ...lines]) });
      }]),
    sk('cold-send', 'The first packet to a far host',
      [1350, 70, (r) => {
        const net = `10.${int(r, 0, 250)}.${int(r, 0, 250)}`, a = `${net}.${int(r, 20, 250)}`, gw = `${net}.1`, far = `${pick(r, [93, 151, 172, 198, 203])}.${int(r, 1, 250)}.${int(r, 1, 250)}.${int(r, 1, 250)}`;
        return O(`Host ${a}/24 has just started and knows nothing about its neighbours. Its default gateway is ${gw}. A program on it connects to ${far}. Put what happens in order.`, [`IP builds a packet for ${far} and compares that address with its own network, ${net}.0/24. It is not on the link.`, `The host looks in its neighbour table for ${gw} and finds nothing, so it holds the packet back.`, `It broadcasts an ARP request: who has ${gw}?`, `The gateway answers with its hardware address, to this host alone.`, `The host sends the packet in a frame addressed to the gateway's hardware address. The IP destination is still ${far}.`, 'The gateway removes the frame, looks up the IP destination and builds a new frame for its own next hop.'],
          ['The mask is consulted before anything else: it decides whose hardware address is needed.', `A far destination is never asked for by ARP. The host needs the gateway, ${gw}.`, 'The packet waits while the question and answer cross the link.', 'The frame names the next hop. The packet inside names the final destination, and does not change.']);
      }]),
    sk('neighbour-faults', 'Reading a neighbour table',
      [1600, 90, (r) => {
        const k = pick(r, Object.keys(FAULT)), a = int(r, 0, 250), net = `10.${a}.${int(r, 0, 250)}`, gw = `${net}.1`, h = sample(r, Array.from({ length: 200 }, (_, i) => i + 10), 3).map((x) => `${net}.${x}`), m = [mac(r), mac(r), mac(r), mac(r)], far = `10.${a}.${int(r, 251, 254)}.${int(r, 2, 250)}`; if (new Set(m).size < 4) return null;
        const line = (ip, hw, st = 'REACHABLE') => `${ip.padEnd(15)} ${hw} ${st}`.slice(0, 46), fail = (ip) => `${ip.padEnd(15)} FAILED`;
        const show = k === 'spoof' ? [line(gw, m[1]), line(h[0], m[1]), line(h[1], m[2])] : k === 'twin' ? ['10:02:07', line(h[0], m[0]), '10:02:09', line(h[0], m[3]), '10:02:12', line(h[0], m[0])] : k === 'stale' ? [line(gw, m[0]), line(h[0], m[1]), line(h[1], m[2])] : [line(gw, m[0]), line(h[0], m[1]), fail(far)];
        const story = k === 'spoof' ? 'A user\'s traffic to the internet works, but a colleague suspects it is being read on the way.' : k === 'twin' ? `Connections from this host to ${h[0]} keep breaking. The table is printed three times, a few seconds apart.` : k === 'stale' ? `The service at ${h[0]} failed over to a standby machine ten seconds ago. A host that has just started up reaches it. This one, which was using it before, cannot.` : `This host, ${net}.${int(r, 2, 9)}, reaches everything except ${far}, which is on another floor behind the gateway ${gw}.`;
        return P(r, `${story} The neighbour table on the user's host is shown (address, hardware address, state). What is the most likely cause?`, FAULT[k], Object.values(FAULT).filter((x) => x !== FAULT[k]),
          [k === 'spoof' ? `The gateway ${gw} and the host ${h[0]} appear with the same hardware address. Two IP addresses on one card is possible, but for the gateway it is the mark of a forged reply.` : k === 'twin' ? `The same address, ${h[0]}, flips between two hardware addresses. Two machines are each answering for it in turn.` : k === 'stale' ? `The entry for ${h[0]} was made before the change and still names the machine that failed. The standby has a different card.` : `${far} is in the table at all, with no answer. The host asked for it by ARP, which it should never do for an address beyond the gateway.`, k === 'spoof' ? 'Frames meant for the gateway are going to that host, which passes them on.' : k === 'twin' ? 'Each answer overwrites the other, so frames reach whichever machine spoke last.' : k === 'stale' ? 'A gratuitous ARP from the standby would have corrected every table at once. Without it, each host waits for its own entry to expire.' : 'With the right mask it would see that the address is off the link and send the packet to the gateway.', `${FAULT[k]}.`], { show: code(show) });
      }]),
    sk('forged-answer', 'What a forged answer buys',
      [1750, 120, (r) => {
        const net = `192.168.${int(r, 0, 250)}`, a = `${net}.${int(r, 10, 250)}`, gw = `${net}.1`, mm = mac(r);
        const lines = ['An ARP reply carries no proof of who sent it, and most hosts accept one even if they asked nothing.', `M sends ${a} a reply saying that ${gw}, the gateway, is at M's own hardware address, ${mm}. Frames from ${a} to the internet now go to M.`, `That is one direction only. Packets coming back still go from the gateway straight to ${a}.`, `So M also sends the gateway a reply, saying that ${a} is at ${mm}.`, 'M passes every frame on to where it was really going, so neither side sees anything wrong.'];
        return X(r, `An attacker M is on the same link as the host ${a} and the gateway ${gw}. M can come to read both directions of the host's internet traffic.`, lines, [
          { at: 0, line: 'An ARP reply is accepted only by a host that has just asked the matching question, so M must wait for a request.', why: 'ARP keeps no record of what it asked. Many hosts update their table from any reply that arrives.' },
          { at: 1, line: `M sends ${a} a reply saying that ${a} is at M's own hardware address, ${mm}. Frames from ${a} to the internet now go to M.`, why: `To capture what the host sends, the host must be misled about the gateway, ${gw}, not about itself.` },
          { at: 1, line: `M sends ${a} a reply saying that ${gw}, the gateway, is at M's own hardware address, ${mm}. Packets from ${a} now carry M's IP address as their destination.`, why: 'ARP changes only the hardware address on the frame. The IP destination inside is untouched.' },
          { at: 2, line: `That already covers both directions, because the gateway learns from the frames M passes on.`, why: `The gateway's table still maps ${a} to its true hardware address, so replies go straight to the host.`, others: ['A switch never delivers a frame to a port that did not ask for it.', 'Encryption makes the position worthless.'] },
          { at: 3, line: `So M also sends the gateway a reply, saying that ${gw} is at ${mm}.`, why: `The gateway must be misled about the host: that ${a} is at M's address.` },
          { at: 4, line: 'M keeps every frame for itself, so neither side sees anything wrong.', why: 'If M kept the frames the connection would die and the attack would be noticed. It has to forward them.' },
        ], ['A switch never delivers a frame to a port that did not ask for it.', 'Encryption makes the position worthless.'], ['Two lies, one to each end, put M in the path both ways.', 'A switch that checks ARP against known bindings, or fixed entries for the gateway, stops it.']);
      }]),
    sk('ndp-messages', 'Neighbour discovery in IPv6',
      [1400, 60, (r) => {
        const pre = `2001:db8:${hex(int(r, 1, 0xffff), 1)}`, a = `${pre}::${hex(int(r, 1, 0xfff), 1)}`, t = `${pre}::${hex(int(r, 0x1000, 0xffff), 1)}`, [type, how, job] = pick(r, NDP), rt = `fe80::${hex(int(r, 1, 0xfff), 1)}`;
        return P(r, `A capture on an IPv6 link shows an ICMPv6 message of type ${type}, ${how(a, t, rt)}. What is going on?`, job, shuffle(r, NDP.map((x) => x[2]).filter((x) => x !== job)).slice(0, 3),
          ['133 and 134 are a host asking for routers and a router announcing itself. 135 and 136 are the question and answer that replace ARP. 137 is a redirect.', type === '135' ? 'A solicitation from the unspecified address :: comes from a host that has no address yet. It is asking about the address it hopes to use, and wants silence.' : type === '136' ? 'An advertisement goes straight back to the host that asked.' : type === '134' ? 'Sent to every node, it carries the prefix of the link.' : type === '133' ? 'It is addressed to routers only.' : 'Only a router sends it, and to one host.', `${job}.`]);
      }]),
  ],
};
