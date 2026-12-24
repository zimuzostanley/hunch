// Chapter 6: who may send, what a collision costs, and who cannot hear whom.
import { int, pick, round, sample, shuffle } from '../kit.js';
import { n, F, P, X, O, hex, bin, tab, sk } from './lib.js';

const mac = (r, first) => [first, ...Array.from({ length: 5 }, () => int(r, 0, 255))].map((b) => hex(b, 2)).join(':');
const KIND = { uni: 'One interface, with the address its maker gave it', local: 'One interface, with an address set by software', group: 'A group of interfaces', all: 'Every interface on the link' };
const kind = (first, all) => (all ? 'all' : first & 1 ? 'group' : first & 2 ? 'local' : 'uni');
const ORD = ['first', 'second', 'third'];
const hears = (a, b, range) => Math.abs(a - b) <= range;

export default {
  n: 6,
  film: { 'shared-cable': '6', 'random-access': '6.1', 'lan-domains': '6', 'mac-bits': '6.3', aloha: '6.1', 'carrier-sense': '6', 'collision-window': '6', 'hidden-station': '6.2' },
  more: {},
  skills: [
    sk('mac-bits', 'Two bits of a MAC address',
      [1200, 45, (r) => {
        const all = r() < 0.12, first = all ? 255 : int(r, 0, 255), m = all ? 'ff:ff:ff:ff:ff:ff' : mac(r, first), k = kind(first, all);
        return P(r, `A frame carries the destination address ${m}. Who exactly is it for?`, KIND[k], Object.values(KIND).filter((x) => x !== KIND[k]),
          [all ? 'All 48 bits are 1. That is the broadcast address.' : `The first byte is ${hex(first, 2)}, which is ${bin(first, 8)} in binary.`, ...(all ? [] : [`Its lowest bit is ${first & 1}: ${first & 1 ? 'a group address' : 'one interface'}.`, ...(first & 1 ? [] : [`The next bit up is ${(first >> 1) & 1}: ${first & 2 ? 'locally administered, made up by software' : 'universal, from the maker\'s block'}.`])]), `${KIND[k]}.`]);
      }],
      [1500, 80, (r) => {
        const own = mac(r, 4 * int(r, 0, 63)), rows = shuffle(r, [own, r() < 0.5 ? own : mac(r, 4 * int(r, 0, 63)), 'ff:ff:ff:ff:ff:ff', mac(r, pick(r, [0x01, 0x33, 0x01, 0x09])), mac(r, 4 * int(r, 0, 63) + 2), mac(r, int(r, 0, 255)), mac(r, int(r, 0, 255))]).map((d, i) => [i + 1, d]);
        const first = (d) => parseInt(d.slice(0, 2), 16), kept = rows.filter(([, d]) => d === own || d === 'ff:ff:ff:ff:ff:ff').length, grp = rows.filter(([, d]) => first(d) & 1).length, loc = rows.filter(([, d]) => !(first(d) & 1) && first(d) & 2).length;
        return F(`An interface with address ${own} is on a shared cable and sees these seven frames go by. It has joined no groups and is not in promiscuous mode. How many frames does it keep? How many of the seven are addressed to a group (broadcast included)? How many are for a single address that software made up?`, [['Kept', kept], ['Group', grp], ['Made up', loc]],
          ['It keeps frames for its own address and for the broadcast address. Everything else is received and dropped.', `That is ${kept}.`, `A group address has an odd first byte: ${grp} of them.`, `A made-up single address has a first byte whose low two bits are 10, so its second hex digit is 2, 6, a or e: ${loc}.`, 'The address is a filter. It does not stop the other stations seeing the frame.'], { show: tab(['Frame', 'Destination'], rows) });
      }]),
    sk('aloha', 'Sending without asking',
      [1400, 70, (r) => {
        const G = int(r, 50, 3000) / 1000, pure = 100 * G * Math.exp(-2 * G), slot = 100 * G * Math.exp(-G);
        return F(`Stations on an ALOHA channel together start ${G} frames per frame time, new ones and repeats, at random. A frame gets through only if no other frame overlaps it. What percentage of the channel carries good frames with pure ALOHA, and with slotted ALOHA? Give 1 decimal place.`, [['Pure', pure, 0.06, '%'], ['Slotted', slot, 0.06, '%']],
          [`Pure: any frame starting within one frame time either side is fatal, a window of 2. $S = Ge^{-2G} = ${G}e^{-${round(2 * G, 2)}} = ${round(pure / 100, 3)}$.`, `Slotted: only a frame in the same slot is fatal, a window of 1. $S = Ge^{-G} = ${round(slot / 100, 3)}$.`, G > 1 ? 'Both are past their peaks (at 0.5 and 1). Offering more load now gets less through.' : G > 0.5 ? 'Pure ALOHA is past its peak at 0.5. Slotted is still climbing towards its peak at 1.' : 'Both are below their peaks, at 0.5 and 1.']);
      }],
      [1900, 150, (r) => {
        const N = int(r, 3, 60), q = int(r, 2, 50) / 100, S = (p) => 100 * N * p * (1 - p) ** (N - 1); if (Math.abs(q - 1 / N) < 0.004) return null;
        return F(`${N} stations share a slotted channel and each always has a frame waiting. In each slot each sends with probability ${q}, independently. A slot is useful when exactly one sends. What percentage of slots are useful? If all change to the best probability, it is 1 in how many, and what percentage are useful then? Give 1 decimal place.`, [['Now', S(q), 0.06, '%'], ['Best: 1 in', N], ['Then', S(1 / N), 0.06, '%']],
          [`Exactly one of ${N} sends with probability $${N}p(1-p)^{${N - 1}}$. At $p = ${q}$ that is ${round(S(q), 1)}%.`, `Differentiate: $(1-p)^{${N - 2}}(1 - ${N}p) = 0$, so $p = 1/${N}$. On average one station speaks per slot.`, `Then $(1 - 1/${N})^{${N - 1}} = ${round(S(1 / N), 1)}\\%$.`, 'For many stations this tends to $1/e$, about 37%: the ceiling of slotted ALOHA. No choice of probability does better without listening first.']);
      }]),
    sk('carrier-sense', 'When listening first helps',
      [1500, 80, (r) => {
        const d = pick(r, [10 * int(r, 1, 50), 100 * int(r, 5, 50), 1000 * int(r, 6, 400)]), R = pick(r, [1, 10, 100, 1000]), L = pick(r, [64, 128, 256, 512, 1000, 1500]), prop = d / 200, frame = (L * 8) / R, a = prop / frame, eff = 100 / (1 + 5 * a);
        return F(`A shared channel is ${n(d)} m long and signals cross it at $2 \\times 10^8$ m/s. Stations send ${n(L)}-byte frames at ${n(R)} Mbps. Find the delay from end to end and the time to send one frame, both in µs. Then estimate the efficiency of CSMA/CD as $1/(1+5a)$, where $a$ is the first divided by the second (percentage, 1 decimal place).`, [['End to end', prop, 0, 'µs'], ['One frame', frame, 0, 'µs'], ['Efficiency', eff, 0.06, '%']],
          [`End to end: $${d} / (2 \\times 10^8)$ s $= ${n(prop)}$ µs.`, `One frame: $${L} \\times 8 / ${R}$ µs $= ${n(frame)}$ µs.`, `$a = ${round(a, 4)}$, so the efficiency is $1/(1 + ${round(5 * a, 4)}) = ${round(eff, 1)}\\%$.`, a > 1 ? 'A whole frame is on its way before anyone far off can hear it. Listening first tells you about the past, and is nearly useless.' : a < 0.02 ? 'The channel is tiny next to a frame. A station that listens hears the truth, and almost nothing is lost.' : 'The window in which a second station can start unheard is a real fraction of the frame.']);
      }],
      [1750, 110, (r) => {
        const rows = sample(r, [[int(r, 2, 20) * 10, 1000], [int(r, 5, 25) * 100, 10], [int(r, 1, 9) * 1000, 100], [int(r, 2, 40) * 10, 10], [int(r, 2, 9) * 10000, 1], [int(r, 2, 9) * 100, 1000], [int(r, 1, 5) * 100, 100]], 4).map(([d, R], i) => ['ABCD'[i], d, R, pick(r, [64, 256, 512, 1500])]);
        const a = rows.map(([, d, R, L]) => (d * R) / L), most = r() < 0.5, want = most ? Math.max(...a) : Math.min(...a), sorted = [...a].sort((x, y) => x - y); if (sorted.some((x, i) => i && x / sorted[i - 1] < 1.3)) return null;
        const win = rows[a.indexOf(want)];
        return P(r, `Four shared channels run CSMA/CD, each with frames of one size. Signals travel at the same speed in all of them. On which one is the share of capacity lost to collisions ${most ? 'largest' : 'smallest'}?`, `Channel ${win[0]}`, rows.filter((x) => x !== win).map((x) => `Channel ${x[0]}`),
          ['What matters is $a$: the time to cross the channel divided by the time to send a frame.', 'Crossing time grows with length. Frame time is size over rate. So $a$ is proportional to length times rate over size.', `Length × rate / size: ${rows.map((x, i) => `${x[0]} ${n(round(a[i], 1))}`).join(', ')}.`, `Channel ${win[0]} has the ${most ? 'largest' : 'smallest'} ratio, so it loses the ${most ? 'most' : 'least'}. A faster rate hurts in the same way as a longer cable.`], { show: tab(['Channel', 'Length (m)', 'Rate (Mbps)', 'Frame (bytes)'], rows) });
      }]),
    sk('collision-window', 'The round trip rule',
      [1350, 70, (r) => {
        const [a, c] = sample(r, [...'ABCDEFGHJK'], 2), nth = int(r, 0, 2), top = 2 ** (nth + 1) - 1, ka = int(r, 0, top - 1), kc = int(r, ka + 1, top), size = pick(r, [800, 1000, 1200, 1500]), slot = (k) => (k ? `waits ${k} slot${k > 1 ? 's' : ''} (${round(k * 51.2, 1)} µs), finds the cable idle and sends its frame again` : 'has no wait, finds the cable idle and sends its frame again');
        return O(`Stations ${a} and ${c} share a 10 Mbps cable and both have a ${n(size)}-byte frame ready. This is the ${ORD[nth]} collision in a row for this pair of frames. Put what happens in order.`, [`${a} and ${c} each find the cable idle and start to send.`, 'The two signals meet, and each station sees a signal on the cable that is not its own.', `Both stop, send a short jam, and draw a whole number of slots from 0 to ${top}: ${a} draws ${ka} and ${c} draws ${kc}.`, `${a} ${slot(ka)}.`, `${c}'s wait runs out, but it hears ${a}'s frame on the cable and holds back.`, `The cable falls idle and ${c} sends.`],
          ['A station cannot know about a collision before the other signal reaches it, so detection comes after both have started.', `After collision ${nth + 1} the range is 0 to $2^{${nth + 1}} - 1 = ${top}$.`, `${a} drew the smaller number, so it goes first. A ${n(size)}-byte frame lasts ${n(size * 0.8)} µs, far longer than ${c}'s wait of ${round(kc * 51.2, 1)} µs.`, `So ${c} is ready while ${a} is still sending, and carrier sense makes it wait.`]);
      }],
      [1800, 120, (r) => {
        const d = 200 * int(r, 1, 40), R = pick(r, [4, 8, 12, 16, 20, 40, 60, 80, 100, 200]), tau = d / 200, bits = (d / 100) * R, by = bits / 8;
        const lines = [`A signal crosses the cable in $${d} / (2 \\times 10^8)$ s, which is ${tau} µs.`, `In the worst case B starts just before A's signal arrives, so the two signals collide beside B about ${tau} µs after A began.`, `The damaged signal has to travel back to A, so A learns of the collision about ${2 * tau} µs after it began.`, `A connects the collision with its own frame only if it is still sending, so a frame must last at least ${2 * tau} µs.`, `At ${R} Mbps, ${2 * tau} µs is ${n(bits)} bits, which is ${n(by)} bytes.`];
        return X(r, `On a ${n(d)} m shared cable at ${R} Mbps, with signals at $2 \\times 10^8$ m/s, CSMA/CD needs frames of at least ${n(by)} bytes.`, lines, [
          { at: 0, line: `A signal crosses the cable in $${d} / (2 \\times 10^8)$ s, which is ${tau * 10} µs.`, why: `$${d} / (2 \\times 10^8)$ s is ${tau} µs. Light in cable covers 200 m each microsecond.` },
          { at: 1, line: `In the worst case B starts at the same moment as A, so the two signals collide beside B about ${tau} µs after A began.`, why: 'If both start together the signals meet in the middle. The worst case is B starting just before A\'s signal reaches it.' },
          { at: 2, line: `The damaged signal is seen by A at once, so A learns of the collision about ${tau} µs after it began.`, why: 'News of the collision travels no faster than the signal did. It needs another crossing to get back.' },
          { at: 3, line: `A connects the collision with its own frame only if it has finished sending, so a frame must last at most ${2 * tau} µs.`, why: 'A station that has finished sending is no longer comparing the cable with its own signal. It must still be sending.' },
          { at: 4, line: `At ${R} Mbps, ${2 * tau} µs is ${n(bits / 8)} bits, which is ${n(by)} bytes.`, why: `Megabits per second times microseconds gives bits: ${n(bits)} of them. Dividing by 8 then gives bytes.` },
        ], ['The jam signal doubles the time needed.', 'The round trip should be measured in the middle of the cable.'], [`One crossing is ${tau} µs and the worst case needs two.`, `$${2 * tau} \\times ${R} = ${n(bits)}$ bits $= ${n(by)}$ bytes. Raise the rate tenfold and the smallest frame grows tenfold, unless the cable shrinks.`], { data: { d, R } });
      }]),
    sk('hidden-station', 'The station you cannot hear',
      [1500, 80, (r) => {
        const range = 10 * int(r, 4, 12), a = -int(r, Math.ceil(range * 0.5), range - 2), hid = r() < 0.8, spots = shuffle(r, [hid ? int(r, range + a + 1, range - 1) : int(r, a + 3, Math.min(-1, range + a - 1)), int(r, a + 2, Math.min(-2, a + range - 2)), int(r, range + 3, 2 * range), int(r, a - range + 2, a - 2)]);
        if (new Set(spots).size < 4) return null; const names = ['B', 'C', 'D', 'E'], rows = [['A', a], ['P', 0], ...spots.map((x, i) => [names[i], x])], bad = rows.slice(2).filter(([, x]) => !hears(x, a, range) && hears(x, 0, range)); if (bad.length > 1 || (hid && !bad.length)) return null;
        const right = bad.length ? `Station ${bad[0][0]}` : 'None of them';
        return P(r, `Radio stations stand along a road at the positions shown, in metres. Each can be heard up to ${range} m away. A is sending a long frame to the access point P. Every station listens before it sends. Which station could still wreck A's frame at P?`, right, bad.length ? [...sample(r, names.filter((x) => x !== bad[0][0]), 2).map((x) => `Station ${x}`), 'None of them'] : sample(r, names, 3).map((x) => `Station ${x}`),
          ['To do damage a station must reach P, so it must be within range of P.', 'To start at all it must think the air is free, so it must be out of range of A.', ...rows.slice(2).map(([s, x]) => `${s}: ${Math.abs(x)} m from P, ${Math.abs(x - a)} m from A. ${!hears(x, 0, range) ? 'Too far to disturb P.' : hears(x, a, range) ? 'Hears A and waits.' : 'Reaches P but cannot hear A.'}`).slice(0, 4)].slice(0, 6), { show: tab(['Station', 'Position (m)'], rows.map(([s, x]) => [s, n(x)])) });
      }],
      [1750, 120, (r) => {
        const range = 10 * int(r, 4, 12), a = -int(r, Math.ceil(range * 0.4), range - 2), spots = sample(r, Array.from({ length: 4 * range }, (_, i) => i - 2 * range).filter((x) => x !== 0 && x !== a && Math.abs(Math.abs(x) - range) > 1 && Math.abs(Math.abs(x - a) - range) > 1), 6), rows = [['A', a], ['P', 0], ...spots.map((x, i) => ['BCDEFG'[i], x])];
        const rts = spots.filter((x) => hears(x, a, range)).length, cts = spots.filter((x) => !hears(x, a, range) && hears(x, 0, range)).length, none = spots.filter((x) => !hears(x, a, range) && !hears(x, 0, range)).length; if (!cts) return null;
        return F(`Stations stand along a road at the positions shown, in metres, and each can be heard up to ${range} m away. A sends a request to send (RTS) to the access point P, and P answers with a clear to send (CTS). Of the six other stations, how many hear the RTS? How many are warned only by the CTS? How many hear neither?`, [['Hear the RTS', rts], ['Only the CTS', cts], ['Neither', none]],
          [`The RTS comes from A at ${n(a)}: it reaches positions from ${n(a - range)} to ${n(a + range)}.`, `The CTS comes from P at 0: it reaches from ${n(-range)} to ${range}.`, `Within A's reach: ${rts}. Out of A's reach but inside P's: ${cts}. Those are the hidden stations, and the CTS is the only thing that silences them.`, `Out of reach of both: ${none}. They are too far from P to do harm.`, 'That is why the answer comes from the receiver. The collision would happen there, so the warning must be heard there.'], { show: tab(['Station', 'Position (m)'], rows.map(([s, x]) => [s, n(x)])) });
      }]),
  ],
};
