// Chapter 2: why sharing wins, reliability at the ends, and who decides what.
import { int, pick, shuffle, sample, round } from '../kit.js';
import { n, N, T, X, O, tab, range, sk } from './lib.js';

// Admissions whose standard deviation is a whole number: [percent active, users = m k^2, sd = s k]
const NEAT = [[10, 100, 3], [20, 25, 2], [50, 4, 1]];
const ACTS = [['verify the checksum', 'checks sum'], ['answer within 500 ms', 'fast reply'], ['reuse a port within 2 minutes', 'reuses port'], ['log every reset', 'logs resets'], ['retransmit after a timeout', 'retransmits'], ['send a keepalive when idle', 'keepalive']];
const BODY = ['IETF', 'IEEE', 'ICANN and IANA', 'W3C', 'a regional registry'];
const items = (r) => [
  [`What the TCP ${pick(r, ['sequence number', 'window', 'urgent pointer'])} field means`, 1], [`How ${pick(r, ['HTTP/3', 'DNS', 'BGP', 'TLS 1.3'])} messages are laid out`, 1],
  [`The frame format of ${pick(r, ['gigabit', '10-gigabit', '2.5-gigabit'])} Ethernet`, 2], [`The radio rules of 802.11${pick(r, ['ac', 'ax', 'be'])}`, 2],
  [`Creating the top-level domain .${pick(r, ['dev', 'app', 'shop', 'bank'])}`, 3], [`The protocol number that goes in the IP header for a new transport`, 3],
  [`What the CSS property ${pick(r, ['margin', 'opacity', 'z-index', 'line-height'])} does`, 4], ['How a CSS selector picks elements', 4],
  [`Which company may use the block 203.0.${int(r, 1, 250)}.0/24`, 5], [`Giving an AS number to a new ISP in ${pick(r, ['Europe', 'Asia', 'Africa'])}`, 5]];

export default {
  n: 2,
  film: { 'stat-mux': '2', 'ipv4-hex': '2.1', 'mux-argument': '2', 'handshake-loss': '2.2', 'standards': '2.1' },
  more: {
    'stat-mux': [[2000, 180, (r) => {
      const [p, m, s] = pick(r, NEAT), z = int(r, 1, 5), k = int(r, 2, 12), U = m * k * k, K = (U * p) / 100 + z * s * k, u = int(r, 1, 8), q = p / 100;
      return N(`A ${n(K * u)} Mbps link is shared with no reservations. Each user needs ${u} Mbps while active and is active with probability ${q}, independently. The operator admits users until the link's capacity, counted in active users, is exactly ${z} standard deviation${z > 1 ? 's' : ''} above the mean number active. How many users is that?`, U,
        [`The link holds $${K * u}/${u} = ${K}$ active users.`, `With $N$ users the mean is $${q}N$ and the standard deviation is $\\sqrt{${round(q * (1 - q), 2)}N}$.`, `So $${q}N + ${z}\\sqrt{${round(q * (1 - q), 2)}N} = ${K}$, a quadratic in $x = \\sqrt{N}$: $${q}x^2 + ${`${round(z * Math.sqrt(q * (1 - q)), 2)}`.replace(/^1$/, '')}x - ${K} = 0$.`, `Its positive root is $x = ${Math.sqrt(U)}$, so $N = ${n(U)}$.`, `Check: mean ${n(U * q)}, standard deviation ${s * k}, and $${n(U * q)} + ${z} \\times ${s * k} = ${K}$. A reservation would have admitted only ${K}.`]);
    }]],
  },
  skills: [
    sk('mux-argument', 'The case for sharing, line by line',
      [1600, 110, (r) => {
        const [p, m, s] = pick(r, NEAT), k = int(r, 2, 9), U = m * k * k, mu = (U * p) / 100, sd = s * k, z = pick(r, [1, 2, 4, 5, 6]), a = mu + z * sd, u = int(r, 1, 5), q = p / 100, rare = z >= 4;
        const end = (x) => (x ? `That is far out in the tail, so overload is too rare to matter and ${n(U)} users are served where a reservation serves ${a}.` : `That is close to the mean, so overload happens regularly and packets will queue.`);
        const lines = [`Each user needs ${u} Mbps while active. By reservation, the ${n(a * u)} Mbps link admits $${a * u}/${u} = ${a}$ users.`, `Admit ${n(U)} users with no reservation. Each is active with probability ${q}, independently, so the mean number active is $${U} \\times ${q} = ${n(mu)}$.`, `The standard deviation of the number active is $\\sqrt{${U} \\times ${q} \\times ${round(1 - q, 2)}} = ${sd}$.`, `The link overloads only above ${a} active users, which is $(${a} - ${n(mu)})/${sd} = ${z}$ standard deviations above the mean.`, end(rare)];
        const faults = [
          { at: 0, line: `Each user needs ${u} Mbps while active. By reservation, the ${n(a * u)} Mbps link admits $${a * u}/(${u} \\times ${q}) = ${n(round(a / q, 0))}$ users.`, why: 'A reservation has to cover what a user needs while active, not the average.' },
          { at: 1, line: `Admit ${n(U)} users with no reservation. Each is active with probability ${q}, independently, so the mean number active is $${U} \\times ${round(1 - q, 2)} = ${n(U * (1 - q))}$.`, why: 'The mean of a binomial count is the number of users times the chance each is active.' },
          { at: 2, line: `The standard deviation of the number active is $${U} \\times ${q} \\times ${round(1 - q, 2)} = ${n(U * q * (1 - q))}$.`, why: 'That product is the variance. The standard deviation is its square root.' },
          { at: 3, line: `The link overloads only above ${a} active users, which is $(${a} - ${n(mu)})/${n(mu)} = ${round((a - mu) / mu, 2)}$ standard deviations above the mean.`, why: 'Distance from the mean is measured in standard deviations, so divide by the standard deviation.' },
          { at: 4, line: end(!rare), why: rare ? 'Four or more standard deviations above the mean is very rare for a sum of many independent users.' : 'A level only one or two standard deviations above the mean is reached often.' },
        ].filter((f) => f.line !== lines[f.at] && (f.at !== 2 || U * q * (1 - q) !== sd));
        return X(r, `On a ${n(a * u)} Mbps link, admitting ${n(U)} users without reservations is ${rare ? 'safe' : 'not safe'}.`, lines, faults, ['Independent users are never active at the same moment.', 'A shared link can carry more than its capacity for short bursts.'], [`Mean ${n(mu)}, standard deviation ${sd}, capacity ${a}: ${z} standard deviations of room.`, rare ? 'Bursty sources rarely burst together, which is the whole economic case for packets.' : 'Sharing still works here, but only with queues, delay and some loss.']);
      }]),
    sk('handshake-loss', 'Reliability lives at the ends',
      [1350, 70, (r) => {
        const x = 100 * int(r, 1, 90), y = 100 * int(r, 1, 90) + 50, t = pick(r, [1, 2, 3]);
        return O(`Host A opens a TCP connection to B through router R, and R drops the first packet. These events happen in this order.`, [`A sends SYN with sequence number ${x} and starts a timer.`, 'R discards the packet. It keeps no record of it and tells nobody.', `After ${t} s the timer runs out, and A sends SYN ${x} again.`, `R forwards the packet. B answers SYN-ACK, sequence number ${y}, acknowledging ${x + 1}.`, `A sends ACK, acknowledging ${y + 1}. The connection is open.`],
          ['Only A knows the SYN existed, so only A can notice that no answer came. Its timer is the loss detector.', 'R never learns that a connection was being formed. It forwards or drops single packets.', `Each acknowledgment names the next number expected: ${x + 1} after SYN ${x}, and ${y + 1} after SYN-ACK ${y}.`, 'Reliability is rebuilt at the two ends, over a middle that promises nothing.']);
      }],
      [1600, 100, (r) => {
        const x = 100 * int(r, 1, 90), y = 100 * int(r, 1, 90) + 50, ta = pick(r, [64, 128, 255]), tb = pick(r, [64, 128, 255]), a = `10.0.${int(r, 0, 9)}.1`, b = `10.0.${int(r, 10, 99)}.2`;
        const lines = [`A sends to ${b}: SYN, seq ${x}, TTL ${ta}.`, `R forwards it to B: SYN, seq ${x}, TTL ${ta - 1}.`, `B sends to ${a}: SYN-ACK, seq ${y}, ack ${x + 1}, TTL ${tb}.`, `R forwards it to A: SYN-ACK, seq ${y}, ack ${x + 1}, TTL ${tb - 1}.`, `A sends to ${b}: ACK, seq ${x + 1}, ack ${y + 1}, TTL ${ta}.`];
        return X(r, `A (${a}) opens a TCP connection to B (${b}) through one router R, which forwards packets and does nothing else. Each line shows a packet as it leaves the machine named.`, lines, [
          { at: 1, line: `R forwards it to B: SYN, seq ${x}, TTL ${ta}.`, why: 'Every router lowers the TTL by one before it forwards a packet.' },
          { at: 1, line: `R forwards it to B: SYN, seq ${x + 1}, TTL ${ta - 1}.`, why: 'A router reads the IP header only. It never changes a TCP sequence number.' },
          { at: 2, line: `B sends to ${a}: SYN-ACK, seq ${y}, ack ${x}, TTL ${tb}.`, why: 'An acknowledgment names the next number expected, and a SYN uses up one number.' },
          { at: 2, line: `R sends to ${a}: SYN-ACK, seq ${y}, ack ${x + 1}, TTL ${tb}.`, why: 'The router takes no part in the connection. Only the other end can answer a SYN.', others: ['The TTL must be the same in both directions.', 'A SYN-ACK has to carry the same sequence number as the SYN.'] },
          { at: 4, line: `A sends to ${b}: ACK, seq ${x + 1}, ack ${y}, TTL ${ta}.`, why: 'The SYN-ACK used up one of B\'s numbers too, so the next one expected is one higher.' },
        ], ['The TTL must be the same in both directions.', 'A SYN-ACK has to carry the same sequence number as the SYN.'], ['R changed only the TTL. Every TCP field crossed it untouched.', `Both ends now hold both starting numbers, ${x} and ${y}, and R holds nothing.`]);
      }]),
    sk('standards', 'Who decides, and how strictly',
      [1100, 45, (r) => {
        const five = sample(r, items(r), 5); if (new Set(five.map((x) => x[1])).size < 4) return null;
        return T('Who settles each of these? Answer with five numbers, in order A to E: 1 for the IETF, 2 for the IEEE, 3 for ICANN and IANA, 4 for the W3C, 5 for a regional registry.', five.map((x) => x[1]).join(' '), 'five numbers, like 1 2 5 4 3', five.map((x, i) => `${'ABCDE'[i]}: ${BODY[x[1] - 1]}, which ${['writes the wire protocols above the link, as RFCs', 'standardises cables, frames and radios', 'keeps the registry of unique names and numbers', 'standardises how web pages are styled', 'hands out address blocks and AS numbers in its region'][x[1] - 1]}.`), { show: tab(['', 'Question'], five.map((x, i) => ['ABCDE'[i], x[0]])) });
      }],
      [1350, 70, (r) => {
        const acts = sample(r, ACTS, 3), words = shuffle(r, [pick(r, ['MUST', 'MUST NOT']), pick(r, ['SHOULD', 'SHOULD NOT', 'MAY']), pick(r, ['MUST', 'MUST NOT', 'SHOULD', 'MAY'])]), does = range(1, 4).map(() => acts.map(() => r() < 0.5)), ok = does.map((d) => d.every((x, i) => (words[i] === 'MUST' ? x : words[i] === 'MUST NOT' ? !x : true))); if (!ok.includes(true) || !ok.includes(false) || new Set(does.map(String)).size < 4) return null;
        return T(`An RFC says an implementation ${words[0]} ${acts[0][0]}, ${words[1]} ${acts[1][0]}, and ${words[2]} ${acts[2][0]}. The table shows what four implementations do, each with a documented reason for its choices. Which of them conform? Give the letters in order.`, ok.map((x, i) => (x ? 'ABCD'[i] : '')).filter(Boolean).join(' '), 'letters, like A C',
          ['MUST and MUST NOT are absolute. SHOULD and SHOULD NOT can be set aside for a good reason, and MAY is a free choice.', `So only ${words.map((w, i) => (w.startsWith('MUST') ? `"${w} ${acts[i][0]}"` : '')).filter(Boolean).join(' and ')} can make an implementation fail.`, ...ok.map((x, i) => `${'ABCD'[i]} ${x ? 'conforms' : `fails: it ${does[i].map((d, j) => (words[j] === 'MUST' && !d ? `does not ${acts[j][0]}` : words[j] === 'MUST NOT' && d ? `does ${acts[j][0]}` : '')).filter(Boolean).join(' and ')}`}.`)], { show: tab(['', ...acts.map((a) => a[1])], does.map((d, i) => ['ABCD'[i], ...d.map((x) => (x ? 'yes' : 'no'))])) });
      }]),
  ],
};
