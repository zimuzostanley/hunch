// Chapter 7: reading a frame header, finding out why a link is slow, and following a tag across a trunk.
import { int, pick, round, sample, shuffle } from '../kit.js';
import { n, F, P, X, hex, tab, code, sk } from './lib.js';

const pair = (r, first) => [first, ...Array.from({ length: 5 }, () => int(r, 0, 255))].map((b) => hex(b, 2)).join(' ');
const TO = { all: 'To every station', one: 'To one station', group: 'To a group of stations' };
const CAUSE = {
  duplex: 'The two ends disagree about duplex: set both to negotiate',
  cable: 'A damaged cable or connector is corrupting frames',
  speed: 'The link has settled on a lower speed than expected',
  long: 'Tagged frames are longer than this port allows',
  full: 'The address table is full, so the switch floods like a hub',
};

export default {
  n: 7,
  film: { 'wire-efficiency': '7.2', vlans: '7', 'frame-header': '7.2', 'phy-names': '7.2', 'slow-link': '7.1', 'vlan-path': '7' },
  more: {
    'wire-efficiency': [[1800, 120, (r) => {
      const e = int(r, 600, 995) / 10, R = pick(r, [1, 10, 25, 40, 100]), p = Math.ceil((38 * e) / (100 - e) - 1e-9), fps = (R * 1e9) / 8 / (p + 38); if (p < 46 || p > 9000) return null;
      return F(`An untagged Ethernet frame spends 18 bytes on header and check sequence and 20 byte-times on preamble and gap. What is the smallest payload, in whole bytes, for which at least ${e}% of the time on the wire is payload? At ${R} Gbps, how many frames of that size fit in a second, to the nearest whole number?`, [['Payload', p, 0, 'bytes'], ['Frames a second', fps, 0.6]],
        [`A payload of $p$ bytes takes $p + 38$ byte-times, so the share is $p/(p + 38)$.`, `$p/(p+38) \\ge ${round(e / 100, 4)}$ gives $p \\ge 38 \\times ${e} / ${round(100 - e, 1)} = ${round((38 * e) / (100 - e), 1)}$, so ${n(p)} bytes.`, `Each frame takes $${p} + 38 = ${n(p + 38)}$ byte-times. $${R} \\times 10^9 / 8 / ${p + 38} = ${n(Math.round(fps))}$ frames a second.`, 'The fixed 38 bytes matter less and less. That is the whole case for large frames.']);
    }]],
  },
  skills: [
    sk('frame-header', 'The first fourteen bytes',
      [1300, 60, (r) => {
        const len = int(r, 46, 1500), WHAT = { '0800': 'an IPv4 packet', '86dd': 'an IPv6 packet', '0806': 'an ARP message', 8100: 'a frame with a VLAN tag', [hex(len)]: `an older-style frame with ${n(len)} bytes of payload` }, type = pick(r, Object.keys(WHAT)), say = (t, w) => `${TO[t]}: ${WHAT[w]}`;
        // Addresses that such a frame could really have: IPv6 has no broadcast, ARP no groups, and each kind of group its own prefix.
        const to = pick(r, type === '86dd' ? ['one', 'group'] : type === '0806' ? ['all', 'one'] : ['all', 'one', 'one', 'group']), v4 = `01 00 5e ${hex(int(r, 0, 127), 2)} ${hex(int(r, 0, 255), 2)} ${hex(int(r, 1, 255), 2)}`, v6 = `33 33 ${hex(int(r, 0, 255), 2)} ${hex(int(r, 0, 255), 2)} ${hex(int(r, 0, 255), 2)} ${hex(int(r, 1, 255), 2)}`;
        const dst = to === 'all' ? 'ff ff ff ff ff ff' : to === 'one' ? pair(r, 2 * int(r, 0, 127)) : type === '0800' ? v4 : type === '86dd' ? v6 : type === '8100' ? pick(r, [v4, v6]) : `01 80 c2 00 00 ${pick(r, ['14', '15'])}`;
        const wrongs = shuffle(r, [...Object.keys(TO).filter((t) => t !== to).map((t) => say(t, type)), ...Object.keys(WHAT).filter((w) => w !== type).map((w) => say(to, w))]).slice(0, 3);
        return P(r, 'A capture shows the first 14 bytes of an Ethernet frame, after the preamble. Who exactly is it for, and what does it carry?', say(to, type), wrongs,
          [`Bytes 1 to 6 are the destination. ${to === 'all' ? 'All ones is the broadcast address.' : `The first byte is ${dst.slice(0, 2)}: its lowest bit is ${to === 'one' ? '0, so this is one station' : '1, so this is a group'}.`}`, 'Bytes 7 to 12 are the sender.', `Bytes 13 and 14 are ${type.slice(0, 2)} ${type.slice(2)}, which is ${n(parseInt(type, 16))}. ${parseInt(type, 16) <= 1500 ? 'A value of 1,500 or less is a length.' : 'A value of 1,536 or more names what is inside.'}`, `${say(to, type)}.`], { show: code([`${dst} ${pair(r, 2 * int(r, 0, 127))}`, `${type.slice(0, 2)} ${type.slice(2)}`]) });
      }],
      [1500, 80, (r) => {
        const vals = shuffle(r, [0x0800, 0x0800, 0x86dd, 0x0806, 0x8100, 0x8100, 0x05dc, 0x0600, 0x0400, int(r, 46, 1500), int(r, 46, 1500), int(r, 46, 255)]).slice(0, 7), rows = vals.map((x, i) => [i + 1, `${hex(x).slice(0, 2)} ${hex(x).slice(2)}`]);
        const len = vals.filter((x) => x <= 1500).length, v4 = vals.filter((x) => x === 0x0800).length, tag = vals.filter((x) => x === 0x8100).length;
        return F('Here are bytes 13 and 14 of seven Ethernet frames, in hex. In how many frames is the field a length and not a type? How many carry IPv4 directly? How many have a VLAN tag?', [['Lengths', len], ['IPv4', v4], ['Tagged', tag]],
          ['There is no flag. A value up to 1,500 (05 dc) is a length, and one from 1,536 (06 00) up is a type.', `Lengths: ${len}. Anything beginning 00 to 04 is a length, and 05 dc is exactly 1,500.`, `08 00 is IPv4: ${v4}. 81 00 says a tag follows, with the real type four bytes on: ${tag}.`], { show: tab(['Frame', 'Bytes 13 and 14'], rows) });
      }]),
    sk('phy-names', 'Decoding the names',
      [1150, 40, (r) => {
        const STD = [['10BASE-T', '10 Mbps', 'twisted-pair copper', 100], ['100BASE-TX', '100 Mbps', 'twisted-pair copper', 100], ['1000BASE-T', '1 Gbps', 'twisted-pair copper', 100], ['1000BASE-SX', '1 Gbps', 'multimode fibre', 550], ['10GBASE-T', '10 Gbps', 'twisted-pair copper', 100], ['10GBASE-SR', '10 Gbps', 'multimode fibre', 300], ['40GBASE-CR4', '40 Gbps', 'twinax copper', 7]];
        const s = pick(r, STD), d = int(r, 1, s[3]), near = STD.filter((x) => x !== s).sort((a, b) => (b[1] === s[1]) + (b[2] === s[2]) - (a[1] === s[1]) - (a[2] === s[2]));
        return P(r, `A link has to run at ${s[1]} over ${d} m of ${s[2]}, in a building with ${int(r, 2, 60)} such links. Which Ethernet standard is that?`, s[0], near.slice(0, 3).map((x) => x[0]),
          ['The name is speed, then BASE, then a code for the medium.', `${s[1]} is written ${s[0].split('BASE')[0]}${s[0].startsWith('1000') ? ', in megabits' : ''}.`, s[2].startsWith('twisted') ? 'T is for twisted pair.' : s[2].startsWith('multi') ? 'S is for short-wavelength light, which runs in multimode fibre.' : 'C is for twinax copper, and the 4 counts four lanes of 10 Gbps.', `${s[0]}.`]);
      }]),
    sk('slow-link', 'A link that is up but slow',
      [1550, 80, (r) => {
        const c = pick(r, Object.keys(CAUSE)), big = int(r, 300, 90000), few = () => int(r, 0, 3), used = int(r, 40, 900);
        const rows = [['Speed and duplex, this end', c === 'duplex' ? '100 Mbps, half' : c === 'speed' ? '100 Mbps, full' : '1 Gbps, full'], ['Speed and duplex, far end', c === 'duplex' ? '100 Mbps, full (fixed)' : c === 'speed' ? '100 Mbps, full' : '1 Gbps, full'], ['Late collisions', c === 'duplex' ? n(big) : 0], ['Frames with a bad check sequence', c === 'duplex' ? n(int(r, 100, 9000)) : c === 'cable' ? n(big) : few()], ['Frames dropped as too long', c === 'long' ? n(big) : 0], ['Address table entries', c === 'full' ? '16,000 of 16,000' : `${used} of 16,000`], ['Frames forwarded', n(int(r, 100000, 9000000))]];
        return P(r, `Both ends of a link are gigabit devices. The link is up and pings succeed, but large transfers are far slower than they should be. The switch port reports the figures shown. What is the most likely cause?`, CAUSE[c], sample(r, Object.values(CAUSE).filter((x) => x !== CAUSE[c] && !(c === 'duplex' && x === CAUSE.speed)), 3),
          [c === 'duplex' ? 'Collisions on a link between two devices mean one end is running half duplex. A collision is late when it comes after the first 64 bytes, which a proper shared cable never allows.' : c === 'cable' ? 'Both ends agree on speed and duplex and there are no collisions, yet frames arrive with a bad check sequence. The bits are being damaged on the way.' : c === 'speed' ? 'Nothing is being lost or damaged. The two gigabit devices have simply agreed on 100 Mbps, usually because the cable has too few good pairs.' : c === 'long' ? 'A full frame with a 4-byte tag is 1,522 bytes. A port that enforces the old 1,518 limit drops exactly the full-size frames, so pings pass and bulk transfers stall.' : 'With no room to learn addresses, the switch cannot tell where a destination is, so it sends frames out of every port.', c === 'duplex' ? 'The full-duplex end sends whenever it likes. The half-duplex end sees that as a collision in the middle of its own frame.' : 'The other counters are at rest.', `${CAUSE[c]}.`], { show: tab(['Reading', 'Value'], rows) });
      }],
      [1900, 150, (r) => {
        const L = int(r, 200, 1518), lam = 100 * int(r, 2, 90), T = (L * 8) / 1e8, hit = 100 * (1 - Math.exp(-lam * T)), none = Math.exp((-lam * 512) / 1e8), late = (100 * (none - Math.exp(-lam * T))) / (1 - Math.exp(-lam * T));
        return F(`On a 100 Mbps link with a duplex mismatch, the full-duplex end starts frames at random moments, ${n(lam)} a second on average. The half-duplex end starts a ${n(L)}-byte frame on an idle line. What is the chance it is hit before it ends? If it is, what is the chance the first hit comes after byte 64: a late collision? Give 1 decimal place.`, [['Hit', hit, 0.06, '%'], ['Late, if hit', late, 0.06, '%']],
          [`The frame lasts $${L} \\times 8 / 10^8$ s $= ${round(T * 1e6, 1)}$ µs.`, `Random starts at ${n(lam)} a second: the chance of none in that time is $e^{-${round(lam * T, 4)}} = ${round(Math.exp(-lam * T), 4)}$, so a hit has chance ${round(hit, 1)}%.`, `Late means no start in the first 64 bytes, which last 5.12 µs, and then a hit. No start so early has chance $e^{-${round(lam * 5.12e-6, 5)}} = ${round(none, 4)}$.`, `So a late hit has chance $${round(none, 4)} - ${round(Math.exp(-lam * T), 4)}$. As a share of all hits that is ${round(late, 1)}%. The first hit leans slightly towards the start of the frame, because a second one never counts.`, 'Small frames such as pings mostly escape. Large frames are hit often and nearly always late, when the sender no longer retries. That is the signature: pings fine, transfers dreadful.']);
      }]),
    sk('vlan-path', 'A tag across a trunk',
      [1300, 60, (r) => {
        const D = int(r, 2, 12), h = int(r, 3, 120), nat = r() < 0.5;
        return F(`A stack of switches, working as one, serves ${D} departments, each in its own VLAN with ${h} hosts on access ports. A router joins them by one trunk port${nat ? ', and one department\'s VLAN is the trunk\'s native VLAN' : ', whose native VLAN is used by no department'}. How many broadcast domains do the departments make? How many ports are in use? How many VLANs cross the trunk with a tag?`, [['Broadcast domains', D], ['Ports', D * h + 1], ['Tagged VLANs', nat ? D - 1 : D]],
          ['Each VLAN is its own broadcast domain, and the router keeps them apart.', `$${D} \\times ${h}$ access ports and one trunk: ${D * h + 1}.`, nat ? `Frames of the native VLAN cross the trunk without a tag, so ${D - 1} are tagged.` : `No department uses the native VLAN, so all ${D} are tagged.`]);
      }],
      [1700, 110, (r) => {
        const v = int(r, 2, 400), nat = pick(r, [1, 1, 99, 999].filter((x) => x !== v)), S = int(r, 64, 1400);
        const lines = [`The host knows nothing about VLANs and sends an ordinary untagged frame of ${n(S)} bytes.`, `Switch X receives it on an access port in VLAN ${v}. It floods the frame to its other ports in VLAN ${v} and to the trunk.`, `On the trunk the frame has a 4-byte tag after the source address, giving VLAN ${v}, so it is ${n(S + 4)} bytes long.`, `Switch Y reads the tag and floods the frame only to its own ports in VLAN ${v}.`, `Y takes the tag off first, so each of those hosts receives the original untagged frame of ${n(S)} bytes.`];
        return X(r, `Switches X and Y are joined by a trunk whose native VLAN is ${nat}. A host on X, in VLAN ${v}, sends a broadcast of ${n(S)} bytes. It reaches every host in VLAN ${v} on both switches and nobody else.`, lines, [
          { at: 0, line: `The host adds a tag for VLAN ${v} and sends a frame of ${n(S + 4)} bytes.`, why: 'A host on an access port sends ordinary frames. The switch port, not the host, decides the VLAN.' },
          { at: 1, line: `Switch X receives it on an access port in VLAN ${v}. It floods the frame to all of its other ports and to the trunk.`, why: `A broadcast is flooded only within its own VLAN. Ports in other VLANs never see it.` },
          { at: 2, line: `On the trunk the frame travels without a tag, since the trunk already knows its native VLAN is ${nat}.`, why: `Only frames of the native VLAN, ${nat}, cross untagged. This frame is in VLAN ${v}, so without a tag Y would put it in VLAN ${nat}.` },
          { at: 2, line: `On the trunk the frame has a 4-byte tag after the source address, giving VLAN ${v}, so it is still ${n(S)} bytes long.`, why: 'The tag is four more bytes inside the frame, which is why a full tagged frame is 1,522 bytes and not 1,518.' },
          { at: 3, line: `Switch Y reads the tag and floods the frame to every access port it has.`, why: `The tag is there so that Y can keep the frame inside VLAN ${v}.`, others: ['A broadcast cannot cross a trunk at all.', 'The tag replaces the source address.'] },
          { at: 4, line: `Y leaves the tag on, so each of those hosts receives a tagged frame of ${n(S + 4)} bytes.`, why: 'Tags live only on trunks. An access port delivers the frame as the sender wrote it.' },
        ], ['A broadcast cannot cross a trunk at all.', 'The tag replaces the source address.'], ['Untagged in, tagged across the trunk, untagged out.', `The frame grows from ${n(S)} to ${n(S + 4)} bytes only between the two switches.`], { data: { v, nat, S } });
      }]),
  ],
};
