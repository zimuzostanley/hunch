// Networking from the ground up: 42 chapters. Everything is generated from r; `data` is hidden raw data for the tests.
// Units: kB = 1,000 bytes, KiB = 1,024 bytes, Mbps = 1,000,000 bits a second.
import { int, pick, shuffle, sample, gcd, lcm, choose, round } from './kit.js';

// ---------- Shapes
const n = (x, d = 2) => (round(x, d) || 0).toLocaleString('en-GB', { maximumFractionDigits: d }).replace('-', '−');
/** "a 80 Mbps link" becomes "an 80 Mbps link". */
const an = (s) => (Array.isArray(s) ? s.map(an) : s.replace(/\b([Aa]) (?=8[\d,.]*\b|1[18](?:,\d{3})?\b(?![\d,]))/g, '$1n '));
const N = (ask, answer, steps, o = {}) => ({ kind: 'num', ask: an(ask), answer, steps: an(steps), ...o });
const F = (ask, fields, steps, o = {}) => ({ kind: 'nums', ask: an(ask), fields: fields.map(([label, answer, near, unit]) => ({ label, answer, ...(near ? { near } : {}), ...(unit ? { unit } : {}) })), steps: an(steps), ...o });
const T = (ask, answer, hint, steps, o = {}) => ({ kind: 'text', ask: an(ask), answer, hint, steps: an(steps), ...o });
const tab = (head, rows) => ({ table: { head, rows } });
const code = (lines) => ({ code: lines.join('\n') });
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sum = (l) => l.reduce((a, b) => a + b, 0);
const by = (f) => (a, b) => f(a) - f(b);
const uniq = (l) => [...new Set(l)];
const list = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
const AZ = 'ABCDEFGHIJ';

// ---------- Bits and addresses
const hex = (x, w = 4) => x.toString(16).padStart(w, '0');
const bin = (x, w) => x.toString(2).padStart(w, '0');
const bytes = (h) => h.match(/../g).join(' ');
const ip = (x) => [24, 16, 8, 0].map((s) => Math.floor(x / 2 ** s) % 256).join('.');
const quad = (a, b, c, d) => a * 2 ** 24 + b * 65536 + c * 256 + d;
const size = (p) => 2 ** (32 - p);
const net = (x, p) => Math.floor(x / size(p)) * size(p);
const inside = (x, base, p) => net(x, p) === base;
const mask = (p) => ip(2 ** 32 - size(p));
const cidr = (x, p) => `${ip(net(x, p))}/${p}`;
const fold = (x) => { while (x > 0xffff) x = (x & 0xffff) + Math.floor(x / 65536); return x; };
const inv = (x) => 0xffff - x;
const private10 = (r) => quad(10, int(r, 0, 255), int(r, 0, 255), 0);
const publicIp = (r) => quad(...pick(r, [[203, 0, 113], [198, 51, 100], [192, 0, 2]]), int(r, 1, 254));

/** RFC 5952 text for eight 16-bit fields: longest run of two or more zeros, leftmost on a tie. */
function six(f) {
  let best = [0, 1]; for (let i = 0; i < 8; i++) { let j = i; while (j < 8 && !f[j]) j++; if (j - i > best[1]) best = [i, j - i]; }
  const h = (l) => l.map((x) => x.toString(16)).join(':'); return best[1] < 2 ? h(f) : `${h(f.slice(0, best[0]))}::${h(f.slice(best[0] + best[1]))}`;
}
const full6 = (f) => f.map((x) => hex(x)).join(':');

// ---------- Small networks to draw. A on the left, F on the right.
const SPOT = { A: [0, 0.5], B: [0.3, 0], C: [0.3, 1], D: [0.72, 0], E: [0.72, 1], F: [1, 0.5] };
const drawn = (ids, edges, directed = false) => ({ graph: { directed, nodes: ids.map((id) => ({ id, x: SPOT[id][0], y: SPOT[id][1] })), edges } });
function mesh(r, size, count, weigh) {
  const ids = [...AZ.slice(0, size)], cross = pick(r, [['B', 'E'], ['C', 'D']]);
  const all = [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'E'], cross, ['D', 'E'], ['D', 'F'], ['E', 'F']].filter((e) => e.every((x) => ids.includes(x)));
  for (;;) { const edges = sample(r, all, count).map(([a, b]) => [a, b, weigh(r)]).sort((x, y) => (x[0] + x[1] < y[0] + y[1] ? -1 : 1)); if (Object.values(paths(ids, edges.map(([a, b]) => [a, b, 1]), 'A').d).every(Number.isFinite)) return { ids, edges }; }
}
const nextTo = (edges, a) => edges.flatMap(([x, y, w]) => (x === a ? [[y, w]] : y === a ? [[x, w]] : []));
/** Dijkstra: distances, how many cheapest paths, every best previous node, and the order they settle. */
function paths(ids, edges, from) {
  const d = Object.fromEntries(ids.map((x) => [x, x === from ? 0 : Infinity])), ways = { [from]: 1 }, prev = Object.fromEntries(ids.map((x) => [x, []])), left = new Set(ids), order = [];
  while (left.size) { const u = [...left].sort(by((x) => d[x]))[0]; left.delete(u); if (d[u] === Infinity) break; order.push(u); for (const [v, w] of nextTo(edges, u)) { const t = d[u] + w; if (t < d[v]) { d[v] = t; prev[v] = [u]; ways[v] = ways[u]; } else if (t === d[v] && left.has(v)) { prev[v].push(u); ways[v] += ways[u]; } } }
  return { d, ways, prev, order };
}
const route = (p, to) => { const out = [to]; while (p.prev[out[0]].length) out.unshift(p.prev[out[0]][0]); return out; };

const chapters = [];
const ch = (n, title, ...skills) => chapters.push({ n, title, skills });
const sk = (id, name, ...rungs) => ({ id, name, rungs });

// ============================================================ Part 1: the big picture
ch(1, 'What a network is, and why layers',
  sk('header-overhead', 'Header overhead',
    [1200, 45, (r) => {
      const l4 = pick(r, ['TCP', 'UDP']), t = l4 === 'TCP' ? 20 : 8, p = int(r, 40, 1400), h = 14 + 20 + t + 4, all = p + h;
      return N(`An application sends ${n(p)} bytes in one ${l4} message, inside one IPv4 packet, inside one Ethernet frame. The headers are Ethernet 14 bytes, IPv4 20 and ${l4} ${t}, and the frame ends with a 4-byte check sequence. What percentage of the frame is overhead, to 1 decimal place?`, (100 * h) / all, [`Overhead is $14 + 20 + ${t} + 4 = ${h}$ bytes.`, `The frame is $${p} + ${h} = ${all}$ bytes.`, `$${h} / ${all} = ${round((100 * h) / all, 1)}\\%$`], { unit: '%', near: 0.1 });
    }],
    [1550, 80, (r) => {
      const v = pick(r, [4, 6]), i = v === 4 ? 20 : 40, o = 4 * int(r, 0, 10), p = int(r, 3, 30), h = 18 + i + 20 + o, a = Math.ceil((h * (100 - p)) / p);
      return N(`Each frame carries Ethernet framing of 18 bytes, an IPv${v} header of ${i}, and a TCP header of 20${o ? ` plus ${o} bytes of options` : ' with no options'}. What is the smallest payload, in whole bytes, for which headers and framing are at most ${p}% of the frame?`, a, [`Overhead is $${h}$ bytes, whatever the payload.`, `We need $${h} \\le ${p / 100}\\,(x + ${h})$.`, `So $x \\ge ${h} \\times ${100 - p}/${p} = ${round((h * (100 - p)) / p, 2)}$.`, `Rounding up gives ${n(a)} bytes.`], { unit: 'bytes' });
    }]),
  sk('packet-switching', 'Store and forward',
    [1500, 75, (r) => {
      const S = pick(r, [500, 750, 1000, 1250, 1500]), R = pick(r, [1, 2, 4, 5, 10]), h = int(r, 2, 6), k = int(r, 3, 40), d = int(r, 0, 9), one = (S * 8) / (R * 1000), a = (k + h - 1) * one + h * d;
      return N(`A file is sent as ${k} packets of ${n(S)} bytes each, headers included, over ${h} links in a row. Every link runs at ${R} Mbps${d ? ` and adds ${d} ms of propagation delay` : ', and propagation is negligible'}. Each router receives a whole packet before sending it on, and nothing else is queued. How many milliseconds until the last bit arrives?`, a, [`One packet takes $${S * 8} / ${R * 1e6}$ s $= ${n(one)}$ ms to clock out.`, `The last packet leaves the source after $${k} \\times ${n(one)} = ${n(k * one)}$ ms.`, `It is clocked out again on the other ${h > 2 ? `${h - 1} links` : 'link'}: $${h - 1} \\times ${n(one)} = ${n((h - 1) * one)}$ ms.`, ...(d ? [`Propagation adds $${h} \\times ${d} = ${h * d}$ ms.`] : []), `Total ${n(a)} ms.`], { unit: 'ms' });
    }],
    [1850, 130, (r) => {
      const H = pick(r, [40, 50, 100]), P1 = pick(r, [200, 400, 500, 900, 1000, 1400]), R = pick(r, [1, 2, 4]), h = int(r, 2, 6), k = int(r, 5, 40), s = int(r, 5, 120), circuit = s + (k * P1 * 8) / (R * 1000), pkt = ((k + h - 1) * (P1 + H) * 8) / (R * 1000), a = circuit - pkt; if (Math.abs(a) < 0.5) return null;
      return N(`${n(k * P1)} bytes cross ${h} links of ${R} Mbps. A circuit takes ${s} ms to set up, then streams the bytes end to end with no headers. Packets carry ${n(P1)} bytes plus a ${H}-byte header and are stored and forwarded at each router. Ignore propagation. How many ms earlier do the packets finish? Give a negative number if the circuit wins.`, a, [`Circuit: $${s} + ${n((k * P1 * 8) / (R * 1000), 3)} = ${n(circuit, 3)}$ ms.`, `There are ${k} packets, each taking $${(P1 + H) * 8} / ${R * 1e6}$ s $= ${n(((P1 + H) * 8) / (R * 1000), 3)}$ ms per link.`, `Packets: $(${k} + ${h - 1}) \\times ${n(((P1 + H) * 8) / (R * 1000), 3)} = ${n(pkt, 3)}$ ms.`, `Difference: ${n(a, 3)} ms.`], { unit: 'ms', near: 0.05 });
    }]));

ch(2, 'A short history of the internet',
  sk('stat-mux', 'Reservation against sharing',
    [1350, 60, (r) => {
      const u = pick(r, [1, 2, 4, 5]), C = u * 10 * int(r, 4, 40), p = pick(r, [4, 5, 8, 10, 20, 25]), L = pick(r, [60, 70, 75, 80, 90]), a = C / u, b = Math.floor((C * L) / (u * p));
      return F(`A ${n(C)} Mbps link serves users who each need ${u} Mbps while active and are active ${p}% of the time. How many users fit if each has reserved capacity? How many can be admitted without reservations if the expected load may be at most ${L}% of the link?`, [['Reserved', a], ['Shared', b]], [`Reserved: $${C} / ${u} = ${a}$ users.`, `Shared: each user averages $${p / 100} \\times ${u} = ${round((p * u) / 100, 3)}$ Mbps.`, `The budget is $${L / 100} \\times ${C} = ${round((C * L) / 100, 2)}$ Mbps.`, `$${round((C * L) / 100, 2)} / ${round((p * u) / 100, 3)}$ gives ${n(b)} whole users.`]);
    }],
    [1650, 90, (r) => {
      const [p, m, s1] = pick(r, [[10, 100, 3], [20, 25, 2], [50, 4, 1], [36, 625, 12], [90, 100, 3], [80, 25, 2]]), k = int(r, 1, p === 36 ? 2 : p === 50 ? 14 : 5), U = m * k * k, sd = s1 * k, mu = (U * p) / 100, u = int(r, 1, 5), K = mu + int(r, 1, 5 * sd); if (K >= U || U < 50) return null;
      return N(`${n(U)} independent users share a ${n(K * u)} Mbps link with no reservations. Each needs ${u} Mbps while active and is active with probability ${p / 100}. How many standard deviations above the mean number of active users is the number that exactly fills the link? Give 1 decimal place.`, (K - mu) / sd, [`The link holds $${K * u} / ${u} = ${K}$ active users.`, `The mean is $${U} \\times ${p / 100} = ${n(mu)}$.`, `The standard deviation is $\\sqrt{${U} \\times ${p / 100} \\times ${(100 - p) / 100}} = ${sd}$.`, `$(${K} - ${n(mu)}) / ${sd} = ${round((K - mu) / sd, 1)}$`], { near: 0.06 });
    }],
    [1950, 130, (r) => {
      const U = int(r, 4, 7), c = int(r, Math.max(1, U - 4), U - 1), p = pick(r, [10, 20, 25, 30, 40, 50]), u = int(r, 2, 9), C = c * u + int(r, 0, u - 1), q = p / 100, terms = range(c + 1, U).map((k) => [k, choose(U, k) * q ** k * (1 - q) ** (U - k)]), a = 100 * sum(terms.map((t) => t[1])); if (a < 0.5) return null;
      return N(`A ${C} Mbps link is shared by ${U} users with no reservations. Each is active with probability ${q}, independently, and needs ${u} Mbps while active. What is the probability that the active users need more than the link has? Give a percentage to 1 decimal place.`, a, [`$${C} / ${u}$ means at most ${c} can be active at once.`, `Overload means ${c + 1 === U ? `all ${U}` : `${c + 1} or more`} are active.`, terms.map(([k, x]) => `$P(${k}) = \\binom{${U}}{${k}} ${q}^{${k}} \\times ${round(1 - q, 2)}^{${U - k}} = ${round(x, 5)}$`).join(', '), `The total is ${round(a, 1)}%.`], { unit: '%', near: 0.1 });
    }]),
  sk('ipv4-hex', 'Read an IPv4 header in hex',
    [1450, 90, (r) => header(r, false)],
    [1700, 120, (r) => header(r, true)]));
function header(r, frag) {
  const words = frag ? int(r, 5, 9) : 5, len = 8 * int(r, 12, 180) + (frag ? 0 : int(r, 0, 7)) + words * 4, ttl = int(r, 3, 250), proto = pick(r, [1, 6, 17, 47, 50, 89]), off = frag ? int(r, 5, 900) : 0, more = frag ? int(r, 0, 1) : 0;
  const w = [(0x40 + words) * 256, len, int(r, 0, 65535), frag ? more * 0x2000 + off : 0x4000, ttl * 256 + proto, 0, ...range(1, 4).map(() => int(r, 0x0a00, 0xdfff)), ...range(1, 2 * (words - 5)).map(() => int(r, 0x0101, 0x0fff))]; w[5] = inv(fold(sum(w)));
  const b = w.map((x) => hex(x)).join('').match(/../g), show = code(range(0, Math.ceil(b.length / 8) - 1).map((i) => `${hex(i * 8, 4)}  ${b.slice(i * 8, i * 8 + 8).join(' ')}`));
  return frag
    ? F('This is a complete IPv4 header. The left column is the byte offset, in hex. How many payload bytes follow it? At which byte of the original payload do they start? What is its time to live?', [['Payload bytes', len - words * 4], ['Starts at byte', off * 8], ['Time to live', ttl]], [`The low digit of the first byte is ${words}, so the header is $${words} \\times 4 = ${words * 4}$ bytes.`, `Total length is 0x${hex(len)} = ${n(len)}, leaving ${n(len - words * 4)} of payload.`, `Bytes 6 and 7 are 0x${hex(w[3])}. The top 3 bits are flags, leaving an offset of ${off}, counted in 8-byte units.`, `$${off} \\times 8 = ${off * 8}$`, `Byte 8 is 0x${hex(ttl, 2)} = ${ttl}.`], { show })
    : F('This is a 20-byte IPv4 header. The left column is the byte offset, in hex. Read off the total length in bytes, the time to live and the protocol number, all in decimal.', [['Total length', len], ['Time to live', ttl], ['Protocol', proto]], [`Bytes 2 and 3 are the total length: 0x${hex(len)} = ${n(len)}.`, `Byte 8 is the time to live: 0x${hex(ttl, 2)} = ${ttl}.`, `Byte 9 is the protocol: 0x${hex(proto, 2)} = ${proto}.`], { show });
}

ch(3, 'How data moves: encapsulation',
  sk('encapsulation', 'Sizes down the stack',
    [1250, 50, (r) => {
      const l4 = pick(r, ['TCP', 'TCP', 'UDP']), o = l4 === 'TCP' ? 4 * int(r, 0, 5) : 0, v = pick(r, [4, 4, 6]), m = int(r, 40, 1380), t = m + (l4 === 'TCP' ? 20 + o : 8), k = t + (v === 4 ? 20 : 40), f = k + 18;
      return F(`An application hands ${n(m)} bytes to ${l4}${o ? `, which uses ${o} bytes of options` : l4 === 'TCP' ? ', with no options' : ''}. They travel over IPv${v}, with nothing extra in its header, then over Ethernet. Give the size in bytes of the ${l4 === 'TCP' ? 'segment' : 'datagram'}, the packet, and the frame. Count the frame check sequence but not the preamble.`, [[l4 === 'TCP' ? 'Segment' : 'Datagram', t], ['Packet', k], ['Frame', f]], [`The ${l4} header is ${t - m} bytes: $${m} + ${t - m} = ${t}$.`, `The IPv${v} header is ${k - t} bytes: $${t} + ${k - t} = ${k}$.`, `Ethernet adds a 14-byte header and a 4-byte trailer: $${k} + 18 = ${f}$.`]);
    }],
    [1600, 90, (r) => {
      const mtu = pick(r, [576, 1000, 1280, 1400, 1492, 1500, 4000, 9000]), mss = mtu - 40, k = int(r, 3, 40), total = k * mss + int(r, 10, mss - 1), f = Math.ceil(total / mss);
      return F(`A program sends ${n(total)} bytes over TCP and IPv4, with no options, on Ethernet with an MTU of ${n(mtu)}. TCP always fills a segment when it can. How many frames carry the data, and how many bytes is that in frames altogether? Count each 14-byte header and 4-byte check sequence, but not the preamble or gap.`, [['Frames', f], ['Total bytes', total + 58 * f]], [`Each packet carries $${mtu} - 40 = ${mss}$ bytes of data.`, `$${total} / ${mss} = ${round(total / mss, 2)}$, so ${f} frames.`, `Each frame adds $20 + 20 + 18 = 58$ bytes.`, `$${total} + ${f} \\times 58 = ${total + 58 * f}$`]);
    }]),
  sk('hop-rewrite', 'What changes at each hop',
    [1400, 70, (r) => hop(r, false)],
    [1700, 100, (r) => hop(r, true)]));
function hop(r, nat) {
  const mac = sample(r, range(0x11, 0xfe).map((x) => hex(x, 2)), 6), a = quad(192, 168, int(r, 0, 250), int(r, 2, 250)), b = quad(203, 0, 113, int(r, 2, 250)), wan = quad(198, 51, 100, 2 * int(r, 1, 100));
  const ips = [a, net(a, 24) + 1, wan, wan + 1, quad(203, 0, 113, 1), b], who = ['Host A', 'R1, A side', 'R1, R2 side', 'R2, R1 side', 'R2, B side', 'Host B'], back = r() < 0.5, k = int(r, 0, 2), places = ['between A and R1', 'between R1 and R2', 'between R2 and B'];
  const sm = back ? mac[2 * k + 1] : mac[2 * k], dm = back ? mac[2 * k] : mac[2 * k + 1], t = pick(r, [64, 128, 255, 60, 100]), ttl = t - (back ? 2 - k : k), pub = nat && k > 0 ? wan : a, src = back ? b : pub, dst = back ? pub : b;
  const show = tab(['Interface', 'MAC ends', 'IP address'], who.map((w, i) => [w, mac[i], ip(ips[i])]));
  return nat
    ? T(`A and B talk through routers R1 and R2. R1 translates A's address to its own address on the R2 side. ${back ? `B sends A a reply` : 'A sends B a packet'} with an initial TTL of ${t}. For this packet on the link ${places[k]}, give the destination MAC ending, the source IP, the destination IP and the TTL.`, `${dm} ${ip(src)} ${ip(dst)} ${ttl}`, 'like 3f 10.0.1.5 10.0.2.7 60, in that order', [`MAC addresses belong to this link only: the receiver here ends ${dm}.`, back ? `B only knows R1's public address, ${ip(wan)}. R1 restores ${ip(a)} on A's side.` : `A sends from ${ip(a)}. Past R1 the source is ${ip(wan)}.`, `The packet has crossed ${t - ttl} router${t - ttl === 1 ? '' : 's'}, so the TTL is ${ttl}.`], { show, data: { mac, ips, back, k, t, nat } })
    : T(`A and B talk through routers R1 and R2, with no address translation. ${back ? 'B sends a packet to A' : 'A sends a packet to B'}. On the link ${places[k]}, what are the source MAC ending, destination MAC ending, source IP and destination IP?`, `${sm} ${dm} ${ip(src)} ${ip(dst)}`, 'like 3f 90 10.0.1.5 10.0.2.7, in that order', ['The frame is rebuilt on every link, so its MAC addresses are the two ends of this link.', `Going ${back ? 'from B towards A' : 'from A towards B'}, that is ${sm} to ${dm}.`, `The IP addresses stay end to end: ${ip(src)} to ${ip(dst)}.`], { show, data: { mac, ips, back, k, t, nat } });
}

// ============================================================ Part 2: physical and link layers
const QAM = { 4: 'QPSK', 16: '16-QAM', 64: '64-QAM', 256: '256-QAM', 1024: '1024-QAM' };
ch(4, 'Signals and the physical layer',
  sk('channel-capacity', 'Nyquist and Shannon',
    [1300, 50, (r) => {
      const B = int(r, 3, 80), k = int(r, 1, 10), M = 2 ** k, C = 2 * B * k, what = int(r, 0, 2);
      if (what === 0) return N(`A noiseless channel has a bandwidth of ${B} kHz and uses ${n(M)} signal levels. What is its maximum bit rate, in kbit/s?`, C, [`$C = 2B\\log_2 M$ and $\\log_2 ${M} = ${k}$.`, `$2 \\times ${B} \\times ${k} = ${C}$ kbit/s`], { unit: 'kbit/s' });
      if (what === 1) return N(`A noiseless channel has a bandwidth of ${B} kHz. What is the smallest number of signal levels that lets it carry ${n(C)} kbit/s?`, M, [`$C = 2B\\log_2 M$, so $\\log_2 M = ${C} / ${2 * B} = ${k}$.`, `$M = 2^{${k}} = ${M}$`], { unit: 'levels' });
      return N(`A noiseless channel uses ${n(M)} signal levels. What bandwidth, in kHz, does it need to carry ${n(C)} kbit/s?`, B, [`Each symbol carries $\\log_2 ${M} = ${k}$ bits, so it needs ${n(C / k)} thousand symbols a second.`, `Nyquist allows $2B$ symbols a second, so $B = ${n(C / k)} / 2 = ${B}$ kHz.`], { unit: 'kHz' });
    }],
    [1500, 70, (r) => {
      const B = int(r, 2, 60), k = int(r, 2, 10), C = B * k, S = 2 ** k - 1;
      if (r() < 0.45) return N(`What is the smallest signal-to-noise ratio, as a plain ratio and not in decibels, that lets a ${B} MHz channel carry ${n(C)} Mbps without errors?`, S, [`Shannon: $C = B\\log_2(1 + S/N)$, so $\\log_2(1 + S/N) = ${C}/${B} = ${k}$.`, `$1 + S/N = 2^{${k}} = ${S + 1}$, so $S/N = ${S}$.`]);
      const N0 = pick(r, [0.5, 1, 2, 3, 4, 5, 8]);
      return N(`A ${B} MHz radio channel receives ${n(S * N0)} nW of signal and ${N0} nW of noise. What is its Shannon capacity, in Mbps?`, C, [`$S/N = ${round(S * N0, 1)} / ${N0} = ${S}$`, `$C = B\\log_2(1 + S/N) = ${B} \\times \\log_2 ${S + 1}$`, `$= ${B} \\times ${k} = ${C}$ Mbps`], { unit: 'Mbps' });
    }],
    [1850, 110, (r) => {
      const dB = int(r, 8, 58), B = int(r, 2, 40), s = 10 ** (dB / 10), k = Math.floor(Math.log2(1 + s) / 2 + 1e-9), edge = (Math.log2(1 + s) / 2) % 1; if (edge < 0.08 || edge > 0.92 || k < 1) return null;
      return F(`A channel has ${B} MHz of bandwidth and a signal-to-noise ratio of ${dB} dB. The number of signal levels must be a power of two. What is the largest number whose Nyquist rate stays within the Shannon limit, and what is that Nyquist rate in Mbps?`, [['Levels', 2 ** k], ['Rate', 2 * B * k, 0, 'Mbps']], [`${dB} dB is a ratio of $10^{${dB / 10}} \\approx ${n(s, 0).replaceAll(',', '{,}')}$.`, `$2B\\log_2 M \\le B\\log_2(1 + S/N)$ means $M \\le \\sqrt{1 + S/N} \\approx ${round(Math.sqrt(1 + s), 1)}$.`, `The largest power of two is $M = ${2 ** k}$.`, `$2 \\times ${B} \\times ${k} = ${2 * B * k}$ Mbps`]);
    }]),
  sk('symbol-rate', 'Symbols, bits and coding',
    [1250, 45, (r) => {
      const M = pick(r, [4, 16, 64, 256, 1024]), b = Math.log2(M), [a, c] = pick(r, [[1, 2], [2, 3], [3, 4], [5, 6]]), S = c * int(r, 1, 30), rate = (S * b * a) / c;
      if (r() < 0.5) return N(`A radio sends ${S} million symbols a second using ${QAM[M]}. An error-correcting code of rate ${a}/${c} is applied, so ${a} of every ${c} bits are data. What is the data rate, in Mbps?`, rate, [`${QAM[M]} has ${n(M)} points, so $\\log_2 ${M} = ${b}$ bits a symbol.`, `Raw rate: $${S} \\times ${b} = ${S * b}$ Mbps.`, `Data: $${S * b} \\times ${a}/${c} = ${rate}$ Mbps.`], { unit: 'Mbps' });
      return N(`A link must deliver ${n(rate)} Mbps of data using ${QAM[M]} and an error-correcting code of rate ${a}/${c}, so ${a} of every ${c} bits are data. How many million symbols a second must it send?`, S, [`The code raises the raw rate to $${rate} \\times ${c}/${a} = ${S * b}$ Mbps.`, `${QAM[M]} carries $\\log_2 ${M} = ${b}$ bits a symbol.`, `$${S * b} / ${b} = ${S}$ million symbols a second`], { unit: 'million' });
    }],
    [1600, 90, (r) => {
      const [M1, M2] = sample(r, [4, 16, 64, 256, 1024], 2), b1 = Math.log2(M1), b2 = Math.log2(M2), S = 4 * int(r, 1, 10), t1 = int(r, 2, 20), t2 = int(r, 2, 40), MB = (S * (b1 * t1 + b2 * t2)) / 8;
      return N(`A ${n(MB)} MB file (1 MB = 1,000,000 bytes) is sent at ${S} million symbols a second. The radio starts with ${QAM[M1]}. After ${t1} seconds the signal ${M2 < M1 ? 'weakens' : 'improves'} and it switches to ${QAM[M2]} at the same symbol rate. Ignoring coding and headers, how many seconds does the whole transfer take?`, t1 + t2, [`At first: $${S} \\times ${b1} = ${S * b1}$ Mbps, which is ${n((S * b1) / 8)} MB a second.`, `In ${t1} s it sends ${n((S * b1 * t1) / 8)} MB, leaving ${n((S * b2 * t2) / 8)} MB.`, `Then $${S} \\times ${b2} = ${S * b2}$ Mbps, or ${n((S * b2) / 8)} MB a second: another ${t2} s.`, `Total ${t1 + t2} s.`], { unit: 's' });
    }]));

const crc = (m, g) => { const k = g.length - 1; let x = [...m, ...'0'.repeat(k)].map(Number); for (let i = 0; i < m.length; i++) if (x[i]) [...g].forEach((b, j) => { x[i + j] ^= +b; }); return x.slice(-k).join(''); };
const work = (m, g) => { const k = g.length - 1; let x = [...m, ...'0'.repeat(k)].map(Number); const at = []; for (let i = 0; i < m.length; i++) if (x[i]) { at.push(i + 1); [...g].forEach((b, j) => { x[i + j] ^= +b; }); } return at; };
const bits = (r, k, p = 0.5) => Array.from({ length: k }, () => (r() < p ? 1 : 0)).join('');
const stuff = (s) => s.replace(/11111/g, '111110');
const G4 = ['10011', '11001'], poly2 = (g) => [...g].map((b, i) => (b === '1' ? ['1', 'x', 'x^2', 'x^3', 'x^4'][g.length - 1 - i] : '')).filter(Boolean).join(' + ');
const ham = (d) => { const [a, b, c, e] = d; return [a ^ b ^ e, a ^ c ^ e, a, b ^ c ^ e, b, c, e]; };
ch(5, 'Encoding, framing and error detection',
  sk('crc', 'Cyclic redundancy checks',
    [1500, 90, (r) => { const g = pick(r, ['1011', '1101', '1001', '1111']), m = `1${bits(r, int(r, 6, 8))}`; return crcAsk(m, g); }],
    [1750, 130, (r) => { const g = pick(r, [...G4, '10101', '11111']), m = `1${bits(r, int(r, 8, 10))}`; return crcAsk(m, g); }],
    [2150, 220, (r) => {
      const g = pick(r, G4), k = int(r, 6, 10), m = `1${bits(r, k - 1)}`, sent = m + crc(m, g), i = int(r, 1, sent.length), got = [...sent].map((b, j) => (j === i - 1 ? 1 - b : b)).join(''), rem = work2(got, g);
      return N(`Frames are protected by a CRC with generator ${g}, and a good frame divides exactly. The frame ${got} arrives with exactly one bit flipped. Which bit is wrong, counting the leftmost as bit 1?`, i, [`Divide the received frame by ${g} using XOR. The remainder is ${rem}, not 0000.`, 'The remainder depends only on the error, and a single flipped bit is a power of $x$.', `Working up from the right: $x^0$ leaves 0001, $x^1$ leaves 0010, and so on, reducing by ${g} each time.`, `$x^{${sent.length - i}}$ leaves ${rem}, so the error is ${sent.length - i} places from the right.`, `That is bit ${i} of ${sent.length}. The sent frame was ${sent}.`]);
    }]),
  sk('internet-checksum', 'The Internet checksum',
    [1450, 90, (r) => {
      const w = range(1, 3).map(() => int(r, 0x1000, 0xffff)), s = sum(w), f = fold(s), a = hex(inv(f)).toUpperCase(), H = (x) => hex(x).toUpperCase(); if (s <= 0xffff) return null;
      return T(`Compute the 16-bit Internet checksum of the words ${H(w[0])}, ${H(w[1])} and ${H(w[2])}, all in hex. Add with end-around carry, then take the one's complement.`, a, '4 hex digits, like 1A2F', [`The plain sum is ${H(s)}.`, `Wrap the carry round: ${H(s & 0xffff)} + ${H(s >> 16)} = ${H(f)}.`, `Flip every bit: FFFF − ${H(f)} = ${a}.`], { accept: [`0x${a}`] });
    }],
    [1700, 120, (r) => {
      const w = range(1, 4).map(() => int(r, 0x0800, 0xffff)), c = inv(fold(sum(w))), i = int(r, 0, 3), known = w.filter((_, j) => j !== i), f = fold(sum(known) + c), H = (x) => hex(x).toUpperCase(), a = H(w[i]); if (w[i] === 0xffff || f === 0xffff) return null;
      return T(`A header of four 16-bit words is sent with its Internet checksum. One word was lost from the log. The other three are ${known.map(H).join(', ')} and the checksum is ${H(c)}, all in hex. What was the missing word?`, a, '4 hex digits, like 1A2F', ["Words plus checksum must add to FFFF in one's complement arithmetic.", `The three words and the checksum add to ${H(sum(known) + c)}.`, `Wrap the carries: ${H(f)}.`, `The missing word is FFFF − ${H(f)} = ${a}.`], { accept: [`0x${a}`] });
    }]),
  sk('stuffing', 'Bit and byte stuffing',
    [1300, 50, (r) => {
      const d = bits(r, int(r, 14, 20), 0.82), s = stuff(d), k = s.length - d.length; if (!k) return null;
      return r() < 0.5
        ? T(`A sender uses bit stuffing: after every five 1s in a row in the data, it inserts a 0. What does it send for the data ${d}, leaving out the flags?`, s, 'just the bits', ['Count 1s from the left. A 0 resets the count, and so does a stuffed 0.', `A 0 goes in after each run reaches five, ${k === 1 ? 'once' : `${k} times`} here.`, `The result is ${s}.`])
        : T(`A receiver reads ${s} between two flags. The sender inserted a 0 after every five 1s in a row. What was the original data?`, d, 'just the bits', ['Count 1s from the left. After five in a row, the next bit is a stuffed 0: drop it and start counting again.', `${k === 1 ? 'One bit goes' : `${k} bits go`}, leaving ${d}.`]);
    }],
    [1500, 80, (r) => {
      const p = range(1, 6).map(() => pick(r, [0x7e, 0x7d, 0x7e, 0x5e, 0x5d, int(r, 0x20, 0x7c), int(r, 0x80, 0xff)])), H = (l) => l.map((x) => hex(x, 2).toUpperCase()).join(' '), w = p.flatMap((x) => (x === 0x7e || x === 0x7d ? [0x7d, x ^ 0x20] : [x])), k = w.length - 6; if (k < 1 || k > 5) return null;
      return r() < 0.4
        ? T(`PPP framing uses the flag 7E and the escape 7D. A data byte equal to either is sent as 7D followed by the byte XOR 20. What goes between the two flags for the data ${H(p)}? All values are hex.`, H(w), 'hex bytes, like 7D 5E 41', [`Only 7E and 7D need escaping. Here that happens ${k === 1 ? 'once' : `${k} times`}.`, '7E becomes 7D 5E, and 7D becomes 7D 5D. A plain 5E or 5D is left alone.', `So ${H(w)}, which is ${w.length} bytes for 6.`])
        : T(`PPP framing uses the flag 7E and the escape 7D. A data byte equal to either was sent as 7D followed by the byte XOR 20. Between two flags the receiver reads ${H(w)}. What was the data? All values are hex.`, H(p), 'hex bytes, like 7E 41', ['Read left to right. Each 7D is dropped and the byte after it is XORed with 20.', '7D 5E gives back 7E, and 7D 5D gives back 7D. A 5E or 5D with no 7D before it is ordinary data.', `So ${H(p)}.`]);
    }]),
  sk('hamming', 'Distance and correction',
    [1450, 80, (r) => {
      const w = range(1, 4).map(() => bits(r, 9)), D = (a, b) => [...a].filter((x, i) => x !== b[i]).length, pairs = range(0, 3).flatMap((i) => range(i + 1, 3).map((j) => [D(w[i], w[j]), i, j])).sort(by((x) => x[0])), [d, i, j] = pairs[0]; if (d < 2) return null;
      return F('A code has only these four codewords. What is its minimum distance? How many bit errors is it sure to detect, if it is used only to detect? How many can it always correct?', [['Minimum distance', d], ['Detects', d - 1], ['Corrects', Math.floor((d - 1) / 2)]], [`Compare all six pairs. The closest are ${w[i]} and ${w[j]}, which differ in ${d} places.`, `Detection: up to $d - 1 = ${d - 1}$ errors can't turn one codeword into another.`, `Correction: $\\lfloor (${d} - 1)/2 \\rfloor = ${Math.floor((d - 1) / 2)}$.`], { show: code(w) });
    }],
    [1800, 150, (r) => {
      const x = int(r, 0, 255), d = [x >> 4, x & 15].map((v) => [...bin(v, 4)].map(Number)), e = [int(r, 0, 7), int(r, 0, 7)]; if (!e[0] && !e[1]) return null;
      const got = d.map((v, i) => ham(v).map((b, j) => (j + 1 === e[i] ? 1 - b : b)).join('')), a = hex(x, 2).toUpperCase(), what = (i) => (e[i] ? `the failed checks name position ${e[i]}, so it is ${ham(d[i]).join('')} and the data is ${d[i].join('')}` : `every check passes, so the data is ${d[i].join('')}`);
      return T(`Each 4 bits of data d1 d2 d3 d4 are sent as p1 p2 d1 p3 d2 d3 d4, where p1 = d1⊕d2⊕d4, p2 = d1⊕d3⊕d4 and p3 = d2⊕d3⊕d4. One byte arrives as ${got[0]} then ${got[1]}, with at most one bit wrong in each group of seven. The first group holds the high 4 bits. What was the byte?`, a, '2 hex digits, like 3F', ['Recompute the three checks. Give a failed p1 the value 1, p2 the value 2 and p3 the value 4. Their sum is the position of the wrong bit.', `First group: ${what(0)}.`, `Second group: ${what(1)}.`, `Together: ${d[0].join('')} ${d[1].join('')}, which is ${a}.`], { accept: [`0x${a}`] });
    }]));
function crcAsk(m, g) {
  const a = crc(m, g), k = g.length - 1;
  return T(`Find the ${k}-bit CRC of the message ${m} with generator ${g}, which is $${poly2(g)}$. Append ${k} zeros and divide using XOR. No initial value or final flip is used.`, a, `${k} bits, like ${'0110'.slice(0, k)}`, [`Start from ${m}${'0'.repeat(k)}.`, `Wherever the leading bit is 1, XOR ${g} in under it. That happens at bit${work(m, g).length > 1 ? 's' : ''} ${list(work(m, g))}, counting from the left.`, `What's left in the last ${k} places is ${a}.`]);
}
function work2(t, g) { const x = [...t].map(Number); for (let i = 0; i + g.length <= x.length; i++) if (x[i]) [...g].forEach((b, j) => { x[i + j] ^= +b; }); return x.slice(1 - g.length).join(''); }

/** A router with hubs and switches hanging off it, some two deep. */
function lan(r, deep) {
  const top = int(r, 2, deep ? 3 : 5), dev = []; let s = 0, h = 0;
  const add = (up) => { const hub = r() < 0.45, id = hub ? `H${++h}` : `S${++s}`; dev.push({ id, hub, up, hosts: int(r, 2, 9) }); return id; };
  const tops = range(1, top).map(() => add('Router')); if (deep) for (const t of tops) if (r() < 0.75) { const c = add(t); if (r() < 0.4 && dev.length < 7) add(c); } return dev;
}
const lanSteps = (dev, coll) => { const hubs = dev.filter((d) => d.hub), sw = dev.filter((d) => !d.hub); return [`Broadcast domains end only at the router. It has ${dev.filter((d) => d.up === 'Router').length} ports in use, so that many.`, `Everything joined by a hub is one collision domain. Each switch or router port is a separate one.`, `Count the links: ${sum(dev.map((d) => d.hosts))} to hosts and ${dev.length} uplinks, ${sum(dev.map((d) => d.hosts + 1))} in all.`, hubs.length ? `Each hub merges its own links into one, saving (links on the hub − 1): ${hubs.map((d) => `${d.id} saves ${d.hosts + dev.filter((x) => x.up === d.id).length}`).join(', ')}.` : `There are no hubs, so all ${sw.length} switches keep every link separate.`, `Collision domains: ${coll}.`]; };
function domains(r, deep) {
  const dev = lan(r, deep), links = sum(dev.map((d) => d.hosts + 1)), coll = links - sum(dev.filter((d) => d.hub).map((d) => d.hosts + dev.filter((x) => x.up === d.id).length)); if (!dev.some((d) => d.hub) || !dev.some((d) => !d.hub)) return null;
  return F(`One router connects these hubs (H) and switches (S). Each row lists a device, what its uplink plugs into, and how many hosts are plugged into it. How many collision domains and how many broadcast domains are there? Count every link, including single-host links, and don't use VLANs.`, [['Collision domains', coll], ['Broadcast domains', dev.filter((d) => d.up === 'Router').length]], lanSteps(dev, coll), { show: tab(['Device', 'Uplink to', 'Hosts'], dev.map((d) => [d.id, d.up, d.hosts])) });
}
ch(6, 'The link layer and media access',
  sk('shared-cable', 'Cable length against frame size',
    [1350, 60, (r) => {
      const d = 50 * int(r, 4, 80), R = pick(r, [10, 20, 40, 50, 100, 200]), rep = pick(r, [0, 0, 2, 4, 5, 8]), rtt = (2 * d) / 200 + rep, a = Math.ceil((rtt * R) / 8 - 1e-9);
      return N(`A shared Ethernet cable is ${n(d)} m long and runs at ${R} Mbps. Signals travel at $2 \\times 10^8$ m/s${rep ? `, and repeaters add ${rep} µs to the round trip` : ''}. A sender must still be sending when news of a collision at the far end gets back. What is the smallest safe frame, in whole bytes?`, a, [`The round trip is $2 \\times ${d} / (2 \\times 10^8)$ s $= ${n(d / 100)}$ µs${rep ? `, plus ${rep} is ${rtt} µs` : ''}.`, `At ${R} Mbps that is $${rtt} \\times ${R} = ${rtt * R}$ bits.`, `$${rtt * R} / 8 = ${round((rtt * R) / 8, 2)}$${(rtt * R) % 8 ? `, so ${n(a)} bytes` : ' bytes'}.`], { unit: 'bytes' });
    }],
    [1700, 110, (r) => {
      const [E, a] = pick(r, [[80, 0.05], [50, 0.2], [40, 0.3], [25, 0.6], [62.5, 0.12]]), L = 10 * int(r, 10, 150), R = pick(r, [10, 20, 50, 100, 1000]), t = (L * 8) / R, d = a * t * 200;
      return N(`CSMA/CD efficiency is about $1/(1 + 5a)$, where $a$ is propagation delay divided by frame transmission time. Frames are ${n(L)} bytes, the rate is ${n(R)} Mbps and signals travel at $2 \\times 10^8$ m/s. What is the longest cable, in metres, that keeps efficiency at ${E}% or more?`, d, [`$1 + 5a = 100/${E} = ${100 / E}$, so $a = ${a}$.`, `A frame takes $${L * 8} / ${R} = ${n(t).replaceAll(',', '')}$ µs to send.`, `Propagation may take $${a} \\times ${n(t).replaceAll(',', '')} = ${n(a * t, 3).replaceAll(',', '')}$ µs.`, `At 200 m per µs that is ${n(d)} m.`], { unit: 'm', near: 0.5 });
    }]),
  sk('random-access', 'Random access and backoff',
    [1400, 70, (r) => {
      const p = range(1, 3).map(() => pick(r, [0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9])), t = p.map((x, i) => p.reduce((a, y, j) => a * (i === j ? y : 1 - y), 1)), idle = p.reduce((a, y) => a * (1 - y), 1), hit = r() < 0.5, a = 100 * (hit ? 1 - idle - sum(t) : sum(t)); if (a < 1) return null;
      return N(`Three stations share a slotted channel. In each slot A sends with probability ${p[0]}, B with ${p[1]} and C with ${p[2]}, independently. ${hit ? 'Two or more sending at once is a collision. What percentage of slots have a collision' : 'A slot succeeds when exactly one of them sends. What percentage of slots succeed'}, to 1 decimal place?`, a, ['Exactly one sends when that station sends and the other two stay silent.', `Only A: ${round(t[0], 4)}. Only B: ${round(t[1], 4)}. Only C: ${round(t[2], 4)}.`, `They add to ${round(sum(t), 4)}${hit ? '' : `, or ${round(a, 1)}%`}.`, ...(hit ? [`Nobody sends in $${p.map((x) => round(1 - x, 2)).join(' \\times ')} = ${round(idle, 4)}$ of slots.`, `The rest are collisions: $1 - ${round(sum(t), 4)} - ${round(idle, 4)}$, or ${round(a, 1)}%.`] : [])], { unit: '%', near: 0.1 });
    }],
    [1850, 130, (r) => {
      const i = int(r, 1, 8), j = int(r, 2, 8), A = 2 ** i, B = 2 ** j, d = int(r, 1, 32), hit = sum(range(0, A - 1).map((x) => Math.max(0, B - x - d))); if (!hit) return null; const m = Math.min(A, B - d), a = (100 * hit) / (A * B);
      return N(`Ethernet stations wait k slots after a collision, with k picked evenly from 0 to $2^n - 1$ after a station's n-th collision in a row. A has just had ${i} and B has just had ${j}. What is the probability that A's wait is at least ${d} slot${d > 1 ? 's' : ''} shorter than B's? Give a percentage to 1 decimal place.`, a, [`A picks from ${A} values and B from ${B}, so there are $${A} \\times ${B} = ${A * B}$ equally likely pairs.`, `If A picks $k$, B needs at least $k + ${d}$: that leaves $${B - d} - k$ choices while positive.`, `Summing over the ${m} useful value${m > 1 ? 's' : ''} of $k$: $${B - d}${m > 3 ? ` + \\dots + ${B - d - m + 1}` : range(1, m - 1).map((i) => ` + ${B - d - i}`).join('')} = ${hit}$.`, `$${hit} / ${A * B} = ${round(a, 1)}\\%$`], { unit: '%', near: 0.1 });
    }]),
  sk('lan-domains', 'Collision and broadcast domains',
    [1350, 60, (r) => domains(r, false)],
    [1650, 100, (r) => domains(r, true)]));

ch(7, 'Ethernet',
  sk('wire-efficiency', 'Efficiency on the wire',
    [1400, 70, (r) => {
      const p = r() < 0.2 ? int(r, 1, 45) : int(r, 46, 1500), tag = r() < 0.4 ? 4 : 0, min = 46 - tag, body = Math.max(p, min), w = body + 18 + tag + 20, a = (100 * p) / w;
      return F(`An Ethernet frame carries ${n(p)} bytes of payload${tag ? ' and an 802.1Q tag' : ', untagged'}. A frame must be at least 64 bytes from destination address to check sequence, padded if need be. Counting the 8-byte preamble and 12-byte gap, how many byte-times does it use? What percentage of them is payload, to 1 decimal place?`, [['Byte-times', w], ['Payload %', a, 0.1]], [p < min ? `Header${tag ? ', 4-byte tag' : ''} and check sequence are ${18 + tag} bytes, so the payload is padded from ${p} to ${min}.` : `Header${tag ? ', 4-byte tag' : ''} and check sequence add ${18 + tag} bytes. No padding is needed.`, `The frame is $${body} + ${18 + tag} = ${body + 18 + tag}$ bytes.`, `Add 20 for preamble and gap: ${w} byte-times.`, `$${p} / ${w} = ${round(a, 1)}\\%$`]);
    }],
    [1600, 90, (r) => {
      const R = pick(r, [100, 1000, 10000]), tag = r() < 0.5 ? 4 : 0, k = int(r, 100, 1500), w = k + 38 + tag, a = (R * (k - 40)) / w;
      return N(`A ${n(R)} Mbps Ethernet link carries back-to-back IPv4 packets of ${n(k)} bytes, each holding a TCP segment with no options${tag ? '. Every frame has an 802.1Q tag' : ', in untagged frames'}. Preamble and gap take 20 byte-times a frame. What rate of application data does the link deliver, in Mbps, to the nearest whole number?`, a, [`Each packet holds $${k} - 40 = ${k - 40}$ bytes of data.`, `On the wire it takes $${k} + 18${tag ? ' + 4' : ''} + 20 = ${w}$ byte-times.`, `$${R} \\times ${k - 40} / ${w} = ${round(a, 1)}$ Mbps`], { unit: 'Mbps', near: R / 1000 + 0.5 });
    }]),
  sk('vlans', 'Tags, trunks and native VLANs',
    [1500, 80, (r) => {
      const v = sample(r, range(2, 60).map((x) => x * 5), 3), ports = range(1, 7).map((id) => { const trunk = r() < 0.3; if (!trunk) return { id, vlan: pick(r, v) }; const allow = sample(r, v, 2).sort(by((x) => x)); return { id, trunk, allow, native: pick(r, allow) }; });
      const from = pick(r, ports.filter((p) => !p.trunk)); if (!from || !ports.some((p) => p.trunk && p.allow.includes(from.vlan))) return null;
      const out = ports.filter((p) => p !== from && (p.trunk ? p.allow.includes(from.vlan) : p.vlan === from.vlan)), say = out.map((p) => `${p.id}${p.trunk && p.native !== from.vlan ? 'T' : 'U'}`).join(' '); if (out.length < 2) return null;
      return T(`A broadcast frame arrives untagged on port ${from.id}. Which ports does the switch send it out of, and is it tagged? List the ports in order, each followed by T for tagged or U for untagged. A trunk sends its native VLAN untagged.`, say, 'like 2U 5T 6U', [`Port ${from.id} is an access port, so the frame belongs to VLAN ${from.vlan}.`, `It goes to every other access port in VLAN ${from.vlan}, untagged, and every trunk that allows VLAN ${from.vlan}.`, `On a trunk it is tagged unless ${from.vlan} is that trunk's native VLAN.`, `Answer: ${say}.`], { show: tab(['Port', 'Mode', 'VLANs', 'Native'], ports.map((p) => (p.trunk ? [p.id, 'trunk', p.allow.join(' '), p.native] : [p.id, 'access', p.vlan, '·']))) });
    }],
    [1700, 90, (r) => {
      const v = sample(r, range(1, 40), 3).sort(by((x) => x)), X = v.map(() => int(r, 2, 30)), Y = v.map(() => int(r, 2, 30)), [i, j] = sample(r, [0, 1, 2], 2), s = r() < 0.6 ? i : int(r, 0, 2), land = s === i ? j : s, a = X[s] - 1 + Y[land];
      return N(`Switches X and Y are joined by one trunk that carries all these VLANs. By mistake X uses native VLAN ${v[i]} and Y uses native VLAN ${v[j]}. Native frames cross untagged, others tagged. A host on X in VLAN ${v[s]} sends a broadcast. How many other hosts receive it?`, a, [`On X, the other ${X[s] - 1} hosts in VLAN ${v[s]} get it.`, s === i ? `VLAN ${v[s]} is X's native VLAN, so the frame crosses with no tag. Y puts it in its own native VLAN, ${v[j]}.` : `VLAN ${v[s]} isn't native on X, so the frame crosses with tag ${v[s]} and Y keeps it there.`, `On Y, ${Y[land]} hosts in VLAN ${v[land]} get it.`, `$${X[s] - 1} + ${Y[land]} = ${a}$`], { show: tab(['VLAN', 'Hosts on X', 'Hosts on Y'], v.map((x, k) => [x, X[k], Y[k]])), unit: 'hosts' });
    }]));

ch(8, 'Switching and the spanning tree',
  sk('mac-learning', 'MAC learning tables',
    [1400, 80, (r) => {
      const h = 'ABCDE', fr = range(1, 7).map(() => { const s = pick(r, h); return [s, r() < 0.12 ? '*' : pick(r, [...h].filter((x) => x !== s))]; }), seen = new Set(), flood = []; fr.forEach(([s, d], i) => { seen.add(s); if (!seen.has(d)) flood.push(i + 1); }); if (!fr.some((f) => f[1] !== '*' && !flood.includes(fr.indexOf(f) + 1))) return null;
      return F('Hosts A to E each have their own port on a switch whose MAC table is empty. These frames arrive in order, source first, and * means broadcast. How many of them go out of every port but the one they came in on? How many entries does the table hold at the end?', [['Frames flooded', flood.length], ['Entries', seen.size]], ['For each frame the switch learns the source, then looks up the destination.', 'It floods broadcasts and any destination that has not yet been a source.', `Flooded: frame${flood.length > 1 ? 's' : ''} ${list(flood)}.`, `Sources seen: ${[...seen].sort().join(', ')}, so ${seen.size} entries.`], { show: code(fr.map(([s, d], i) => `${i + 1}  ${s} > ${d}`)) });
    }],
    [1700, 130, (r) => {
      const side = (x) => ('ABC'.includes(x) ? 0 : 1), h = 'ABCDEF', fr = range(1, 8).map(() => { const s = pick(r, h); return [s, pick(r, [...h].filter((x) => x !== s))]; }), k = [new Set(), new Set()], cross = [];
      fr.forEach(([s, d], i) => { const me = side(s); k[me].add(s); const go = !k[me].has(d) || side(d) !== me; if (go) { cross.push(i + 1); k[1 - me].add(s); } }); const local = fr.filter(([s, d]) => side(s) === side(d)).length; if (local < 3 || !fr.some(([s, d], i) => side(s) === side(d) && cross.includes(i + 1))) return null;
      return F('A, B and C are on switch 1. D, E and F are on switch 2. One cable joins the switches, and both MAC tables start empty. These frames are sent in order, source first. How many of them travel over the cable? How many entries does switch 1 hold at the end?', [['Cross the cable', cross.length], ['Entries on switch 1', k[0].size]], ['A frame between switches always crosses.', 'A frame between two hosts on one switch crosses only when that switch has not yet learned the destination, so it floods.', `Those that cross: ${list(cross)}.`, 'A switch learns a remote host only from a frame that actually reaches it.', `Switch 1 knows ${[...k[0]].sort().join(', ')}.`], { show: code(fr.map(([s, d], i) => `${i + 1}  ${s} > ${d}`)) });
    }]),
  sk('spanning-tree', 'Spanning tree elections',
    [1650, 110, (r) => {
      const { g, pr, root, p, says } = tree(r), ask = sample(r, g.ids.filter((x) => x !== root), 3).sort();
      return F(`Five switches run spanning tree over these links, labelled with their costs. ${says} The lowest bridge ID wins, priority first, then MAC address. MAC addresses rise in alphabetical order. What are the root path costs of ${list(ask)}?`, ask.map((x) => [x, p.d[x]]), [`The root is ${root}, with ${uniq(Object.values(pr)).length > 1 && Object.values(pr).filter((x) => x === pr[root]).length === 1 ? 'the lowest priority' : 'the lowest priority and then the lowest MAC address'}.`, ...ask.map((x) => `${x}: ${route(p, x).reverse().join(' to ')}, cost ${p.d[x]}.`)], { show: drawn(g.ids, g.edges), data: { pr } });
    }],
    [2000, 180, (r) => {
      const { g, pr, root, p, says } = tree(r), id = (x) => pr[x] * 100 + AZ.indexOf(x), rp = Object.fromEntries(g.ids.filter((x) => x !== root).map((x) => [x, nextTo(g.edges, x).map(([y, w]) => [p.d[y] + w, id(y), y]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][2]]));
      const blocked = g.edges.filter(([a, b]) => rp[a] !== b && rp[b] !== a).map(([a, b]) => (p.d[a] - p.d[b] || id(a) - id(b)) > 0 ? a + b : b + a).sort(), a = blocked.join(' ');
      return T(`Five switches run spanning tree over these links, labelled with their costs. ${says} MAC addresses rise in alphabetical order, and equal-cost choices go to the lower bridge ID. Which ports block? Write each as its switch then the switch at the far end, in alphabetical order.`, a, 'like CB ED', [`The root is ${root}.`, `Root ports: ${Object.entries(rp).map(([x, y]) => `${x} towards ${y} (cost ${p.d[x]})`).join(', ')}.`, `Links that are nobody's root port: ${blocked.map((x) => [...x].sort().join('')).join(', ')}.`, 'On each of those, the end with the lower root path cost is designated, or the lower bridge ID on a tie. The other end blocks.', `Blocking: ${a}.`], { show: drawn(g.ids, g.edges), data: { pr } });
    }]));
function tree(r) {
  const g = mesh(r, 5, int(r, 6, 7), (q) => pick(q, [2, 4, 4, 19, 19, 100])), low = sample(r, g.ids, int(r, 0, 2)), pr = Object.fromEntries(g.ids.map((x) => [x, low.includes(x) ? pick(r, [4096, 8192, 24576]) : 32768])), root = [...g.ids].sort((a, b) => pr[a] - pr[b] || (a < b ? -1 : 1))[0], p = paths(g.ids, g.edges, root);
  return { g, pr, root, p, says: low.length ? `Priorities are ${list(low.sort().map((x) => `${pr[x]} on ${x}`))}, and 32768 on the rest.` : 'All have priority 32768.' };
}

ch(9, 'ARP and neighbour discovery',
  sk('arp-target', 'Who gets asked',
    [1450, 80, (r) => {
      const p = int(r, 25, 29), [base, S] = netOf(r, p), h = sample(r, range(2, S - 2), 2).map((x) => base + x), same = r() < 0.4, gw = base + 1, far = same ? h[1] : base + pick(r, [-1, 1]) * S + int(r, 2, S - 2); if (Math.floor(far / 256) !== Math.floor(base / 256)) return null;
      const steps = [`${mask(p)} is a /${p}, so subnets step by ${S} in the last byte.`, `The host is in ${ip(base)} to ${ip(base + S - 1)}.`, same ? `The target ${ip(far)} is inside, so the host asks for it directly.` : `The target ${ip(far)} is outside, so the frame must go to the gateway, ${ip(gw)}.`];
      return T(`A host is ${ip(h[0])} with mask ${mask(p)} and default gateway ${ip(gw)}. Its ARP cache is empty and it sends a packet to ${ip(far)}. Which IP address does its first ARP request ask about?`, ip(same ? far : gw), 'an IPv4 address, like 10.0.1.5', steps);
    }],
    [1700, 110, (r) => {
      const k = int(r, 2, 9), known = sample(r, range(0, k), int(r, 0, Math.min(4, k - 1))).sort(by((x) => x)), miss = k + 1 - known.length, name = (i) => (i === 0 ? 'A' : `R${i}`), reply = r() < 0.55, a = 2 * miss, q = int(r, 2, 40);
      return N(`Host A reaches host B through routers R1 to R${k}, in that order. ${known.length ? `Only ${list(known.map(name))} know${known.length > 1 ? '' : 's'} the MAC address of the next hop towards B. No other ARP entries exist.` : 'Every ARP cache is empty.'} A sends B ${q} packets${reply ? ' and B replies to each' : ''}. Entries never expire, and whoever is asked saves the asker's address. How many ARP frames are sent?`, reply ? a + 0 + 2 * known.length : a, [`There are ${k + 1} links on the path, and each needs its next hop's MAC address once.`, known.length ? `${known.length} of them ${known.length > 1 ? 'are' : 'is'} already known going towards B, leaving ${miss} exchanges of 2 frames.` : `That is ${miss} exchanges, each a request and a reply.`, ...(reply ? [known.length ? `Coming back, a device can answer without ARP only where it saw a request on that link. The ${known.length} skipped exchange${known.length > 1 ? 's' : ''} must now happen in reverse.` : 'Coming back, every device already saved the sender of the request it answered, so no ARP is needed.'] : ['Later packets use the cached entries.']), `Total ${reply ? a + 2 * known.length : a} frames.`], { data: { k, known, reply }, unit: 'frames' });
    }]),
  sk('solicited-node', 'Solicited-node multicast',
    [1500, 70, (r) => {
      const f = [0x2001, 0xdb8, int(r, 1, 0xfff), 0, r() < 0.5 ? 0 : int(r, 1, 0xffff), int(r, 0, 0xffff), int(r, 0, 0xffff), int(r, 1, 0xffff)], low = [f[6] & 0xff, f[7]], g = six([0xff02, 0, 0, 0, 0, 1, 0xff00 + low[0], low[1]]), m = `33:33:ff:${hex(low[0], 2)}:${hex(low[1]).match(/../g).join(':')}`, macq = r() < 0.5;
      return macq ? T(`A host wants the MAC address of ${six(f)} and sends a neighbour solicitation to the target's solicited-node group. What is the destination MAC address of the frame?`, m, 'like 33:33:00:00:00:01', ['The group is ff02::1:ff followed by the last 24 bits of the target.', `Written in full, the last two fields are ${hex(f[6])}:${hex(f[7])}, so the last 24 bits are ${hex(low[0], 2)}${hex(low[1])}.`, `The MAC address is 33:33 plus the last 32 bits of the group: ${m}.`])
        : T(`What is the solicited-node multicast address of ${six(f)}? Give the shortest standard form.`, g, 'like ff02::1', [`Written in full, the last two fields are ${hex(f[6])}:${hex(f[7])}, so the last 24 bits are ${hex(low[0], 2)}${hex(low[1])}.`, 'Put them after the prefix ff02::1:ff00:0/104.', `That is ${g}, with leading zeros dropped in each field.`]);
    }],
    [1700, 110, (r) => {
      const lo = [int(r, 0, 255), int(r, 0x100, 0xffff)], t = [0x2001, 0xdb8, 0, int(r, 1, 9), int(r, 0, 0xffff), int(r, 0, 0xffff), int(r, 1, 255) * 256 + lo[0], lo[1]];
      const make = () => { const u = [...t], k = int(r, 0, 5); if (k === 0) { u[4] = int(r, 0, 0xffff); u[6] = int(r, 1, 255) * 256 + lo[0]; } else if (k === 1) u[6] = int(r, 1, 255) * 256 + lo[0]; else if (k === 2) u[6] = (t[6] & 0xff00) + ((lo[0] + int(r, 1, 200)) & 255); else if (k === 3) u[7] = t[7] ^ (1 << int(r, 0, 15)); else if (k === 4) { u[0] = 0xfe80; u[1] = 0; u[3] = 0; } else u[5] = int(r, 0, 0xffff); return u; };
      const hosts = range(1, 5).map(make), txt = hosts.map(six), join = hosts.filter((u) => (u[6] & 255) === lo[0] && u[7] === lo[1]); if (uniq([...txt, six(t)]).length < 6 || !join.length) return null;
      return N(`A host looks up ${six(t)} by neighbour discovery. Its request goes to the target's solicited-node group. Of the five other addresses below, each on a different host on the same link, how many belong to hosts whose network cards accept the frame?`, join.length, [`The group is set by the last 24 bits of the target, ${hex(lo[0], 2)}${hex(lo[1])}.`, 'A host joins the group for every address it has, so any address with the same last 24 bits accepts it. The rest of the address makes no difference.', `Matching: ${list(join.map(six))}.`, `So ${join.length}.`], { show: code(txt), data: { t, hosts } });
    }]));
function netOf(r, p) { const base = net(quad(192, 168, int(r, 0, 255), int(r, 0, 255)), p); return [base, size(p)]; }

ch(10, 'WiFi and wireless LANs',
  sk('airtime', 'Airtime overhead',
    [1550, 90, (r) => {
      const L = 20 * int(r, 5, 115), R = pick(r, [54, 100, 120, 150, 200, 300, 400, 600]), pre = pick(r, [20, 40, 44, 48]), t = 34 + 67.5 + pre + 10 + 24, d = (L * 8) / R, a = (L * 8) / (t + d);
      return N(`Each WiFi frame carries ${n(L)} bytes at ${R} Mbps. Around it come DIFS of 34 µs, an average backoff of 67.5 µs, a preamble of ${pre} µs, SIFS of 10 µs and an ACK of 24 µs. Ignore headers. What throughput does one busy sender get, in Mbps, to 1 decimal place?`, a, [`Fixed time: $34 + 67.5 + ${pre} + 10 + 24 = ${t}$ µs.`, `The data takes $${L * 8} / ${R} = ${round(d, 1)}$ µs.`, `$${L * 8}$ bits in ${round(t + d, 1)} µs is ${round(a, 1)} Mbps.`], { unit: 'Mbps', near: 0.15 });
    }],
    [1850, 130, (r) => {
      const L = 100 * int(r, 5, 15), R = pick(r, [200, 300, 400, 600, 800, 1200]), t = pick(r, [150, 160, 175, 180, 200]), e = pick(r, [50, 60, 70, 75, 80, 90]), need = (t * e * R) / ((100 - e) * L * 8), k = Math.ceil(need - 1e-9); if (k < 2 || k > 64 || Math.abs(need - Math.round(need)) < 0.02) return null;
      return N(`Every WiFi transmission costs ${t} µs of fixed overhead, however much it carries. Data goes at ${n(R)} Mbps. A sender can pack several ${n(L)}-byte frames into one transmission. How many frames must it pack to reach at least ${e}% of the link rate? Ignore headers.`, k, [`One frame takes $${L * 8} / ${R} = ${round((L * 8) / R, 2)}$ µs.`, `Data time must be at least ${e}% of the total, so it must be at least $${t} \\times ${e} / ${100 - e} = ${round((t * e) / (100 - e), 1)}$ µs.`, `$${round((t * e) / (100 - e), 1)} / ${round((L * 8) / R, 2)} = ${round(need, 2)}$, so ${k} frames.`], { unit: 'frames' });
    }]),
  sk('airtime-share', 'Slow clients and shared air',
    [1650, 90, (r) => {
      const [a, b] = sample(r, [5, 6, 10, 12, 20, 24, 25, 40, 50, 60, 100, 120, 150, 200, 300], 2), nA = int(r, 1, 3), nB = int(r, 1, 2), each = 1 / (nA / a + nB / b);
      return F(`${nA} client${nA > 1 ? 's' : ''} at ${a} Mbps and ${nB} at ${b} Mbps download from one access point. It sends each client equal-sized frames in turn. Ignore overhead. What throughput does each client get? What percentage of the airtime goes on frames sent at ${Math.min(a, b)} Mbps? Give both to 1 decimal place.`, [['Each client', each, 0.06, 'Mbps'], ['Airtime', (100 * (a < b ? nA / a : nB / b)) * each, 0.3, '%']], ['Equal frames in turn means equal throughput, not equal time.', `Sending 1 Mbit to each client takes $${nA}/${a} + ${nB}/${b} = ${round(1 / each, 4)}$ s.`, `So each gets $1 / ${round(1 / each, 4)} = ${round(each, 1)}$ Mbps.`, `Frames at ${Math.min(a, b)} Mbps take ${round((100 * (a < b ? nA / a : nB / b)) * each, 1)}% of the time.`]);
    }],
    [1900, 130, (r) => {
      const [s, f] = sample(r, [6, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 50, 60, 80, 100, 120, 150, 200, 300], 2).sort(by((x) => x)), ns = int(r, 1, 3), nf = int(r, 1, 5); if (f < 2 * s) return null; const eq = (ns + nf) / (ns / s + nf / f), fair = (ns * s + nf * f) / (ns + nf);
      return F(`An access point serves ${ns} client${ns > 1 ? 's' : ''} at ${s} Mbps and ${nf} at ${f} Mbps, all downloading. It now sends equal-sized frames in turn. It could give every client equal airtime instead. Ignore overhead. What is the total throughput each way, in Mbps, to 1 decimal place?`, [['Equal frames', eq, 0.1], ['Equal airtime', fair, 0.1]], [`Equal frames: 1 Mbit each takes $${ns}/${s} + ${nf}/${f} = ${round(ns / s + nf / f, 4)}$ s, for ${ns + nf} Mbit.`, `That is ${round(eq, 1)} Mbps in total.`, `Equal airtime: each client gets $1/${ns + nf}$ of its own rate.`, `$(${ns} \\times ${s} + ${nf} \\times ${f}) / ${ns + nf} = ${round(fair, 1)}$ Mbps`]);
    }]));

// ============================================================ Part 3: the network layer
function cut(len, off, mf, mtu) { const m = Math.floor((mtu - 20) / 8) * 8, out = []; for (let at = 0; ;) { const last = len - at <= mtu - 20, z = last ? len - at : m; out.push({ size: z, off: off + at / 8, mf: last ? mf : 1 }); at += z; if (last) return out; } }
ch(11, 'IPv4: the Internet Protocol',
  sk('fragmentation', 'Fragmentation',
    [1550, 100, (r) => {
      const mtu = pick(r, [576, 620, 800, 1000, 1006, 1280, 1400, 1492, 1500]), len = int(r, mtu + 1, 9000), f = cut(len - 20, 0, 0, mtu), last = f.at(-1);
      return F(`An IPv4 packet of ${n(len)} bytes, with a 20-byte header, meets a link with an MTU of ${n(mtu)}. The router makes every fragment as large as it can. How many fragments are there? What is the offset field of the last one, and its total length?`, [['Fragments', f.length], ['Offset field', last.off], ['Total length', last.size + 20, 0, 'bytes']], [`The payload is $${len} - 20 = ${len - 20}$ bytes.`, `Each fragment has room for ${mtu - 20} bytes, but all except the last must carry a multiple of 8: ${f[0].size}.`, `$${len - 20} / ${f[0].size}$ needs ${f.length} fragments.`, `The last starts at byte ${last.off * 8}, so its offset field is $${last.off * 8} / 8 = ${last.off}$.`, `It carries ${last.size} bytes, so its total length is ${last.size + 20}.`]);
    }],
    [1900, 170, (r) => {
      const [m2, m1] = sample(r, [576, 620, 800, 1000, 1006, 1280, 1400, 1492, 1500, 2000], 2).sort(by((x) => x)), len = int(r, m1 + 1, 6000), a = cut(len - 20, 0, 0, m1), b = a.flatMap((x) => cut(x.size, x.off, x.mf, m2)); if (b.length === a.length || a.length < 2) return null;
      const parts = a.map((x) => cut(x.size, x.off, x.mf, m2).length);
      return F(`An IPv4 packet of ${n(len)} bytes, with a 20-byte header, crosses a link with an MTU of ${n(m1)} and then one with an MTU of ${n(m2)}. Each router makes fragments as large as it can and never joins them up again. How many fragments reach the destination, and how many bytes is that in total, counting IP headers?`, [['Fragments', b.length], ['Total bytes', len - 20 + 20 * b.length]], [`First link: ${a.length} fragments carrying ${uniq(a.map((x) => x.size)).join(' or ')} bytes.`, `Second link: a fragment can carry at most ${Math.floor((m2 - 20) / 8) * 8} bytes${m2 % 8 === 4 ? '' : `, or ${m2 - 20} if it is the last piece of its parent`}.`, `The ${a.length} fragments split into ${parts.join(', ')}: ${b.length} in all.`, `Bytes: $${len - 20} + ${b.length} \\times 20 = ${len - 20 + 20 * b.length}$.`]);
    }]),
  sk('header-hops', 'The checksum after each hop',
    [1750, 100, (r) => {
      const k = int(r, 1, 14), c = r() < 0.4 ? int(r, 0x10000 - k * 256, 0xfffe) : int(r, 0x0101, 0xf0ff), a = fold(c + k * 256), H = (x) => hex(x).toUpperCase(), back = r() < 0.4;
      if (back) return T(`An IPv4 header reaches you with checksum ${H(a)}, in hex. It has crossed ${k} router${k > 1 ? 's' : ''}, and each changed only the TTL and the checksum. What was the checksum when it was sent?`, H(c), '4 hex digits, like 1A2F', ['TTL is the high byte of its 16-bit word, so each hop lowers that word by 0100.', `The checksum rises by the same amount: ${k} hop${k > 1 ? 's' : ''} add ${H(k * 256)}.`, c + k * 256 > 0xffff ? `${H(a)} is smaller than that, so a carry was wrapped round: ${H(a)} − 0001 + 10000 − ${H(k * 256)} = ${H(c)}.` : `${H(a)} − ${H(k * 256)} = ${H(c)}`]);
      return T(`An IPv4 header leaves its source with checksum ${H(c)}, in hex. It crosses ${k} router${k > 1 ? 's' : ''}, and each changes only the TTL and the checksum. What checksum does it carry then?`, H(a), '4 hex digits, like 1A2F', ['TTL is the high byte of its 16-bit word, so each hop lowers that word by 0100.', `The checksum is a complement, so it rises by the same amount: ${k} hop${k > 1 ? 's' : ''} add ${H(k * 256)}.`, `${H(c)} + ${H(k * 256)} = ${H(c + k * 256)}`, ...(c + k * 256 > 0xffff ? [`Wrap the carry round: ${H(a)}.`] : [])]);
    }]));

ch(12, 'Addressing, subnetting and CIDR',
  sk('subnet-ranges', 'Ranges and sizes',
    [1300, 60, (r) => {
      const p = pick(r, [17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29]), x = private10(r) + int(r, 1, 254), b = net(x, p), e = b + size(p) - 1, q = int(r, 0, 2), oct = p > 24 ? 'last' : 'third', st = p > 24 ? size(p) : size(p) / 256;
      const steps = (a) => [`/${p} leaves ${32 - p} host bits, so blocks step by ${st} in the ${oct} byte.`, `The block is ${ip(b)} to ${ip(e)}.`, a];
      if (q === 0) return T(`What is the broadcast address of the subnet that holds ${ip(x)}/${p}?`, ip(e), 'an IPv4 address, like 10.0.1.5', steps(`Broadcast is the last address: ${ip(e)}.`));
      if (q === 1) return T(`What is the network address of the subnet that holds ${ip(x)}/${p}?`, ip(b), 'an IPv4 address, like 10.0.1.5', steps(`The network address is the first: ${ip(b)}.`));
      return T(`What is the highest address a host can use in the subnet that holds ${ip(x)}/${p}?`, ip(e - 1), 'an IPv4 address, like 10.0.1.5', steps(`The last address is for broadcast, so the highest host is ${ip(e - 1)}.`));
    }],
    [1650, 110, (r) => {
      const p = int(r, 18, 23), b = net(private10(r), p), need = range(1, int(r, 3, 5)).map(() => pick(r, [int(r, 5, 30), int(r, 30, 126), int(r, 100, 500)])), pl = need.map((h) => 32 - Math.ceil(Math.log2(h + 2))), tot = sum(pl.map(size)); if (tot > size(p) || uniq(need).length < need.length) return null;
      const o = need.map((h, i) => [h, pl[i]]).sort((x, y) => y[0] - x[0]); let at = b; const got = o.map(([h, q]) => { const a = at; at += size(q); return [h, q, a]; }), w = got.at(-1);
      return T(`You divide ${cidr(b, p)} into one subnet for each of these host counts: ${need.join(', ')}. Each subnet is the smallest that fits, allowing for its network and broadcast addresses. You hand them out from the start of the block, largest first, with no gaps. Which subnet goes to the ${w[0]} hosts?`, cidr(w[2], w[1]), 'a prefix, like 10.0.4.0/26', [`Sizes needed: ${got.map(([h, q]) => `${h} hosts take a /${q}`).join(', ')}.`, `In order: ${got.map(([, q, a]) => cidr(a, q)).join(', ')}.`, `The smallest comes last: ${cidr(w[2], w[1])}.`]);
    }]),
  sk('longest-prefix', 'Longest-prefix match',
    [1500, 90, (r) => {
      const t = routes(r); if (!t) return null; const nest = r() < 0.75 ? t.rows.filter((x) => x.p > 19) : t.rows, w = pick(r, nest), x = w.b + int(r, 0, size(w.p) - 1), m = t.rows.filter((y) => inside(x, y.b, y.p)).sort(by((y) => -y.p)); if (m.length < 2) return null;
      return T(`Which next hop does this router use for ${ip(x)}?`, m[0].hop, 'a letter', [`Entries that contain ${ip(x)}: ${m.map((y) => `${ip(y.b)}/${y.p}`).join(', ')}.`, `The longest match wins, whatever the order of the table: /${m[0].p}.`, `Next hop ${m[0].hop}.`], { show: tab(['Prefix', 'Next hop'], t.rows.map((y) => [`${ip(y.b)}/${y.p}`, y.hop])) });
    }],
    [1800, 140, (r) => {
      const t = routes(r); if (!t) return null; const rows = t.rows.filter((x) => x.p), own = (x) => size(x.p) - sum(rows.filter((y) => y.p > x.p && inside(y.b, x.b, x.p) && !rows.some((z) => z.p > x.p && z.p < y.p && inside(y.b, z.b, z.p) && inside(z.b, x.b, x.p))).map((y) => size(y.p))), hop = pick(r, uniq(rows.map((x) => x.hop))), mine = rows.filter((x) => x.hop === hop), a = sum(mine.map(own)); if (mine.every((x) => own(x) === size(x.p))) return null;
      return N(`This is a router's whole table, with no default route. How many destination addresses are sent to next hop ${hop}? Count every address, including network and broadcast ones.`, a, [`Entries for ${hop}: ${mine.map((x) => `${ip(x.b)}/${x.p} has ${n(size(x.p))} addresses`).join(', ')}.`, 'Longer prefixes inside an entry take their addresses away from it.', ...mine.filter((x) => own(x) !== size(x.p)).slice(0, 2).map((x) => `From ${ip(x.b)}/${x.p}, longer entries take ${n(size(x.p) - own(x))}, leaving ${n(own(x))}.`), `Total ${n(a)}.`], { show: tab(['Prefix', 'Next hop'], rows.map((y) => [`${ip(y.b)}/${y.p}`, y.hop])), unit: 'addresses' });
    }]),
  sk('aggregation', 'Covering and splitting ranges',
    [1700, 100, (r) => {
      const [x, y] = [private10(r) + int(r, 0, 254)].map((v) => [v, Math.floor(v / 65536) * 65536 + int(r, 0, 65535)])[0], [a, b] = x < y ? [x, y] : [y, x]; let p = 32; while (net(a, p) !== net(b, p)) p--; if (p < 17 || p > 30) return null; const oct = p >= 24 ? 3 : 2, A = ip(a).split('.')[oct], B = ip(b).split('.')[oct], w = p >= 24 ? p - 24 : p - 16;
      return T(`What is the longest prefix that contains both ${ip(a)} and ${ip(b)}?`, cidr(a, p), 'a prefix, like 10.0.4.0/26', [`They first differ in the ${oct === 3 ? 'last' : 'third'} byte: ${A} is ${bin(+A, 8)} and ${B} is ${bin(+B, 8)}.`, `Those agree in the first ${w} bit${w === 1 ? '' : 's'}, so ${p} bits match in all.`, `Clear the rest: ${cidr(a, p)}.`]);
    }],
    [2000, 170, (r) => {
      const base = private10(r), a = int(r, 0, 120), b = int(r, a + 20, 255), out = []; for (let x = a; x <= b;) { let s = 1; while (x % (s * 2) === 0 && x + s * 2 - 1 <= b) s *= 2; out.push([x, s]); x += s; } if (out.length < 4) return null;
      return N(`A firewall must match exactly the addresses ${ip(base + a)} to ${ip(base + b)}, both included. What is the smallest number of CIDR prefixes that covers them and nothing else?`, out.length, ['A block of size $2^k$ must start at a multiple of $2^k$. From the left, take the largest block that is aligned and still fits.', `Last bytes: ${out.map(([x, s]) => `${x}/${32 - Math.log2(s)}`).join(', ')}.`, `That is ${out.length} prefixes.`]);
    }]));
function routes(r) {
  const base = net(private10(r), 16), a = net(base + int(r, 0, 65535), int(r, 17, 19)), rows = [{ b: 0, p: 0 }, { b: base, p: 16 }], pa = pick(r, [17, 18, 19]), A = net(a, pa); rows.push({ b: A, p: pa }); const pb = int(r, pa + 1, 23), B = A + int(r, 0, 2 ** (pb - pa) - 1) * size(pb); rows.push({ b: B, p: pb }); const pc = int(r, pb + 1, 27); rows.push({ b: B + int(r, 0, 2 ** (pc - pb) - 1) * size(pc), p: pc }); const pd = int(r, 20, 26); rows.push({ b: base + int(r, 0, 2 ** (pd - 16) - 1) * size(pd), p: pd });
  if (uniq(rows.map((x) => `${x.b}/${x.p}`)).length < rows.length) return null; const hops = shuffle(r, ['A', 'B', 'C', 'D', pick(r, ['A', 'B', 'C']), pick(r, ['B', 'C', 'D'])]); rows.forEach((x, i) => { x.hop = hops[i]; }); return { rows: shuffle(r, rows) };
}

ch(13, 'IPv6',
  sk('ipv6-text', 'Writing addresses',
    [1400, 60, (r) => {
      const f = fields(r); if (six(f) === full6(f) || !six(f).includes('::')) return null; const runs = zeroRuns(f), tie = runs.filter((x) => x[1] === runs[0][1]).length > 1;
      return T(`Write ${full6(f)} in its shortest standard form.`, six(f), 'like 2001:db8::1', ['Drop leading zeros in each field.', `Use :: once, for the longest run of zero fields. Here that is ${runs[0][1]} fields${tie ? ', and the leftmost run wins the tie' : ''}.`, ...(runs.some((x) => x[1] === 1) ? ['A single zero field elsewhere stays as 0.'] : []), six(f)]);
    }],
    [1600, 80, (r) => {
      const f = fields(r), t = six(f); if (!t.includes('::')) return null; const p = pick(r, [36, 40, 44, 48, 52, 56, 60, 68, 72, 76, 80, 84, 100, 104, 108]), i = Math.floor(p / 16), m = f.map((x, j) => (j < i ? x : j > i ? 0 : p % 16 ? x & (0xffff << (16 - (p % 16))) & 0xffff : 0)); if (six(m) === t || (m[i] === 0 && p % 16)) return null;
      return T(`A host has the address ${t}/${p}. What is its network prefix, in the shortest standard form and without the /${p}?`, six(m), 'like 2001:db8:4::', [`In full, the address is ${full6(f)}.`, `${p} bits is ${i} whole field${i > 1 ? 's' : ''}${p % 16 ? ` and ${(p % 16) / 4} hex digit${p % 16 > 4 ? 's' : ''} of the next` : ''}.`, `Clear everything after that: ${full6(m)}.`, `Shortened: ${six(m)}.`]);
    }]),
  sk('ipv6-build', 'Building addresses',
    [1550, 90, (r) => {
      const m = [pick(r, [0x00, 0x02, 0x08, 0x3c, 0x52, 0xa4, 0xb8, 0xdc, 0x9e, 0x5e]), ...range(1, 5).map(() => int(r, 0, 255))], id = [((m[0] ^ 2) << 8) + m[1], (m[2] << 8) + 0xff, 0xfe00 + m[3], (m[4] << 8) + m[5]], ll = r() < 0.5, pre = ll ? [0xfe80, 0, 0, 0] : [0x2001, 0xdb8, int(r, 1, 0xffff), int(r, 0, 0xff)], a = six([...pre, ...id]), M = m.map((x) => hex(x, 2)).join(':');
      return T(`A network card has the MAC address ${M}. What ${ll ? 'link-local address' : `address does it form in ${six([...pre, 0, 0, 0, 0])}/64`} ${ll ? 'does it form ' : ''}using the EUI-64 method? Give the shortest standard form.`, a, 'like 2001:db8::1', [`Put ff:fe in the middle of the MAC address: ${[...m.slice(0, 3), 0xff, 0xfe, ...m.slice(3)].map((x) => hex(x, 2)).join(':')}.`, `Flip the second-lowest bit of the first byte: ${hex(m[0], 2)} becomes ${hex(m[0] ^ 2, 2)}.`, `The interface part is ${id.map((x) => hex(x)).join(':')}.`, `With the prefix${ll ? ' fe80::/64' : ''}: ${a}.`]);
    }],
    [1700, 110, (r) => {
      if (r() < 0.4) { const x = publicIp(r), v = [Math.floor(x / 65536), x % 65536], a = six([0x64, 0xff9b, 0, 0, 0, 0, ...v]); return T(`An IPv6-only host reaches the IPv4 server ${ip(x)} through NAT64 with the prefix 64:ff9b::/96. Which IPv6 address does it use? Write the last 32 bits in hex, in the shortest standard form.`, a, 'like 64:ff9b::1:2', [`Turn each byte into hex: ${ip(x)} is ${hex(v[0])}:${hex(v[1])}.`, 'Put that after the 96-bit prefix.', `Dropping leading zeros gives ${a}.`]); }
      const p = pick(r, [40, 44, 48, 52, 56]), sub = pick(r, [60, 64]), f = [0x2001, 0xdb8, int(r, 1, 0xff) * 256, 0, 0, 0, 0, 0]; if (p >= 48) f[2] += int(r, 0, 255); if (p === 44) f[2] += int(r, 0, 15) * 16; if (p === 52) f[3] = int(r, 1, 15) * 4096; if (p === 56) f[3] = int(r, 1, 255) * 256;
      const max = 2 ** Math.min(sub - p, 14), k = int(r, 17, 4000); if (k > max || k < 10) return null; let v = f[2] * 65536 + f[3] + (k - 1) * 2 ** (64 - sub); const g = [...f]; g[2] = Math.floor(v / 65536); g[3] = v % 65536; const a = `${six(g)}/${sub}`;
      return T(`A site is given ${six(f)}/${p} and divides it into /${sub} subnets, numbered from 1 in address order. What is subnet number ${n(k)}, in the shortest standard form?`, a, 'like 2001:db8:4::/64', [`Subnet 1 adds nothing, so number ${n(k)} adds ${n(k - 1)}, which is 0x${(k - 1).toString(16)}.`, sub === 64 ? 'A /64 step is 1 in the fourth field.' : 'A /60 step is 0x10 in the fourth field.', `The third and fourth fields become ${hex(g[2])}:${hex(g[3])}.`, a]);
    }]));
function zeroRuns(f) { const out = []; let c = 0, at = 0; f.forEach((x, i) => { if (!x) { if (!c) at = i; c++; } if (x || i === 7) { if (c) out.push([at, c]); c = 0; } }); return out.sort((a, b) => b[1] - a[1] || a[0] - b[0]); }
const fields = (r) => [0x2001, 0xdb8, ...range(1, 6).map(() => { const u = r(); return u < 0.45 ? 0 : u < 0.6 ? int(r, 1, 15) : u < 0.75 ? int(r, 16, 0xfff) : int(r, 0x1000, 0xffff); })];

ch(14, 'NAT: network address translation',
  sk('nat-table', 'The translation table',
    [1500, 90, (r) => {
      const h = range(1, 3).map((i) => `192.168.1.${10 + i * int(r, 1, 9)}`), s = ['203.0.113.7:443', '203.0.113.7:53', '198.51.100.9:443'], pub = 20000 + 100 * int(r, 0, 300), ps = sample(r, range(50000, 50400), 3); if (uniq(h).length < 3) return null;
      const fl = range(1, 6).map(() => [pick(r, h), pick(r, ps), pick(r, s)]), map = new Map(), out = fl.map(([a, p]) => { const k = `${a}:${p}`; if (!map.has(k)) map.set(k, pub + map.size); return map.get(k); }), i = int(r, 3, 5); if (map.size === 6 || map.size < 3) return null;
      return F(`A home router keeps one public port for each private address and port, whatever the destination. It gives out new ports in order, starting from ${pub}. These packets leave in order, and no entry expires. Which public port does packet ${i + 1} use? How many entries are there at the end?`, [[`Port of packet ${i + 1}`, out[i]], ['Entries', map.size]], ['The key is the private address and port together. A new destination does not need a new entry.', `Public ports for packets 1 to 6: ${out.join(', ')}.`, `Packet ${i + 1} uses ${out[i]}, and there are ${map.size} entries.`], { show: tab(['', 'Private source', 'Destination'], fl.map(([a, p, d], j) => [j + 1, `${a}:${p}`, d])) });
    }],
    [1750, 110, (r) => {
      const X = [7, 9, 12].map((k) => `203.0.113.${k + int(r, 0, 1) * 20}`), P = [443, 3478, 5000, 9000], sent = range(1, 2).map(() => [pick(r, X), pick(r, P)]), got = range(1, 6).map(() => (r() < 0.55 ? [pick(r, sent)[0], pick(r, P)] : [pick(r, X), pick(r, P)])); if (uniq([...got.map(String)]).length < 6 || String(sent[0]) === String(sent[1])) return null;
      const kind = pick(r, ['full', 'address', 'port']), ok = got.filter(([a, p]) => kind === 'full' || sent.some(([x, y]) => x === a && (kind === 'address' || y === p))), say = { full: 'lets in packets from anyone once the mapping exists', address: 'lets in packets only from addresses this host has sent to, from any port', port: 'lets in packets only from an address and port this host has sent to' }[kind]; if (!ok.length) return null;
      const what = (a, p) => `${a}:${p}`;
      return N(`From one local port, a host sends packets to ${what(...sent[0])} and ${what(...sent[1])}. Its NAT uses one public port for both, and ${say}. The six packets below then arrive at that public port. How many reach the host?`, ok.length, [`Contacted so far: ${what(...sent[0])} and ${what(...sent[1])}.`, kind === 'full' ? 'This NAT does not filter by source, so everything sent to the open port gets in.' : kind === 'address' ? 'Compare the address only, and ignore the port.' : 'Both the address and the port must match.', `Let in: ${ok.map((x) => what(...x)).join(', ')}.`, `So ${ok.length}.`], { show: code(got.map((x) => what(...x))), data: { kind, sent, got } });
    }]),
  sk('nat-capacity', 'Running out of ports',
    [1500, 75, (r) => {
      const ips = int(r, 2, 64), b = pick(r, [250, 256, 400, 500, 512, 600, 800, 1000, 1024, 1500, 2000, 2048, 3000, 4000]), use = 64512, per = Math.floor(use / b), subs = per * ips;
      const homes = subs * int(r, 1, 3) + int(r, 1, subs - 1);
      return r() < 0.5 ? N(`A carrier NAT has ${ips} public addresses. Each offers ports 1024 to 65535, handed to customers in fixed blocks of ${n(b)} ports. A block can't be split between two addresses. How many customers can it serve?`, subs, ['Each address has $65536 - 1024 = 64512$ usable ports.', `$64512 / ${b} = ${round(use / b, 2)}$, so ${per} whole blocks an address.`, `$${per} \\times ${ips} = ${n(subs).replaceAll(',', '')}$ customers.`], { unit: 'customers' })
        : N(`A carrier NAT hands each customer a fixed block of ${n(b)} ports. Each public address offers ports 1024 to 65535, and a block can't be split between two addresses. How many public addresses are needed for ${n(homes)} customers?`, Math.ceil(homes / per), ['Each address has $65536 - 1024 = 64512$ usable ports.', `That is $64512 / ${b}$, or ${per} whole blocks.`, `$${homes} / ${per} = ${round(homes / per, 2)}$, so ${n(Math.ceil(homes / per))} addresses.`], { unit: 'addresses' });
    }],
    [1700, 90, (r) => {
      const ips = int(r, 1, 6), ports = 1000 * int(r, 20, 60), life = pick(r, [2, 5, 8, 10, 20]), idle = pick(r, [30, 40, 60, 90, 120, 240]), a = Math.floor((ips * ports) / (life + idle)), one = r() < 0.5;
      return one ? N(`${ips === 1 ? 'A NAT with one public address' : `A NAT with ${ips} public addresses`} offers ${n(ports)} ports ${ips > 1 ? 'on each' : 'in all'}. Every connection goes to the same server address and port, so none can share a port. A connection lasts ${life} s on average, and its entry stays for ${idle} s more. What is the highest steady rate of new connections, in whole connections a second?`, a, [`Each connection holds a port for $${life} + ${idle} = ${life + idle}$ s.`, `Ports in use = rate × time held, so rate = $${ips * ports} / ${life + idle}$.`, `That is ${round((ips * ports) / (life + idle), 1)}, so ${n(a)} whole connections a second.`], { unit: 'a second' })
        : N(`Clients open ${n(a)} new connections a second through a NAT, all to one server address and port, so none can share a port. A connection lasts ${life} s on average, and its entry stays for ${idle} s more. Each public address offers ${n(ports)} ports. How many public addresses are needed on average load?`, Math.ceil((a * (life + idle)) / ports), [`Each connection holds a port for ${life + idle} s.`, `Ports in use: $${a} \\times ${life + idle} = ${a * (life + idle)}$.`, `$${a * (life + idle)} / ${ports} = ${round((a * (life + idle)) / ports, 2)}$, so ${Math.ceil((a * (life + idle)) / ports)}.`], { unit: 'addresses' });
    }]));

ch(15, 'ICMP and diagnostics',
  sk('traceroute', 'Reading traceroute',
    [1500, 80, (r) => {
      const h = int(r, 7, 14), silent = sample(r, range(2, h - 1), int(r, 1, 4)).sort(by((x) => x)), q = pick(r, [2, 3, 3, 5]), w = pick(r, [1, 2, 3, 5]), stop = r() < 0.4, cap = 30, a = stop ? (cap - h + 1 + silent.length) * q * w : silent.length * q * w;
      return N(`Traceroute sends ${q} probes for each TTL, one at a time, and waits ${w} s for a reply before giving up on a probe. The destination is ${h} hops away. Routers at hop${silent.length > 1 ? 's' : ''} ${list(silent)} never answer${stop ? `, and nor does the destination. It gives up after TTL ${cap}` : '. All the others do'}. How many seconds does it spend waiting for probes that time out?`, a, [stop ? `Silent TTLs: ${silent.length} router${silent.length > 1 ? 's' : ''}, plus every TTL from ${h} to ${cap}, which all reach the silent destination.` : `Only the ${silent.length} silent hop${silent.length > 1 ? 's' : ''} cost${silent.length > 1 ? '' : 's'} time.`, ...(stop ? [`That is $${silent.length} + ${cap - h + 1} = ${silent.length + cap - h + 1}$ TTLs.`] : []), `Each costs $${q} \\times ${w} = ${q * w}$ s, so ${a} s in all.`], { unit: 's' });
    }],
    [1750, 110, (r) => {
      const pre = int(r, 1, 4), L = int(r, 2, 4), t = int(r, 20, 255), names = range(1, pre).map((i) => `R${i}`), loop = range(1, L).map((i) => `R${pre + i}`), at = (k) => (k <= pre ? names[k - 1] : loop[(k - pre - 1) % L]), a = at(t), R0 = loop[0], hits = range(1, t).filter((k) => at(k) === R0).length;
      return F(`A faulty route makes packets go ${[...names, ...loop].join(' to ')}, then back to ${R0} and round again for ever. A packet leaves the host with TTL ${t}. Each router takes 1 off the TTL and drops the packet if that leaves 0. Which router drops it, and how many times does it arrive at ${R0}? Give the router's number.`, [['Router number', +a.slice(1)], [`Arrivals at ${R0}`, hits]], [`The packet is dropped at its ${t}th arrival at a router.`.replace(/(\d+)th/, (_, d) => `${d}${/1[123]$/.test(d) ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[d % 10] || 'th'}`), `${pre} arrival${pre > 1 ? 's are' : ' is'} before the loop, leaving ${t - pre} inside it.`, `$${t - pre} = ${Math.floor((t - pre - 1) / L)} \\times ${L} + ${((t - pre - 1) % L) + 1}$, so it dies at router ${((t - pre - 1) % L) + 1} of the loop, ${a}.`, `It reaches ${R0} on every lap: ${hits} times.`]);
    }]),
  sk('path-mtu', 'Finding the path MTU',
    [1450, 70, (r) => {
      const m = range(1, 4).map(() => pick(r, [1280, 1400, 1420, 1450, 1454, 1476, 1492, 1500, 1500, 4000, 9000, int(r, 1300, 1499)])), v = pick(r, [4, 6]), lo = Math.min(...m), h = v === 4 ? 20 : 40;
      return F(`Four links on a path have MTUs of ${m.map((x) => n(x)).join(', ')} bytes. What is the largest number of data bytes a ping can carry over IPv${v} without fragmenting? What is the largest TCP segment payload, with no options? An ICMP echo header is 8 bytes.`, [['Ping data', lo - h - 8], ['TCP payload', lo - h - 20]], [`The path MTU is the smallest: ${n(lo)}.`, `Ping: $${lo} - ${h} - 8 = ${lo - h - 8}$.`, `TCP: $${lo} - ${h} - 20 = ${lo - h - 20}$.`]);
    }],
    [1700, 100, (r) => {
      const m = [pick(r, [1500, 9000]), ...range(1, 5).map(() => pick(r, [1280, 1400, 1420, 1450, 1476, 1492, 1500, 1500, 4000, 9000]))]; let s = m[0]; const said = []; m.forEach((x) => { if (x < s) { s = x; said.push(x); } }); if (said.length < 1) return null; const sent = (at) => { let c = 0, z = m[0]; for (;;) { const i = m.findIndex((x) => x < z); if (i < 0) return c + m.length; c += i; z = m[i]; } }, w = sent();
      return F(`The links on a path have MTUs ${m.join(', ')}, in order. The sender sets Don't Fragment and starts at its own link's MTU. A router that can't forward a packet reports the next link's MTU, and the sender retries at that size. How many errors come back? How many links do all the tries cross in total, ignoring errors?`, [['Errors', said.length], ['Link crossings', w]], [`Each try is stopped by the first link smaller than the packet.`, `Sizes tried: ${[m[0], ...said].map((x) => n(x)).join(', ')}, so ${said.length} error${said.length > 1 ? 's' : ''}.`, `Links crossed on each try: ${(() => { const o = []; let z = m[0]; for (;;) { const i = m.findIndex((x) => x < z); if (i < 0) { o.push(m.length); return o.join(' + '); } o.push(i); z = m[i]; } })()} = ${w}.`]);
    }]));

ch(16, 'Routing: finding paths through a graph',
  sk('distance-vector', 'Distance vectors',
    [1600, 100, (r) => {
      const nb = ['B', 'C', 'D'], dst = ['E', 'F', 'G'], c = nb.map(() => int(r, 1, 12)), t = nb.map(() => dst.map(() => (r() < 0.12 ? null : int(r, 1, 20)))), best = dst.map((_, j) => nb.map((_, i) => (t[i][j] == null ? 1e9 : c[i] + t[i][j]))), out = best.map((l) => Math.min(...l)); if (out.some((x) => x > 1e6) || best.some((l) => l.filter((x) => x === Math.min(...l)).length > 1)) return null;
      return T(`Router A has links to B, C and D with costs ${list(c)}. Each has just sent A the distance vector shown, where a dot means unreachable. What are A's distances to E, F and G, and which neighbour does it use for each?`, out.map((x, j) => `${x}${nb[best[j].indexOf(x)]}`).join(' '), 'like 7B 12D 9C, in order E F G', dst.map((d, j) => `${d}: ${nb.map((b, i) => (t[i][j] == null ? `no route by ${b}` : `$${c[i]} + ${t[i][j]} = ${c[i] + t[i][j]}$ by ${b}`)).join(', ')}. Best is ${out[j]} by ${nb[best[j].indexOf(out[j])]}.`), { show: tab(['Sent by', ...dst], nb.map((b, i) => [b, ...t[i].map((x) => x ?? '·')])), data: { c } });
    }],
    [1950, 170, (r) => {
      const g = mesh(r, 5, int(r, 5, 6), (q) => int(q, 1, 12)), far = pick(r, ['D', 'E']), hist = [Object.fromEntries(g.ids.map((x) => [x, x === far ? 0 : Infinity]))]; for (let k = 0; k < 6; k++) { const h = hist.at(-1); hist.push(Object.fromEntries(g.ids.map((x) => [x, x === far ? 0 : Math.min(...nextTo(g.edges, x).map(([y, w]) => w + h[y]))]))); }
      const seq = hist.map((h) => h.A), k = seq.findIndex((x) => x === seq.at(-1)), first = seq.findIndex(Number.isFinite); if (k === first) return null;
      return F(`Every router starts out knowing only a distance of 0 to itself. In each round all routers send their distance vectors at the same moment, then recompute from what they have just heard. What is the first finite distance A finds to ${far}, and what is its final one? After how many rounds does A first have the final one?`, [['First distance', seq[first]], ['Final distance', seq.at(-1)], ['Rounds', k]], ['After $k$ rounds a router knows the cheapest route of at most $k$ links.', `A's distance to ${far} after each round: ${seq.slice(1, k + 1).map((x, i) => `${i + 1}: ${Number.isFinite(x) ? x : 'none'}`).join(', ')}.`, `It starts at ${seq[first]} and settles at ${seq.at(-1)} after round ${k}.`], { show: drawn(g.ids, g.edges) });
    }]),
  sk('link-state', 'Link state and Dijkstra',
    [1600, 100, (r) => {
      const g = mesh(r, 6, int(r, 7, 9), (q) => int(q, 1, 15)), p = paths(g.ids, g.edges, 'A'), to = 'F'; if (p.ways[to] > 1) return null; const w = route(p, to); if (w.length < 4) return null;
      return T('Routers flood their link costs and each runs Dijkstra. What is the cost of the cheapest path from A to F, and what is that path?', `${p.d[to]} ${w.join('')}`, 'like 14 ABDF', [`Distances from A settle in the order ${p.order.map((x) => `${x} (${p.d[x]})`).join(', ')}.`, `Trace back from F: it was reached from ${w.at(-2)}, which was reached from ${w.at(-3)}.`, `Path ${w.join('')}, cost ${p.d[to]}.`], { show: drawn(g.ids, g.edges) });
    }],
    [1950, 160, (r) => {
      const g = mesh(r, 6, int(r, 8, 9), (q) => int(q, 1, 15)), p = paths(g.ids, g.edges, 'A'); if (p.ways.F > 1) return null; const w = route(p, 'F'), i = int(r, 0, w.length - 2), cutE = [w[i], w[i + 1]].sort(), e2 = g.edges.filter((e) => e[0] !== cutE[0] || e[1] !== cutE[1]), q = paths(g.ids, e2, 'A'); if (!Number.isFinite(q.d.F) || q.ways.F > 1) return null; const v = route(q, 'F'), same = g.ids.filter((x) => q.d[x] === p.d[x]).length;
      return F(`Every router runs Dijkstra on this network. Then the link ${cutE.join('')} fails and all of them recompute. By how much does the cost of the cheapest path from A to F rise? To how many of the other five routers does A's distance change?`, [['Cost rises by', q.d.F - p.d.F], ['Distances changed', 6 - same]], [`Before: ${w.join('')} costs ${p.d.F}, and it uses ${cutE.join('')}.`, `After: ${v.join('')} costs ${q.d.F}, a rise of ${q.d.F - p.d.F}.`, `Distances from A before: ${g.ids.slice(1).map((x) => `${x} ${p.d[x]}`).join(', ')}.`, `After: ${g.ids.slice(1).map((x) => `${x} ${Number.isFinite(q.d[x]) ? q.d[x] : 'unreachable'}`).join(', ')}.`], { show: drawn(g.ids, g.edges) });
    }]));

ch(17, 'Interior routing: RIP and OSPF',
  sk('ospf-cost', 'Link costs from bandwidth',
    [1500, 80, (r) => {
      const ref = pick(r, [100, 1000, 10000, 100000]), bw = [10, 25, 50, 100, 200, 400, 1000, 2500, 10000, 40000, 100000], cost = (b) => Math.max(1, Math.floor(ref / b)), p = range(1, 3).map((i) => sample(r, bw.filter((b) => ref / b <= 1000 && ref / b >= 0.05), Math.min(4, 1 + i))), t = p.map((l) => sum(l.map(cost))), m = Math.min(...t); if (t.filter((x) => x === m).length > 1 || p.some((l) => l.length < 2)) return null; const s = (l) => l.map((b) => (b >= 1000 ? `${b / 1000}G` : `${b}M`)).join(', ');
      return F(`OSPF sets each link's cost to ${n(ref)} Mbps divided by the link's bandwidth, dropping any fraction, but never below 1. Three routes to one network cross links of the bandwidths shown. Which route is used, and at what cost?`, [['Route', t.indexOf(m) + 1], ['Cost', m]], [`Costs add along the route. Any link of ${n(ref)} Mbps or faster costs 1.`, ...p.map((l, i) => `Route ${i + 1}: $${l.map(cost).join(' + ')} = ${t[i]}$.`), `Route ${t.indexOf(m) + 1} wins with ${m}.`], { show: tab(['Route', 'Links in order'], p.map((l, i) => [i + 1, s(l)])) });
    }],
    [1700, 110, (r) => {
      const g = mesh(r, 5, int(r, 6, 7), (q) => pick(q, [10, 25, 50, 100, 200, 500, 1000])), cost = (b) => Math.max(1, Math.floor(1000 / b)), o = paths(g.ids, g.edges.map(([a, b, w]) => [a, b, cost(w)]), 'A'), h = paths(g.ids, g.edges.map(([a, b]) => [a, b, 1]), 'A'), to = pick(r, ['D', 'E']); if (o.ways[to] > 1 || h.ways[to] > 1) return null; const a = route(o, to), b = route(h, to); if (a.join() === b.join()) return null;
      return T(`Links are labelled with their bandwidth in Mbps. RIP counts hops. OSPF adds link costs of 1000 divided by the bandwidth. Which path does each use from A to ${to}? Give RIP's path first.`, `${b.join('')} ${a.join('')}`, 'like ABD ACED', [`RIP takes the fewest hops: ${b.join('')}, ${b.length - 1} hop${b.length > 2 ? 's' : ''}.`, `Its OSPF cost would be ${sum(b.slice(1).map((x, i) => cost(nextTo(g.edges, x).find(([y]) => y === b[i])[1])))}.`, `OSPF finds ${a.join('')}: $${a.slice(1).map((x, i) => cost(nextTo(g.edges, x).find(([y]) => y === a[i])[1])).join(' + ')} = ${o.d[to]}$.`], { show: drawn(g.ids, g.edges) });
    }]),
  sk('count-to-infinity', 'Counting to infinity',
    [1800, 130, (r) => {
      const k = int(r, 1, 11), T0 = int(r, 5, 60), inf = pick(r, [16, 16, 16, 32, 64]), who = pick(r, ['A', 'B']); let b = 1 + k, a = b + 1, m = [a, b], c = 0; for (;;) { c++; m = who === 'B' ? (c % 2 ? [m[0], Math.min(inf, m[0] + 1)] : [Math.min(inf, m[1] + 1), m[1]]) : (c % 2 ? [m[0], Math.min(inf, m[0] + 1)] : [Math.min(inf, m[1] + 1), m[1]]); if (m[0] === inf && m[1] === inf) break; if (c > 200) return null; }
      return F(`Routers A and B count hops, with no split horizon, and ${inf} means unreachable. B reaches network X in ${b} hops, and A reaches it through B in ${a}. B's route fails, but A advertises first. Then B and A take turns, one update every ${T0} s. How many updates, counting A's first, until both have ${inf}? How many seconds after the first is the last?`, [['Updates', c], ['Seconds', (c - 1) * T0]], [`A's update makes B believe it can reach X in $${a} + 1 = ${a + 1}$.`, `B's update makes A say ${a + 2}, and so on. Each update raises one router's metric to 1 more than the other's.`, `The values run ${a + 1}, ${a + 2}, up to ${inf}, which takes ${inf - a} updates. By then only one router has ${inf}.`, `The next update tells the other: ${c} in all.`, `There are ${c - 1} gaps of ${T0} s: ${(c - 1) * T0} s.`]);
    }]),
  sk('dr-election', 'The designated router',
    [1600, 90, (r) => {
      const names = 'ABCDEF', rt = [...names.slice(0, int(r, 5, 6))].map((id) => ({ id, pr: pick(r, [0, 1, 1, 1, 5, 10, 10, 100]), rid: [int(r, 1, 12), int(r, 0, 12), int(r, 0, 40), int(r, 1, 254)] })), v = (x) => x.pr * 1e12 + x.rid[0] * 1e9 + x.rid[1] * 1e6 + x.rid[2] * 1e3 + x.rid[3], ok = rt.filter((x) => x.pr).sort(by((x) => -v(x))); if (ok.length < 3 || ok[0].pr !== ok[1].pr && ok[1].pr !== ok[2].pr) return null;
      const k = rt.length, late = r() < 0.4; if (!late) return T(`These ${k} OSPF routers start together on one Ethernet segment. Which is elected designated router, and which is its backup?`, `${ok[0].id} ${ok[1].id}`, 'two letters: DR then BDR', ['Priority 0 can never be elected.', `The highest priority wins, and ties go to the higher router ID, compared as numbers byte by byte.`, `In order: ${ok.map((x) => x.id).join(', ')}.`, `DR ${ok[0].id}, BDR ${ok[1].id}.`], { show: tab(['Router', 'Priority', 'Router ID'], rt.map((x) => [x.id, x.pr, x.rid.join('.')])) });
      return T(`These ${k} OSPF routers start together on one Ethernet segment and elect a designated router and a backup. Later the designated router fails and stays down. Once the others have settled, which routers are the designated router and the backup?`, `${ok[1].id} ${ok[2].id}`, 'two letters: DR then BDR', ['Priority 0 can never be elected. The highest priority wins, and ties go to the higher router ID, compared as numbers.', `At first: DR ${ok[0].id}, BDR ${ok[1].id}.`, `When ${ok[0].id} fails its backup, ${ok[1].id}, takes over.`, `A new backup is elected from the rest: ${ok[2].id}.`], { show: tab(['Router', 'Priority', 'Router ID'], rt.map((x) => [x.id, x.pr, x.rid.join('.')])) });
    }]));

// ---------- BGP: customers, peers and providers
const REL = { c: 'customer', p: 'peer', u: 'provider' };
function bgpRoutes(r, k) { return range(1, k).map((i) => { const rel = pick(r, ['c', 'p', 'u']); return { id: AZ[i - 1], rel, path: range(1, int(r, 1, 5)).map(() => int(r, 64500, 64999)) }; }); }
const PREF = { c: 200, p: 100, u: 50 };
ch(18, 'Inter-domain routing: BGP',
  sk('bgp-choice', 'Policy before path length',
    [1500, 90, (r) => {
      const me = int(r, 64500, 64999), rt = bgpRoutes(r, 5); if (r() < 0.6) { const x = pick(r, rt); x.path.splice(int(r, 0, x.path.length - 1), 0, me); } const ok = rt.filter((x) => !x.path.includes(me)).sort((a, b) => PREF[b.rel] - PREF[a.rel] || a.path.length - b.path.length); if (rt.some((x) => new Set(x.path).size < x.path.length || x.path.length > 5) || ok.length < 3 || (PREF[ok[0].rel] === PREF[ok[1].rel] && ok[0].path.length === ok[1].path.length)) return null; const shortest = [...rt].sort(by((x) => x.path.length))[0]; if (shortest === ok[0]) return null; const bad = rt.find((x) => x.path.includes(me));
      return T(`AS ${me} hears five routes to one prefix. It sets LOCAL_PREF 200 on routes from customers, 100 from peers and 50 from providers. Which route does it use?`, ok[0].id, 'a letter', [bad ? `Route ${bad.id} already contains ${me}, so it would loop and is thrown away.` : `No path contains ${me}, so all five are allowed.`, 'LOCAL_PREF is compared before path length.', `The best left is from a ${REL[ok[0].rel]}${ok[1].rel === ok[0].rel ? `, and ${ok[0].id} has the shortest path among those` : ''}.`, `Route ${ok[0].id}.`], { show: tab(['Route', 'From', 'AS path'], rt.map((x) => [x.id, REL[x.rel], x.path.join(' ')])), data: { me, rt } });
    }],
    [1700, 110, (r) => {
      const me = int(r, 64500, 64999), rt = bgpRoutes(r, 6), sc = (x) => PREF[x.rel] * 100 - x.path.length; if (uniq(rt.map(sc)).length < 6) return null; const gone = sample(r, rt, 3).map((x) => x.id); let live = [...rt]; const pickBest = () => [...live].sort(by((x) => -sc(x)))[0].id, seen = [pickBest()]; for (const g of gone) { live = live.filter((x) => x.id !== g); seen.push(pickBest()); } const moves = seen.slice(1).filter((x, i) => x !== seen[i]).length; if (!moves || moves === 3 && r() < 0.7) return null;
      return T(`AS ${me} hears six routes to one prefix. It prefers routes from customers, then peers, then providers, and takes the shorter AS path within a group. Routes ${list(gone)} are then withdrawn, one at a time in that order. Which route is used at the start, and after each withdrawal?`, seen.join(' '), 'four letters, like A A C B', [`Ranked: ${[...rt].sort(by((x) => -sc(x))).map((x) => x.id).join(', ')}.`, `At the start ${seen[0]} is best.`, ...gone.map((g, i) => `Without ${g}: ${seen[i + 1]}${seen[i + 1] === seen[i] ? ', since the route in use has not changed' : ''}.`)], { show: tab(['Route', 'From', 'AS path'], rt.map((x) => [x.id, REL[x.rel], x.path.join(' ')])), data: { rt, gone } });
    }]),
  sk('valley-free', 'Who hears a route',
    [1750, 120, (r) => {
      const g = asGraph(r), src = pick(r, g.ids), got = spread(g, src), a = Object.keys(got).length - 1, miss = g.ids.filter((x) => !got[x]); if (!miss.length || a < 2) return null;
      return N(`Each arrow points from a provider to its customer. Links marked peer join two peers, whichever way they point. AS ${src} announces a prefix. Routes from customers go to everyone, and routes from peers or providers go only to customers. How many other ASes hear about it?`, a, spreadSteps(g, src, got, miss, a), { show: g.show, data: { g: { ids: g.ids, up: g.up, peer: g.peer }, src }, unit: 'ASes' });
    }],
    [2050, 190, (r) => {
      const g = asGraph(r), [src, dst] = sample(r, g.ids, 2), got = best(g, dst); if (!got[src] || got[src].tie) return null; const p = got[src].path; if (p.length < 4) return null;
      return T(`Each arrow points from a provider to its customer. Links marked peer join two peers, whichever way they point. Every AS prefers routes learned from customers, then peers, then providers, and then the shortest. Routes from peers or providers are passed only to customers. Which path does ${src} use to reach ${dst}?`, p.join(''), 'like ABDE, starting from the source', [`Work outwards from ${dst}. Routes climb first, from customer to provider.`, `Next they cross at most one peer link, and after that they only go down to customers.`, ...(p.length > 2 ? [`${p.at(-2)} hears it from ${dst}, and so on back to ${p[1]}.`] : []), `${src} learns its best route from ${p[1]}, a ${REL[got[src].rel]}.`, `Path ${p.join('')}.`], { show: g.show, data: { g: { ids: g.ids, up: g.up, peer: g.peer }, src, dst } });
    }]));
/** Two at the top, three in the middle, two or three at the bottom. up: [customer, provider]. */
function asGraph(r) {
  const top = ['A', 'B'], mid = ['C', 'D', 'E'], low = ['F', 'G', 'H'], ids = [...top, ...mid, ...low], up = [], peer = [];
  if (r() < 0.75) peer.push(['A', 'B']); mid.forEach((m) => { sample(r, top, r() < 0.3 ? 2 : 1).forEach((t) => up.push([m, t])); }); low.forEach((l, i) => { const near = [mid[i], mid[i === 0 ? 1 : i === 2 ? 1 : pick(r, [0, 2])]]; sample(r, near, r() < 0.45 ? 2 : 1).forEach((m) => up.push([l, m])); });
  if (r() < 0.6) peer.push(['C', 'D']); if (r() < 0.6) peer.push(['D', 'E']); const at = { A: [0.28, 0], B: [0.72, 0], C: [0, 0.5], D: [0.5, 0.5], E: [1, 0.5], F: [0, 1], G: [0.5, 1], H: [1, 1] };
  return { ids, up, peer, show: { graph: { directed: true, nodes: ids.map((id) => ({ id, x: at[id][0], y: at[id][1] })), edges: [...up.map(([c, p]) => [p, c]), ...peer.map(([a, b]) => [a, b, 'peer'])] } } };
}
const links = (g, x) => [...g.up.filter((e) => e[1] === x).map((e) => [e[0], 'c']), ...g.peer.filter((e) => e.includes(x)).map((e) => [e[0] === x ? e[1] : e[0], 'p']), ...g.up.filter((e) => e[0] === x).map((e) => [e[1], 'u'])];
/** Stable routes to dst: customer routes first (climbing), then one peer step, then down. */
function best(g, dst) {
  const got = { [dst]: { rel: 'c', path: [dst] } };
  const lay = (rel, from) => { for (let k = 0; k < 9; k++) { const add = {}; for (const x of g.ids) if (!got[x]) { const o = links(g, x).filter(([y, t]) => t === rel && got[y] && from(got[y], y) && got[y].path.length === k + 1).sort((a, b) => (a[0] < b[0] ? -1 : 1)); if (o.length) add[x] = { rel, path: [x, ...got[o[0][0]].path], tie: o.length > 1 || got[o[0][0]].tie }; } Object.assign(got, add); } };
  lay('c', (v) => v.rel === 'c'); const fixed = new Set(Object.keys(got)); const add = {}; for (const x of g.ids) if (!got[x]) { const o = links(g, x).filter(([y, t]) => t === 'p' && fixed.has(y)).sort((a, b) => got[a[0]].path.length - got[b[0]].path.length); if (o.length) add[x] = { rel: 'p', path: [x, ...got[o[0][0]].path], tie: got[o[0][0]].tie || (o[1] && got[o[1][0]].path.length === got[o[0][0]].path.length) }; } Object.assign(got, add); lay('u', () => true); return got;
}
const spread = (g, src) => best(g, src);
function spreadSteps(g, src, got, miss, a) { const w = (t) => Object.keys(got).filter((x) => x !== src && got[x].rel === t).sort(); return [w('c').length ? `Upwards, from customer to provider: ${list(w('c'))} hear${w('c').length > 1 ? '' : 's'} it.` : `${src} has no provider, so it isn't passed upwards.`, w('p').length ? `Across one peer link: ${list(w('p'))}.` : 'No further AS hears it across a peer link.', w('u').length ? `Down to customers: ${list(w('u'))}.` : 'No further AS hears it from a provider.', `${list(miss)} never hear${miss.length > 1 ? '' : 's'} it, so the answer is ${a}.`]; }

// ============================================================ Part 4: the transport layer
ch(19, 'The transport layer: ports and sockets',
  sk('demux', 'Which socket gets it',
    [1450, 80, (r) => {
      const me = ['10.0.0.5', '10.0.0.6'], peers = ['203.0.113.7', '203.0.113.8'], port = pick(r, [80, 443, 5432, 8080]), other = pick(r, [53, 22, 9000]), pp = range(1, 3).map(() => int(r, 49152, 65535)), rows = [['TCP', `*:${port}`, '*'], ['UDP', `*:${pick(r, [port, other])}`, '*']];
      if (r() < 0.6) rows.push(['TCP', `${me[0]}:${port}`, '*']); for (let i = 0; i < 3; i++) rows.push(['TCP', `${pick(r, me)}:${port}`, `${pick(r, peers)}:${pick(r, pp)}`]); if (uniq(rows.map(String)).length < rows.length) return null;
      const names = shuffle(r, [...AZ.slice(0, rows.length)]), tb = rows.map((x, i) => [names[i], ...x]).sort((a, b) => (a[0] < b[0] ? -1 : 1)), src = `${pick(r, peers)}:${pick(r, pp)}`, dst = `${pick(r, me)}:${r() < 0.85 ? port : other}`, proto = r() < 0.85 ? 'TCP' : 'UDP';
      const fit = tb.filter((x) => x[1] === proto && (x[2] === dst || x[2] === `*:${dst.split(':')[1]}`) && (x[3] === '*' || x[3] === src)).sort(by((x) => -(x[3] !== '*') * 2 - (x[2] === dst))), a = fit.length ? fit[0][0] : 'none';
      return T(`A server has these sockets open, where * means any. A ${proto} ${proto === 'TCP' ? 'segment' : 'datagram'} arrives from ${src} for ${dst}. ${proto === 'TCP' ? 'If it matches a connection it goes there, otherwise to the most specific listener. ' : ''}Which socket gets it, if any?`, a, 'a letter, or none', [`Only ${proto} sockets count, and the local address and port must match ${dst}.`, fit.length ? `That and the remote end leave ${list(fit.map((x) => x[0]))}.` : `No ${proto} socket matches, so the host answers with ${proto === 'TCP' ? 'a reset' : 'an ICMP port unreachable'}.`, ...(fit.length > 1 ? [`${a} is the most specific: ${fit[0][3] !== '*' ? 'both addresses and both ports match' : 'it names the local address'}.`] : []), `Answer: ${a}.`], { show: tab(['', '', 'Local', 'Remote'], tb), data: { tb, src, dst, proto } });
    }],
    [1650, 90, (r) => {
      const lo = pick(r, [32768, 40000, 49152, 50000, 20000, 10000]), hi = pick(r, [60999, 65535, 59999]), tw = pick(r, [30, 60, 60, 120]), hold = pick(r, [0, 0, 2, 5, 10]), k = int(r, 1, 4), ips = int(r, 1, 3), ports = hi - lo + 1, a = Math.floor((ports * k * ips) / (tw + hold));
      return N(`A proxy with ${ips} IP address${ips > 1 ? 'es' : ''} opens connections to ${k} server${k > 1 ? 's' : ''}, each on one address and port. It picks source ports from ${lo} to ${hi}. ${hold ? `A connection lasts ${hold} s, then its` : 'Connections are very brief, but each'} port stays in TIME-WAIT for ${tw} s and can't be reused towards the same server. What is the highest steady rate, in whole connections a second?`, a, [`The range holds $${hi} - ${lo} + 1 = ${ports}$ ports.`, `Only the full four-part address must be unique, so each of the $${ips} \\times ${k} = ${ips * k}$ pairs of proxy address and server has its own ${ports}.`, `Each is tied up for ${tw + hold} s.`, `$${ports * k * ips} / ${tw + hold} = ${round((ports * k * ips) / (tw + hold), 1)}$, so ${n(a)} a second.`], { unit: 'a second' });
    }]),
  sk('stream-framing', 'Finding messages in a byte stream',
    [1650, 100, (r) => {
      const m = range(1, 9).map(() => int(r, 0, 7)), b = m.flatMap((k) => [0, k, ...range(1, k).map(() => (r() < 0.3 ? int(r, 0, 9) : int(r, 0x20, 0x7e)))]), len = int(r, 22, 32); if (b.length < len + 1) return null; const got = b.slice(0, len); let at = 0, c = 0; while (at + 2 <= len && at + 2 + got[at + 1] <= len) { at += 2 + got[at + 1]; c++; } if (len === at) return null;
      const need = at + 2 <= len ? at + 2 + got[at + 1] - len : 1; if (at + 2 > len) return null;
      return F(`Each message on a TCP stream is a 2-byte length, high byte first, then that many bytes of body. A receiver has read these ${len} bytes so far, in hex. How many whole messages can it deliver? How many more bytes must arrive to finish the next one?`, [['Whole messages', c], ['Bytes still needed', need]], ['TCP keeps no message boundaries, so hop from length to length.', `The lengths are ${list(m.slice(0, c))}, which end at byte ${at}.`, `The next length is ${got[at + 1]}, so that message needs $2 + ${got[at + 1]} = ${2 + got[at + 1]}$ bytes.`, `Only ${len - at} have arrived, so ${need} more ${need > 1 ? 'are' : 'is'} needed.`], { show: code(range(0, Math.ceil(len / 8) - 1).map((i) => got.slice(i * 8, i * 8 + 8).map((x) => hex(x, 2)).join(' '))) });
    }]));

const HX = (x, w = 4) => hex(x, w).toUpperCase();
ch(20, 'UDP: the user datagram protocol',
  sk('udp-checksum', 'Patching a checksum',
    [1750, 110, (r) => {
      const p = int(r, 1024, 65535), q = int(r, 1024, 65535), c = int(r, 0x0100, 0xfeff), s = inv(c) + inv(p) + q, a = inv(fold(s)); if (!a || a === 0xffff || p === q) return null;
      return T(`A NAT changes a UDP datagram's source port from ${HX(p)} to ${HX(q)}, in hex. The checksum was ${HX(c)}. Nothing else in the checksum changes. What must the new checksum be?`, HX(a), '4 hex digits, like 1A2F', [`The one's complement sum of the old data is FFFF − ${HX(c)} = ${HX(inv(c))}.`, `Take out the old port by adding its complement, ${HX(inv(p))}, then add ${HX(q)}.`, `${HX(inv(c))} + ${HX(inv(p))} + ${HX(q)} = ${HX(s)}${s > 0xffff ? `, which wraps to ${HX(fold(s))}` : ''}.`, `Flip every bit: ${HX(a)}.`], { accept: [`0x${HX(a)}`] });
    }],
    [1950, 170, (r) => {
      const a0 = [10, 0, int(r, 0, 255), int(r, 1, 254)], a1 = [203, 0, 113, int(r, 1, 254)], w = (l) => [l[0] * 256 + l[1], l[2] * 256 + l[3]], c = int(r, 0x0100, 0xfeff), o = w(a0), q = w(a1), s = inv(c) + sum(o.map(inv)) + sum(q), a = inv(fold(s)); if (!a || a === 0xffff) return null;
      return T(`A NAT changes a UDP datagram's source address from ${a0.join('.')} to ${a1.join('.')} and leaves the port alone. The UDP checksum was ${HX(c)}, in hex. What must it become?`, HX(a), '4 hex digits, like 1A2F', ['The pseudo-header puts both IP addresses into the UDP checksum, so it must change.', `In 16-bit words the address goes from ${o.map((x) => HX(x)).join(' ')} to ${q.map((x) => HX(x)).join(' ')}.`, `Start from FFFF − ${HX(c)} = ${HX(inv(c))}. Add the complements of the old words, ${o.map((x) => HX(inv(x))).join(' and ')}, then the new words.`, `The sum is ${HX(s)}, which wraps to ${HX(fold(s))}.`, `Flip every bit: ${HX(a)}.`], { accept: [`0x${HX(a)}`] });
    }]),
  sk('udp-lengths', 'Lengths and lost fragments',
    [1350, 60, (r) => {
      const s = int(r, 1024, 65535), d = pick(r, [53, 123, 443, 500, 514, 3478, 4500, 5353, 51820]), k = int(r, 20, 1472), w = [s, d, k + 8, int(r, 1, 65535)].map((x) => bytes(hex(x))).join(' ');
      return F(`A UDP header is these 8 bytes, in hex: ${w}. Give the destination port, the number of data bytes after the header, and the size of the whole IPv4 packet if its header has no options.`, [['Destination port', d], ['Data bytes', k], ['Packet size', k + 28]], [`Bytes 3 and 4 are the destination port: 0x${hex(d)} = ${d}.`, `Bytes 5 and 6 are the length, 0x${hex(k + 8)} = ${k + 8}, which includes the 8-byte header.`, `Data: $${k + 8} - 8 = ${k}$ bytes.`, `Packet: $${k + 8} + 20 = ${k + 28}$ bytes.`]);
    }],
    [1700, 100, (r) => {
      const f = int(r, 2, 6), mtu = 1500, d = 1480 * (f - 1) + int(r, 1, 1480) - 8, p = pick(r, [0.5, 1, 2, 3, 4, 5, 10]), a = 100 * (1 - (1 - p / 100) ** f); if (d < 1500) return null;
      return N(`A program sends UDP messages of ${n(d)} bytes over IPv4 and a path with an MTU of ${n(mtu)}, so IP must fragment them. Each packet on the path is lost with probability ${p}%, independently. What percentage of messages never arrive, to 1 decimal place?`, a, [`With its header each datagram is ${n(d + 8)} bytes, at 1,480 to a fragment.`, `$${d + 8} / 1480 = ${round((d + 8) / 1480, 2)}$, so ${f} fragments.`, 'One lost fragment loses the whole message, since UDP never resends.', `$1 - ${round(1 - p / 100, 3)}^{${f}} = ${round(a / 100, 4)}$, or ${round(a, 1)}%.`], { unit: '%', near: 0.1 });
    }]));

ch(21, 'TCP: connections and reliable delivery',
  sk('seq-ack', 'Sequence and ACK numbers',
    [1450, 80, (r) => {
      const x = int(r, 1000, 90000), y = int(r, 1000, 90000), a = int(r, 50, 1400), b = int(r, 100, 9000), who = r() < 0.5;
      const f = who ? [['Client sequence', x + 1 + a], ['Client ACK', y + 1 + b + 1]] : [['Server sequence', y + 1 + b + 1], ['Server ACK', x + 1 + a + 1]];
      return F(`A client's SYN has sequence number ${n(x)} and the server's SYN has ${n(y)}. The client sends ${n(a)} bytes, the server replies with ${n(b)} bytes, and nothing is lost. The server then sends its FIN${who ? '. What sequence and ACK numbers are in the client\'s ACK of that FIN' : ', and the client acknowledges it and sends its own FIN. What sequence and ACK numbers are in the server\'s last ACK'}?`, f, ['A SYN and a FIN each use up one sequence number. A bare ACK uses none.', `Client data runs from ${n(x + 1)}, so its next number is ${n(x + 1 + a)}.`, `Server data runs from ${n(y + 1)} and its FIN is number ${n(y + 1 + b)}, so its next is ${n(y + 2 + b)}.`, who ? `The client sends from ${n(x + 1 + a)} and expects ${n(y + 2 + b)}.` : `The client's FIN is number ${n(x + 1 + a)}, so the server expects ${n(x + 2 + a)}.`]);
    }],
    [1750, 120, (r) => {
      const s0 = 100 * int(r, 10, 600) + 1, k = int(r, 7, 9), L = range(1, k).map(() => 100 * int(r, 2, 14)), i = int(r, 2, 4), j = r() < 0.5 ? int(r, i + 2, k - 1) : 0, at = L.map((_, q) => s0 + sum(L.slice(0, q))), ok = L.map((_, q) => q + 1 !== i && q + 1 !== j), dup = ok.slice(i).filter(Boolean).length, blocks = j ? [[at[i], at[j - 1]], [at[j], at[k - 1] + L[k - 1]]] : [[at[i], at[k - 1] + L[k - 1]]], held = sum(blocks.map(([a, b]) => b - a));
      return F(`A TCP sender sends these ${k} segments in order. Only the ones marked arrive, still in order. The receiver ACKs each one at once and keeps data that arrives out of order. What ACK number does it send last? How many duplicate ACKs does it send? How many bytes is it holding out of order?`, [['Last ACK', at[i - 1]], ['Duplicate ACKs', dup], ['Bytes held', held]], [`Segment ${i} is missing, so the ACK sticks at its first byte, ${n(at[i - 1])}.`, `Segment ${i - 1} gets the first ACK of ${n(at[i - 1])}. Each of the ${dup} later arrivals repeats it.`, `Held: ${blocks.map(([a, b]) => `${n(a)} up to but not including ${n(b)}`).join(', and ')}.`, `That is ${n(held)} bytes.`], { show: tab(['Segment', 'First byte', 'Length', 'Arrives'], L.map((l, q) => [q + 1, at[q], l, ok[q] ? 'yes' : 'no'])) });
    }]),
  sk('rto', 'The retransmission timer',
    [1550, 90, (r) => {
      const S = 8 * int(r, 3, 40), V = 4 * int(r, 1, 15), M = S + 8 * nz(r, -Math.min(6, S / 8 - 1), 12), v = 0.75 * V + 0.25 * Math.abs(S - M), s = S + (M - S) / 8;
      return N(`TCP has SRTT = ${S} ms and RTTVAR = ${V} ms. A new sample of ${M} ms arrives. RTTVAR is updated first, using the old SRTT, with $\\beta = 1/4$. Then SRTT is updated with $\\alpha = 1/8$. The timeout is SRTT + 4 × RTTVAR. What is it now, in ms? Ignore any minimum.`, s + 4 * v, [`RTTVAR $= \\tfrac34 \\times ${V} + \\tfrac14 \\times |${S} - ${M}| = ${round(v, 3)}$`, `SRTT $= \\tfrac78 \\times ${S} + \\tfrac18 \\times ${M} = ${round(s, 3)}$`, `Timeout $= ${round(s, 3)} + 4 \\times ${round(v, 3)} = ${round(s + 4 * v, 2)}$ ms`], { unit: 'ms', near: 0.05 });
    }],
    [1800, 140, (r) => {
      const S = 16 * int(r, 3, 20), V = 4 * int(r, 1, 12), M1 = S + 8 * nz(r, -5, 12), s1 = S + (M1 - S) / 8, v1 = 0.75 * V + Math.abs(S - M1) / 4, R0 = s1 + 4 * v1, k = int(r, 2, 6), wait = R0 * (2 ** k - 1);
      return F(`SRTT is ${S} ms, RTTVAR is ${V} ms and a sample of ${M1} ms arrives. TCP updates RTTVAR ($\\beta = 1/4$), then SRTT ($\\alpha = 1/8$). The timeout is SRTT + 4 × RTTVAR. The next segment is lost ${k} times running, and each timeout doubles the timer. How long after the first send does the copy that gets through leave?`, [['First timeout', R0, 0.05, 'ms'], ['Delay', wait, 0.05 * (2 ** k), 'ms']], [`RTTVAR $= \\tfrac34 \\times ${V} + \\tfrac14 \\times ${Math.abs(S - M1)} = ${round(v1, 3)}$, using the old SRTT.`, `SRTT $= ${S} ${M1 < S ? '-' : '+'} ${Math.abs(M1 - S)}/8 = ${round(s1, 3)}$`, `First timeout: $${round(s1, 3)} + 4 \\times ${round(v1, 3)} = ${round(R0, 2)}$ ms.`, k > 1 ? `The timeouts double, so the waits add to $1 + 2 + \\dots$, which is $2^{${k}} - 1 = ${2 ** k - 1}$ times the first.` : 'Only one timeout passes before the copy that gets through.', `Delay: ${n(wait)} ms.`]);
    }]));
function nz(r, lo, hi) { let x; do x = int(r, lo, hi); while (!x); return x; }

ch(22, 'TCP flow control: the sliding window',
  sk('window', 'What the window allows',
    [1450, 75, (r) => {
      const f = 256 * int(r, 8, 255), s = int(r, 0, 9), rtt = pick(r, [5, 8, 10, 16, 20, 25, 32, 40, 50, 64, 80, 100, 160, 200]), W = f * 2 ** s, a = (W * 8) / (rtt * 1000); if (a > 2000) return null;
      return N(`A receiver advertises a window field of ${n(f)} with a window scale of ${s}. The round trip is ${rtt} ms and the network itself is much faster than this window allows. What is the highest throughput, in Mbps, to 1 decimal place?`, a, [`Real window: $${f} \\times 2^{${s}} = ${W}$ bytes.`, 'At most one window can be sent per round trip.', `$${W} \\times 8 / ${rtt / 1000}$ s $= ${round(a, 1)}$ Mbps`], { unit: 'Mbps', near: Math.max(0.06, a / 2000) });
    }],
    [1700, 110, (r) => {
      const s = int(r, 1, 7), a0 = 1000 * int(r, 5, 90) + 1, w0 = int(r, 40, 500), sent = int(r, 5, 9), M = 100 * int(r, 5, 14), got = int(r, 1, sent - 1), W0 = w0 * 2 ** s, a1 = a0 + got * M, w1 = Math.floor(int(r, 25, 95) * w0 / 100), W1 = w1 * 2 ** s, nxt = a0 + sent * M; if (W0 < sent * M) return null; const edge = a1 + W1, use = Math.max(0, edge - nxt); if (edge < a0 + W0) return null;
      return F(`The window scale is ${s}. A sender has just received ACK ${n(a0)} with window field ${w0}, and nothing is in flight. It sends ${sent} segments of ${n(M)} bytes. Then ACK ${n(a1)} arrives with window field ${w1}. How many bytes are still in flight? How many more may it send right now?`, [['In flight', nxt - a1], ['May send', use]], [`The next byte to send is $${a0} + ${sent} \\times ${M} = ${nxt}$.`, `In flight: $${nxt} - ${a1} = ${nxt - a1}$ bytes.`, `The window is $${w1} \\times 2^{${s}} = ${W1}$ bytes and starts at the ACK number, so it ends at ${edge}.`, `$${edge} - ${nxt} = ${use}$ bytes may still go.`]);
    }]),
  sk('nagle', "Nagle's rule",
    [1700, 110, (r) => {
      const w = int(r, 1, 40), t = int(r, 4, 25), R = int(r, 20, 160), k = int(r, 6, 16), S = nagle(range(0, k - 1).map((i) => i * t), w, R); if (range(1, k * 2).some((i) => range(1, k).some((j) => i * R === j * t)) || S.length === k || S.length < 3) return null;
      return F(`A program writes ${w} byte${w > 1 ? 's' : ''} every ${t} ms, ${k} times in all, starting at 0 ms. Under Nagle's rule, a write is held while earlier data is unacknowledged, and all held data goes as one segment when the ACK comes. Each ACK arrives ${R} ms after its segment left. How many segments are sent, and when does the last one leave?`, [['Segments', S.length], ['Last leaves', S.at(-1)[0], 0, 'ms']], ['The first write goes at once, at 0 ms.', `Each ACK lets out everything written meanwhile. If nothing is waiting, the next write goes at once.`, `Segments leave at ${S.slice(0, 8).map((x) => x[0]).join(', ')}${S.length > 8 ? ' and so on' : ''} ms.`, `The writes end at ${(k - 1) * t} ms, so the last segment leaves at ${S.at(-1)[0]} ms.`]);
    }]));
function nagle(at, w, R) { const out = []; let free = 0, held = 0, i = 0; while (i < at.length || held) { if (held && (i >= at.length || free <= at[i])) { out.push([free, held]); held = 0; free += R; } else if (at[i] >= free && !held) { out.push([at[i], w]); free = at[i] + R; i++; } else { held += w; i++; } } return out; }

/** cwnd at each round. events: { round: 'dup' | 'time' }, applied when that round ends. */
function reno(w, th, rounds, ev = {}) { const c = [w], t = [th]; for (let i = 1; i < rounds; i++) { if (ev[i]) { th = Math.max(2, Math.floor(w / 2)); w = ev[i] === 'dup' ? th : 1; } else w = w < th ? Math.min(2 * w, th) : w + 1; c.push(w); t.push(th); } return { c, t }; }
ch(23, 'TCP congestion control',
  sk('reno', 'Reno by hand',
    [1500, 80, (r) => {
      const w = pick(r, [1, 2, 3, 4, 10]), th = int(r, 12, 70), k = int(r, 6, 16), { c } = reno(w, th, k); if (c.at(-1) <= th + 1) return null;
      return N(`A TCP Reno sender starts with a congestion window of ${w} segment${w > 1 ? 's' : ''} and a slow start threshold of ${th}. Nothing is lost. The window doubles each round trip but stops at the threshold, then grows by 1 each round trip. What is the window in round ${k}, counting the start as round 1?`, c.at(-1), [`Slow start: ${c.slice(0, c.indexOf(th) + 1).join(', ')}.`, `It reaches ${th} in round ${c.indexOf(th) + 1}.`, `Then it adds 1 for each of the next ${k - c.indexOf(th) - 1} rounds: $${th} + ${k - c.indexOf(th) - 1} = ${c.at(-1)}$.`], { unit: 'segments' });
    }],
    [1800, 140, (r) => {
      const w = pick(r, [1, 2, 4, 10]), th = int(r, 10, 40), a = int(r, 5, 8), b = a + int(r, 3, 6), k = b + int(r, 3, 6), ev = { [a]: pick(r, ['dup', 'time']), [b]: pick(r, ['dup', 'time']) }, { c, t } = reno(w, th, k, ev); if (ev[a] === ev[b] && r() < 0.5 || c[a - 1] < 4 || c[b - 1] < 4) return null;
      return F(`TCP Reno starts round 1 with window ${w} and threshold ${th}. The window doubles each round up to the threshold, then adds 1. Round ${a} ends in ${say(ev[a])}, round ${b} in ${say(ev[b])}. Each sets the threshold to half the window, rounded down. The window becomes that, or 1 after a timeout. What are both in round ${k}?`, [['Window', c.at(-1)], ['Threshold', t.at(-1)]], [`Rounds 1 to ${a}: ${c.slice(0, a).join(', ')}.`, `After ${say(ev[a])} the threshold is ${t[a]}. Rounds ${a + 1} to ${b}: ${c.slice(a, b).join(', ')}.`, `After ${say(ev[b])} the threshold is ${t[b]}. Rounds ${b + 1} to ${k}: ${c.slice(b).join(', ')}.`, `Window ${c.at(-1)}, threshold ${t.at(-1)}.`]);
    }],
    [2000, 170, (r) => {
      const w = pick(r, [1, 2, 4, 10]), th = int(r, 8, 40), l = int(r, 4, 9), kind = pick(r, ['dup', 'time']), S = int(r, 90, 420), { c } = reno(w, th, 60, { [l]: kind }); let k = 0, s = 0; while (s < S) s += c[k++]; if (k <= l + 1 || k > l + 10) return null;
      return F(`TCP Reno has ${S} segments to send. Round 1 has window ${w} and threshold ${th}. It sends a full window each round. The window doubles up to the threshold, then adds 1. After round ${l}, ${kind === 'dup' ? 'three duplicate ACKs set threshold and window to half the window' : 'a timeout sets the threshold to half the window and the window to 1'}, rounding down. Ignore resends. Which round is the last, and how many segments go in it?`, [['Round', k], ['Segments', S - (s - c[k - 1])]], [`Windows by round: ${c.slice(0, k).join(', ')}.`, `The first ${k - 1} rounds carry ${s - c[k - 1]} segments.`, `That leaves $${S} - ${s - c[k - 1]} = ${S - (s - c[k - 1])}$, which fit in round ${k}'s window of ${c[k - 1]}.`]);
    }]),
  sk('loss-and-fairness', 'Loss, rate and fairness',
    [1650, 90, (r) => {
      const M = pick(r, [1000, 1200, 1250, 1400, 1448, 1460, 1500, 8960]), rtt = 5 * int(r, 1, 40), q = pick(r, [5, 10, 20, 25, 40, 50, 100, 200, 250, 500, 1000]), T0 = (1.22 * M * 8 * q) / (rtt * 1000), p = 100 / (q * q), P0 = round(p, 8).toLocaleString('en-GB', { maximumFractionDigits: 8 });
      return N(`A long TCP Reno flow gets about $1.22 \\times MSS / (RTT\\sqrt{p})$, where p is the loss rate. The MSS is ${n(M)} bytes, the round trip is ${rtt} ms and ${P0}% of packets are lost. What is its throughput in Mbps, to 1 decimal place?`, T0, [`$p = ${P0}/100$, so $1/\\sqrt p = ${q}$.`, `The average window is $1.22 \\times ${q} = ${round(1.22 * q, 1)}$ segments, or ${n(1.22 * q * M, 0)} bytes.`, `One window each ${rtt} ms: $${round(1.22 * q * M)} \\times 8 / ${rtt / 1000} = ${round(T0 * 1e6, 0)}$ bit/s.`, `That is ${n(T0, 1)} Mbps.`], { unit: 'Mbps', near: Math.max(0.1, T0 / 200) });
    }],
    [1850, 130, (r) => {
      const C = 8 * int(r, 5, 30), a = 4 * int(r, 1, C / 8 - 1), b = 4 * int(r, 1, C / 8 - 1), k = int(r, 2, 3); if (a + b >= C || Math.abs(a - b) < 16) return null; let x = a, y = b; const seen = []; for (let i = 0; i < k; i++) { const g = (C - x - y) / 2; x = (x + g) / 2; y = (y + g) / 2; seen.push([x, y]); }
      return F(`Two TCP flows share a ${C} Mbps link. Now they run at ${a} and ${b} Mbps. Both rise at the same speed until together they fill the link. Then both halve at once, and it all repeats. What are their rates just after the ${k === 2 ? 'second' : 'third'} halving?`, [['First flow', x, 0.05, 'Mbps'], ['Second flow', y, 0.05, 'Mbps']], [`Rising keeps the gap of ${Math.abs(a - b)} Mbps the same. Halving halves it.`, `Just after any halving the two rates add to $${C} / 2 = ${C / 2}$.`, `After ${k} halvings the gap is $${Math.abs(a - b)} / ${2 ** k} = ${round(Math.abs(a - b) / 2 ** k, 3)}$.`, `So the rates are $(${C / 2} \\pm ${round(Math.abs(a - b) / 2 ** k, 3)}) / 2$: ${n(x, 3)} and ${n(y, 3)}.`]);
    }]));
function say(e) { return e === 'dup' ? 'three duplicate ACKs' : 'a timeout'; }

const SET = [['TCP with TLS 1.2', 3], ['TCP with TLS 1.3', 2], ['QUIC, first visit', 1], ['QUIC with 0-RTT data', 0]];
ch(24, 'QUIC and modern transport',
  sk('quic-setup', 'Round trips before the answer',
    [1400, 65, (r) => {
      const [i, j] = sample(r, [0, 1, 2, 3], 2).sort(), R = int(r, 8, 240), srv = int(r, 5, 90), R2 = int(r, 8, 240), k = int(r, 1, 9), a = (SET[i][1] - SET[j][1]) * R;
      return F(`The round trip to a server is ${R} ms, and it takes ${srv} ms to prepare each answer. A client that has already looked up the name sends one request. How many milliseconds after it starts does the first byte of the answer arrive with ${SET[i][0]}? And with ${SET[j][0]}?`, [[SET[i][0], (SET[i][1] + 1) * R + srv, 0, 'ms'], [SET[j][0], (SET[j][1] + 1) * R + srv, 0, 'ms']], ['TCP takes 1 round trip to connect. TLS 1.2 adds 2 more and TLS 1.3 adds 1.', 'QUIC joins the two in 1 round trip. With 0-RTT the request travels in the first packet.', 'The request and answer then take 1 round trip plus the server time.', ...[i, j].map((q) => `${SET[q][0]}: $${SET[q][1] + 1} \\times ${R} + ${srv} = ${(SET[q][1] + 1) * R + srv}$ ms.`)]);
    }],
    [1650, 100, (r) => {
      const R = 10 * int(r, 2, 25), z = 5 * int(r, 2, 12), o = 5 * int(r, 2, 12), t = 100 - z - o; if (t < 5) return null; const m = (z * 1 + o * 2 + t * 3) / 100;
      return N(`A site is ${R} ms away, there and back. Of its visits, ${z}% use QUIC with 0-RTT data, ${o}% open a new QUIC connection, and the rest use TCP with TLS 1.3. Ignoring server time and name lookup, what is the average time in ms until the first byte of the answer?`, m * R, ['Counting the request itself: 0-RTT takes 1 round trip, new QUIC 2, and TCP with TLS 1.3 takes 3.', `The rest is ${t}%.`, `Average: $${z / 100} \\times 1 + ${o / 100} \\times 2 + ${t / 100} \\times 3 = ${round(m, 2)}$ round trips.`, `$${round(m, 2)} \\times ${R} = ${round(m * R, 1)}$ ms`], { unit: 'ms', near: 0.05 });
    }]),
  sk('quic-streams', 'Stream IDs and amplification',
    [1450, 70, (r) => {
      const c = int(r, 0, 3), k = int(r, 3, 400), id = 4 * (k - 1) + c, who = c & 1 ? 'server' : 'client', way = c & 2 ? 'unidirectional' : 'bidirectional', ord = (x) => `${x}${/1[123]$/.test(x) ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[x % 10] || 'th'}`;
      if (r() < 0.5) return N(`The lowest bit of a QUIC stream ID is 0 if the client opened it and 1 if the server did. The next bit is 0 for bidirectional and 1 for unidirectional. Each kind is numbered in order from its lowest ID. What is the ID of the ${ord(k)} ${way} stream opened by the ${who}?`, id, [`The low two bits are ${bin(c, 2)}, so this kind starts at ID ${c}.`, 'IDs of one kind go up in steps of 4.', `$${c} + 4 \\times ${k - 1} = ${id}$`]);
      return T(`The lowest bit of a QUIC stream ID is 0 if the client opened it and 1 if the server did. The next bit is 0 for bidirectional and 1 for unidirectional. Who opened stream ${id}, which way does data flow on it, and which one of its kind is it, counting from 1?`, `${who} ${c & 2 ? 'uni' : 'bi'} ${k}`, 'client or server, bi or uni, number: like client bi 3', [`$${id} = 4 \\times ${k - 1} + ${c}$, so the low two bits are ${bin(c, 2)}.`, `That means ${who}, ${way}.`, `$${k - 1}$ of its kind came before it, so it is number ${k}.`]);
    }],
    [1700, 100, (r) => {
      const first = pick(r, [1200, 1200, 1220, 1250, 1280, 1300, 1350, 1400]), cert = 100 * int(r, 25, 140), ack = pick(r, [0, 40, 50, 60, 80, 100, 120, 150, 200]) || first; let sent = 0, got = first, k = 0; const steps = []; while (sent < cert) { const m = Math.min(cert, 3 * got) - sent; sent += m; steps.push(sent); k++; got += ack; if (k > 30) return null; } const extra = k - 1; if (extra > 8 || extra < 1) return null;
      return F(`Until a client's address is proved, a QUIC server may send only 3 times the bytes received. The client opens with ${n(first)} bytes, and the server has ${n(cert)} to send. No proof comes, but whenever the server is stuck a ${n(ack)}-byte packet arrives a round trip later. How many extra round trips are needed? How many bytes are in the last burst?`, [['Extra round trips', extra], ['Last burst', steps.at(-1) - (steps.at(-2) ?? 0), 0, 'bytes']], [`The first burst can be $3 \\times ${first} = ${3 * first}$ bytes.`, ...(extra ? [`Each further packet allows $3 \\times ${ack} = ${3 * ack}$ more.`, `Total sent after each burst: ${steps.map((x) => n(x)).join(', ')}.`] : [`All ${n(cert)} bytes fit in it.`]), `Extra round trips: ${extra}. Last burst: ${n(steps.at(-1) - (steps.at(-2) ?? 0))} bytes.`]);
    }]));

// ============================================================ Part 5: applications
ch(25, 'DNS: the internet’s phone book',
  sk('dns-cache', 'Caching and TTLs',
    [1500, 80, (r) => {
      const g = int(r, 2, 90), T0 = pick(r, [30, 60, 120, 300, 600, 900]), h = int(r, 2, 24), hold = Math.ceil(T0 / g); if (T0 < 2 * g) return null; const a = Math.ceil((h * 3600) / (hold * g));
      return N(`A resolver starts with an empty cache. It is asked for one name every ${g} s for ${h} hours, first at time 0. The record's TTL is ${T0} s, and an entry that has been held for ${T0} s or more is no longer used. How many times does the resolver have to ask upstream? Ignore lookup time.`, a, [`After a lookup, later questions are answered from cache while the entry is under ${T0} s old.`, `Questions come at multiples of ${g} s. The first at ${T0} s or later is at $${hold} \\times ${g} = ${hold * g}$ s.`, `So it asks upstream every ${hold * g} s${hold * g === T0 ? '' : `, not every ${T0} s`}.`, `$${h * 3600} / ${hold * g} = ${round((h * 3600) / (hold * g), 2)}$, so ${n(a)} times, counting time 0.`]);
    }],
    [1750, 120, (r) => {
      const a = pick(r, [60, 120, 300, 600]), b = pick(r, [20, 30, 60, 90]), q = sample(r, range(1, Math.floor((a * 1.6) / 5)), 6).map((x) => x * 5).sort(by((x) => x)); q.unshift(0); let ca = -1, cb = -1, up = 0, hit = 0; const log = q.map((t) => { let k = 0; if (t >= ca) { ca = t + a; k++; } if (t >= cb) { cb = t + b; k++; } up += k; if (!k) hit++; return k; }); if (!hit || q.length - hit < 3 || !log.includes(1)) return null;
      return F(`www.shop.example is a CNAME (TTL ${a} s) for shop.cdn.example, which has an A record (TTL ${b} s). A resolver with an empty cache is asked for www.shop.example at ${q.join(', ')} s. An entry is usable until its age reaches its TTL. How many questions are answered wholly from cache? How many records are fetched in all?`, [['From cache', hit], ['Records fetched', up]], ['The two records expire separately, and only an expired one is fetched again.', `Records fetched at each time: ${log.map((k, i) => `${q[i]}: ${k}`).join(', ')}.`, `${hit} question${hit > 1 ? 's need' : ' needs'} nothing, and the fetches add to ${up}.`]);
    }]),
  sk('dns-walk', 'Walking the tree',
    [1650, 110, (r) => {
      const tld = sample(r, ['com', 'org', 'net', 'uk'], 2), dom = [`shop.${tld[0]}`, `bank.${tld[0]}`, `news.${tld[1]}`], hosts = ['www', 'api', 'mail'], q = range(1, 6).map(() => `${pick(r, hosts)}.${pick(r, dom)}`), zones = new Set(), rec = new Set(); let t = 0; const c = q.map((x) => { if (rec.has(x)) return 0; rec.add(x); const d = x.split('.').slice(1).join('.'), z = d.split('.')[1]; let k = 1; if (!zones.has(d)) { k++; zones.add(d); } if (!zones.has(z)) { k++; zones.add(z); } t += k; return k; }); if (!c.includes(0) || !c.includes(1) || uniq(c).length < 3) return null;
      return N(`A resolver knows only the root servers. The root, each top-level domain (such as ${tld[0]}) and each domain under it (such as ${dom[0]}) are separate zones. The resolver looks up these names in order, following referrals and caching every answer and referral for good. How many queries does it send to authoritative servers in all?`, t, ['From nothing, a name costs 3 queries: root, top-level domain, then the domain itself.', 'A cached referral skips the steps above it, and a cached answer skips everything.', `Queries for each name: ${c.join(', ')}.`, `Total ${t}.`], { show: code(q), unit: 'queries' });
    }]),
  sk('dns-wire', 'Names and answers in bytes',
    [1450, 70, (r) => {
      const W = ['www', 'api', 'mail', 'cdn', 'static', 'images', 'eu', 'west', 'shop', 'login', 'ns1', 'a', 'docs', 'internal', 'video'], D = ['example', 'networks', 'library', 'museum', 'city', 'railway', 'garden'], x = [...sample(r, W, int(r, 1, 4)), pick(r, D), pick(r, ['com', 'org', 'net', 'uk', 'io'])], len = sum(x.map((w) => w.length + 1)) + 1, a = r() < 0.5;
      return a ? N(`On the wire, a DNS name is each label with a length byte in front, ending with a zero byte. A query is a 12-byte header, the name, then 2 bytes of type and 2 of class. How many bytes is a query for ${x.join('.')}, before UDP and IP?`, len + 16, [`Labels with their length bytes: ${x.map((w) => w.length + 1).join(' + ')} = ${len - 1}.`, `Add the final zero byte: ${len}.`, `$12 + ${len} + 4 = ${len + 16}$ bytes`], { unit: 'bytes' })
        : N(`On the wire, a DNS name is each label with a length byte in front, ending with a zero byte. How many bytes does ${x.join('.')} take?`, len, [`Labels with their length bytes: ${x.map((w) => w.length + 1).join(' + ')} = ${len - 1}.`, `Add the final zero byte: ${len}.`, `The dots aren't sent, so that is 2 more than the ${x.join('.').length} characters written.`], { unit: 'bytes' });
    }],
    [1700, 110, (r) => {
      const L = int(r, 12, 60), six6 = r() < 0.5, rec = six6 ? 28 : 16, opt = r() < 0.5 ? 11 : 0, lim = pick(r, [512, 1220, 1232, 1400, 1432, 1452, 4096]), left = lim - 12 - L - 4 - opt, k = Math.floor(left / rec);
      return N(`A DNS reply over UDP may be at most ${n(lim)} bytes. It has a 12-byte header, then the question: a ${L}-byte name plus 4 bytes. ${opt ? 'It ends with an 11-byte OPT record. ' : ''}Each answer is a 2-byte pointer to that name, 2 bytes of type, 2 of class, 4 of TTL, 2 of length, then the address. How many ${six6 ? 'AAAA (IPv6)' : 'A (IPv4)'} records fit?`, k, [`An answer is $2 + 2 + 2 + 4 + 2 + ${six6 ? 16 : 4} = ${rec}$ bytes.`, `Room for answers: $${lim} - 12 - ${L + 4}${opt ? ' - 11' : ''} = ${left}$ bytes.`, `$${left} / ${rec} = ${round(left / rec, 2)}$, so ${k} records.`], { unit: 'records' });
    }]));

const clock = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m) % 60).padStart(2, '0')}`;
ch(26, 'DHCP and network configuration',
  sk('dhcp-timers', 'Renewing a lease',
    [1400, 65, (r) => {
      const L = pick(r, [1, 2, 4, 6, 8, 10, 12, 16, 20, 24]) * 60, s = int(r, 0, 287) * 5, q = int(r, 0, 2), f = [0.5, 0.875, 1][q]; if ((L * f) % 1) return null; const a = s + L * f;
      return T(`A host gets a ${L / 60}-hour DHCP lease at ${clock(s)}, with the usual timers: T1 at 50% of the lease and T2 at 87.5%. The DHCP server then goes down for good. At what time does the host ${['first try to renew', 'start asking any server, by broadcast', 'have to stop using the address'][q]}? Use the 24-hour clock.`, clock(a), 'like 09:05', [q === 0 ? 'Renewal starts at T1, half way through.' : q === 1 ? 'Broadcast rebinding starts at T2, after seven eighths of the lease.' : 'It may use the address until the lease runs out.', `That is ${n(L * f)} minutes, or ${Math.floor((L * f) / 60)} h ${n((L * f) % 60)} min, after ${clock(s)}.`, `${clock(a)}${a >= 1440 ? ' the next day' : ''}`]);
    }],
    [1750, 120, (r) => {
      const L = 8 * int(r, 1, 21) * 60, T1 = L / 2, T2 = (7 * L) / 8, back = Math.round(T1 + ((T2 - T1) * int(r, 5, 96)) / 100), tries = [T1]; while (T2 - tries.at(-1) > 2) tries.push(tries.at(-1) + (T2 - tries.at(-1)) / 2); const hit = tries.find((x) => x >= back); if (hit === undefined || hit % 1 || tries.indexOf(hit) < 1 || tries.indexOf(hit) > 5) return null; const i = tries.indexOf(hit);
      return F(`A host has a ${L / 60}-hour DHCP lease. Its server goes down soon after, and comes back ${n(back)} minutes after the lease began. The host first tries to renew at 50% of the lease. After each failure it waits half the time left until 87.5% of the lease, then tries again. How many tries fail, and how many minutes into the lease does it succeed?`, [['Failed tries', i], ['Minutes', hit, 0, 'min']], [`The first try is at ${n(T1)} minutes. The 87.5% point is ${n(T2)} minutes.`, `The gap is ${n(T2 - T1)}, and each wait is half of what is left.`, `Tries at ${tries.slice(0, i + 1).map((x) => n(x)).join(', ')} minutes.`, `The first at or after ${n(back)} is ${n(hit)}, after ${i} failure${i > 1 ? 's' : ''}.`]);
    }]),
  sk('dhcp-pool', 'Sizing the pool',
    [1550, 80, (r) => {
      const p = int(r, 21, 26), res = int(r, 1, 20), pool = size(p) - 2 - res, per = int(r, 5, 200), a = pool / per; if (a < 0.4 || a > 72) return null; const stay = int(r, 5, 90);
      if (r() < 0.5) return N(`A café WiFi gives out addresses from a /${p}, less the network and broadcast addresses and ${res} fixed ones. About ${per} new devices join each hour. They stay about ${stay} minutes and never release their address. What is the longest lease, in hours, that doesn't run out of addresses on average? Give 1 decimal place.`, a, [`The pool is $${size(p)} - 2 - ${res} = ${pool}$ addresses.`, 'Nobody releases, so an address is tied up for the whole lease, however short the visit.', `Addresses in use = arrivals per hour × lease, so the lease is $${pool} / ${per} = ${round(a, 1)}$ hours.`], { unit: 'hours', near: 0.06 });
      const lease = pick(r, [1, 2, 4, 6, 8, 12, 24]), use = per * lease + res + 2, q = 32 - Math.ceil(Math.log2(use)); if (q < 17) return null;
      return N(`About ${per} new devices join a café's WiFi each hour. They stay about ${stay} minutes and never release their address. Leases last ${lease} hour${lease > 1 ? 's' : ''}. The subnet also needs ${res} fixed addresses, a network address and a broadcast address. What is the longest prefix, as a number after the slash, that is big enough on average?`, q, ['Nobody releases, so an address is tied up for the whole lease, however short the visit.', `In use on average: $${per} \\times ${lease} = ${per * lease}$.`, `With the ${res + 2} others that is ${n(use)}.`, `$2^{${32 - q}} = ${size(q)}$ is the first power of two that is big enough: /${q}.`]);
    }]));

ch(27, 'HTTP/1.1: the web’s first language',
  sk('http-timing', 'Connections and page load',
    [1550, 90, (r) => {
      const k = int(r, 4, 40), R = 5 * int(r, 4, 40), P0 = int(r, 2, 8), m = int(r, 0, 2), a = [2 + 2 * k, 2 + k, 2 + 2 * Math.ceil(k / P0)][m] * R;
      const how = ['opens a new TCP connection for every object, one after another', 'uses one persistent connection, with one request at a time', `opens a new TCP connection for every object, running up to ${P0} at once in batches`][m];
      return N(`A page is one HTML file plus ${k} images. The round trip is ${R} ms, there is no TLS, and every file is small enough that sending time doesn't matter. The browser ${how}. It needs the HTML before it can ask for any image. How many milliseconds does the page take?`, a, ['Connecting takes 1 round trip, and each request takes 1 more.', 'The HTML therefore takes 2.', [`Each image also takes 2, one after another: $2 \\times ${k} = ${2 * k}$.`, `The connection stays open, so each image takes 1: ${k}.`, `The images go in $\\lceil ${k}/${P0} \\rceil = ${Math.ceil(k / P0)}$ batches of 2 round trips each: ${2 * Math.ceil(k / P0)}.`][m], `$${a / R} \\times ${R} = ${a}$ ms`], { unit: 'ms' });
    }],
    [1900, 150, (r) => {
      const P0 = int(r, 2, 6), k = int(r, 8, 60), R = 10 * int(r, 2, 20), tls = r() < 0.6 ? 1 : 0, s = 1 + tls, done = (t) => t + (P0 - 1) * Math.max(0, t - s); let t = 0; while (done(t) < k) t++; const a = (s + 1 + t) * R;
      return N(`A page is one HTML file and ${k} small images. The browser may keep ${P0} connections open and reuse them, one request at a time on each. It opens the first for the HTML and the rest as soon as the HTML arrives. Connecting takes ${s} round trip${s > 1 ? 's, with TLS 1.3' : ''}, and each request 1. The round trip is ${R} ms. How many ms does the page take at best?`, a, [`The HTML arrives after $${s} + 1 = ${s + 1}$ round trips.`, `From then on the first connection fetches 1 image each round trip. The other ${P0 - 1} need${P0 === 2 ? 's' : ''} ${s} to connect first.`, `After $t$ more round trips, $t + ${P0 > 2 ? P0 - 1 : ''}(t - ${s})$ images are done.`, `That first reaches ${k} at $t = ${t}$.`, `$(${s + 1} + ${t}) \\times ${R} = ${a}$ ms`], { unit: 'ms' });
    }]),
  sk('http-messages', 'Chunks and caches',
    [1500, 80, (r) => {
      const c = range(1, int(r, 2, 4)).map(() => pick(r, [int(r, 5, 15), int(r, 16, 255), int(r, 256, 4095), int(r, 4096, 9000)])), B = sum(c), w = sum(c.map((x) => x + x.toString(16).length + 4)) + 5;
      return F(`HTTP chunked coding sends each chunk as its length in hex, CRLF, the data, CRLF. The end is a chunk of length 0 with no data. A response body is sent in chunks of lengths ${list(c.map((x) => x.toString(16)))}, as written in hex. How many bytes is the body, in decimal? How many bytes are sent, framing included?`, [['Body', B, 0, 'bytes'], ['Sent', w, 0, 'bytes']], [`In decimal the chunks are ${c.map((x) => n(x)).join(', ')}, adding to ${n(B)}.`, `Each chunk adds its hex digits and two 2-byte CRLFs: ${c.map((x) => x.toString(16).length + 4).join(' + ')}.`, 'The ending is 0, CRLF, CRLF: 5 bytes.', `$${B} + ${w - B} = ${w}$`]);
    }],
    [1700, 110, (r) => {
      const g = int(r, 1, 6) * 5, k = int(r, 6, 10), age = 5 * int(r, 2, 8), S = int(r, 40, 900), hd = pick(r, [300, 400, 500]), ch0 = int(r, 1, (k - 1) * g - 1); if (age <= g || ch0 % 5 === 0) return null; let ok = 0, ver = 0, full = 1, not = 0, c = 0; for (let i = 1; i < k; i++) { const t = i * g, v = t > ch0 ? 1 : 0; if (t < ok + age) { c++; continue; } if (v === ver) not++; else { full++; ver = v; } ok = t; } if (!not || !c) return null;
      return F(`A browser needs a file every ${g} minutes, ${k} times in all, first at minute 0. Its max-age is ${age} minutes and it has an ETag. A copy ${age} minutes old is stale. Stale copies are checked, and a 304 reply makes them fresh again. The file changes once, at minute ${ch0}. How many full replies and how many 304 replies are sent?`, [['Full replies', full], ['304 replies', not]], [`Uses are at ${range(0, k - 1).map((i) => i * g).join(', ')} minutes.`, `A copy is used with no request for under ${age} minutes after each reply. That covers ${c} of the uses.`, `The other ${k - c} go to the server. It sends the file the first time and the first time it is asked after minute ${ch0}.`, `So ${full} full, and ${not} not modified.`]);
    }]));

ch(28, 'HTTP/2 and HTTP/3',
  sk('h2-frames', 'Frames and header compression',
    [1500, 80, (r) => {
      const ty = pick(r, [['DATA', 0], ['HEADERS', 1]]), len = int(r, 20, 16384), id = 2 * int(r, 0, 3000) + 1, fl = pick(r, [0, 1, 4, 5]), h = hex(len, 6) + hex(ty[1], 2) + hex(fl, 2) + hex(id, 8);
      return F(`An HTTP/2 frame starts with 9 bytes: length (3 bytes), type (1), flags (1) and stream ID (4). Flag bit 0 means end of stream. A frame starts ${bytes(h)}, in hex. How many payload bytes follow? Which stream is it on? Answer 1 if it ends the stream and 0 if not.`, [['Payload', len, 0, 'bytes'], ['Stream', id], ['Ends stream', fl & 1]], [`Length: 0x${hex(len, 6)} = ${n(len)}.`, `Type ${ty[1]} is ${ty[0]}, and the flags are ${bin(fl, 8)} in binary.`, `Stream: 0x${hex(id, 8)} = ${n(id)}.`, `The lowest flag bit is ${fl & 1}, so the stream ${fl & 1 ? 'ends here' : 'stays open'}.`]);
    }],
    [1700, 110, (r) => {
      const all = [['cookie', int(r, 20, 90)], ['user-agent', int(r, 40, 80)], ['x-trace', int(r, 8, 32)], ['authorization', int(r, 30, 70)], ['accept-language', int(r, 5, 20)], ['referer', int(r, 15, 60)], ['origin', int(r, 12, 30)]], h = sample(r, all, 5).map(([a, v]) => [a, v, a.length + v + 32]), lim = pick(r, [256, 300, 350, 400, 450]); let t = []; for (const x of h) { t.unshift(x); while (sum(t.map((y) => y[2])) > lim) t.pop(); } if (t.length < 2 || t.length === 5) return null; const x = pick(r, t.slice(t.length > 2 ? 1 : 0));
      return F(`HPACK adds these headers to an empty dynamic table in order. An entry takes its name length plus its value length plus 32 bytes. The table holds at most ${lim} bytes and drops its oldest entries to make room. The newest entry is always index 62. How many entries are left, and what is the index of ${x[0]}?`, [['Entries', t.length], [`Index of ${x[0]}`, 62 + t.indexOf(x)]], [`Entry sizes: ${h.map((y) => y[2]).join(', ')}.`, `From the newest back, ${t.map((y) => y[2]).join(' + ')} = ${sum(t.map((y) => y[2]))} fits, and one more would not.`, `So ${t.length} entries stay, newest first: ${t.map((y) => y[0]).join(', ')}.`, `They are numbered from 62, so ${x[0]} is ${62 + t.indexOf(x)}.`], { show: tab(['Header', 'Name', 'Value'], h.map((y) => [y[0], y[0].length, y[1]])) });
    }]),
  sk('multiplexing', 'Interleaving and blocking',
    [1650, 100, (r) => {
      const s = range(1, 3).map(() => int(r, 2, 16)); if (uniq(s).length < 3) return null; const left = [...s], end = []; let t = 0; while (left.some(Boolean)) left.forEach((x, i) => { if (x) { t++; left[i]--; if (!left[i]) end[i] = t; } }); const f = s.map((_, i) => sum(s.slice(0, i + 1)));
      return F(`Responses A, B and C are ${list(s)} frames long, and one frame takes 1 ms to send. HTTP/2 sends one frame of each unfinished response in turn, starting with A. At what time in ms does each response finish?`, [['A', end[0]], ['B', end[1]], ['C', end[2]]], [`While all three are unfinished, a round takes 3 ms.`, ...[0, 1, 2].map((i) => i).sort(by((i) => s[i])).map((i) => `${AZ[i]} ends in round ${s[i]}. By then ${AZ[i]} has sent ${s[i]}${[0, 1, 2].filter((j) => j !== i).map((j) => ` and ${AZ[j]} ${Math.min(s[j], j < i ? s[i] : s[i] - 1)}`).join('')}: ${end[i]} ms.`)]);
    }],
    [1900, 140, (r) => {
      const k = int(r, 9, 14), st = range(1, k).map(() => pick(r, 'ABC')), i = int(r, 2, 5), late = k + int(r, 3, 12), lost = st[i - 1]; const hold3 = st.filter((x, j) => j >= i && x === lost).length, q = pick(r, [...'ABC'].filter((x) => x !== lost && st.includes(x))); if (!q || uniq(st).length < 3) return null; const lastQ = st.lastIndexOf(q) + 1; if (lastQ < i) return null; const lastL = st.lastIndexOf(lost) + 1; if (lastL <= i) return null;
      return F(`Packets carry one frame each and arrive 1 ms apart, the first at 1 ms. Their streams, in order, are ${st.join(' ')}. Packet ${i} is lost, and its replacement arrives at ${late} ms. When is stream ${q} complete at the application over HTTP/2 on TCP? Over HTTP/3 on QUIC? With HTTP/3, how many packets wait for the replacement?`, [['HTTP/2', late, 0, 'ms'], ['HTTP/3', lastQ, 0, 'ms'], ['Packets held', hold3]], [`TCP delivers bytes strictly in order, so everything after packet ${i} waits until ${late} ms, whichever stream it is on.`, `QUIC keeps order only within a stream. Packet ${i} belongs to ${lost}, so ${q} is not held up.`, `The last frame of ${q} is packet ${lastQ}, at ${lastQ} ms.`, `Only later packets of stream ${lost} wait: ${hold3}.`]);
    }]));

/** The powers of two up to a, and the ones that add to it. */
const twos = (a) => { const all = range(0, Math.floor(Math.log2(a))).map((i) => 2 ** i); return { all, use: all.filter((x) => a & x).reverse() }; };
const modpow = (g, e, p) => { let x = 1; for (let i = 0; i < e; i++) x = (x * g) % p; return x; };
ch(29, 'TLS: securing the channel',
  sk('key-exchange', 'Diffie–Hellman by hand',
    [1500, 90, (r) => {
      const [p, g] = pick(r, [[11, 2], [13, 2], [17, 3], [19, 2], [23, 5], [29, 2], [31, 3], [37, 2], [41, 6], [43, 3], [47, 5]]), a = int(r, 3, 14), b = int(r, 3, p - 2), A = modpow(g, a, p), B = modpow(g, b, p), K = modpow(B, a, p); if (K === 1 || a === b || A === 1 || B === 1) return null;
      return F(`Client and server agree on p = ${p} and g = ${g}. The client's secret is ${a}. It receives ${B} from the server. What number does the client send, and what secret do they share?`, [['Client sends', A], ['Shared secret', K]], [`It sends $${g}^{${a}} \\bmod ${p} = ${A}$.`, `The shared secret is the server's number raised to the client's secret: $${B}^{${a}} \\bmod ${p}$.`, `Square and reduce: ${twos(a).all.map((e) => `$${B}^{${e}} \\to ${modpow(B, e, p)}$`).join(', ')}.`, `$${a} = ${twos(a).use.join(' + ')}$, so multiply the matching powers and reduce by ${p}.`, `The secret is ${K}.`]);
    }],
    [1750, 130, (r) => {
      const [p, g] = pick(r, [[23, 5], [29, 2], [31, 3], [37, 2], [41, 6], [43, 3], [47, 5], [53, 2], [59, 2]]), a = int(r, 6, Math.min(16, p - 2)), b = int(r, 3, p - 2), A = modpow(g, a, p), B = modpow(g, b, p), K = modpow(B, a, p); if (B === 1 || K === 1) return null;
      return F(`An eavesdropper sees a Diffie–Hellman exchange with p = ${p} and g = ${g}. The client sends ${A} and the server sends ${B}. The numbers are far too small to be safe. What is the client's secret, the smallest positive one that fits? What key do they share?`, [["Client's secret", a], ['Shared key', K]], [`Try powers of ${g} modulo ${p}: ${range(1, a).map((e) => modpow(g, e, p)).join(', ')}.`, `${A} first appears at power ${a}, so the client's secret is ${a}.`, `The key is $${B}^{${a}} \\bmod ${p} = ${K}$, by squaring: ${twos(a).all.map((e) => `$${B}^{${e}} \\to ${modpow(B, e, p)}$`).join(', ')}, and $${a} = ${twos(a).use.join(' + ')}$.`, 'Real keys use numbers so large that this search is hopeless.']);
    }]),
  sk('tls-records', 'Record overhead',
    [1550, 80, (r) => {
      const max = pick(r, [16384, 16384, 8192, 4096, 1400, 1370]), KiB = r() < 0.6, k = KiB ? int(r, 5, 900) : int(r, 5000, 900000), B = KiB ? k * 1024 : k, f = Math.ceil(B / max);
      return F(`TLS 1.3 encrypts ${KiB ? `${k} KiB (1 KiB = 1,024 bytes)` : `${n(k)} bytes`} of data in records of at most ${n(max)} data bytes. Each record adds a 5-byte header, 1 byte of hidden type and a 16-byte tag. How many records are there, and how many bytes are sent in all?`, [['Records', f], ['Bytes sent', B + 22 * f]], [`$${B} / ${max} = ${round(B / max, 2)}$, so ${f} records.`, `Each adds $5 + 1 + 16 = 22$ bytes.`, `$${B} + ${f} \\times 22 = ${B + 22 * f}$ bytes`]);
    }]),
  sk('cert-check', 'Checking a certificate',
    [1600, 100, (r) => {
      const d = pick(r, ['shop.example', 'bank.example', 'news.example']), today = int(r, 100, 300), names = [`www.${d}`, d, `a.b.${d}`, `api.${d}`, `mail.${d}`], rows = range(1, 6).map((i) => { const h = pick(r, names), san = r() < 0.55 ? `*.${d}` : r() < 0.85 ? h : pick(r, names), exp = r() < 0.75 ? today + int(r, 0, 90) : today - int(r, 1, 60), root = r() < 0.8 ? 'yes' : 'no'; return [i, h, san, exp, root]; });
      const okN = (h, s) => h === s || (s.startsWith('*.') && h.split('.').slice(1).join('.') === s.slice(2)), ok = rows.filter(([, h, s, e, t]) => okN(h, s) && e >= today && t === 'yes'), wild = rows.filter(([, h, s]) => !okN(h, s)); if (ok.length < 1 || ok.length > 4 || !wild.length) return null;
      return T(`It is day ${today}. A browser opens these six sites, each with the certificate shown. A certificate is good up to and including the day it expires. The last column says whether its chain leads to a root the browser trusts. Which connections does the browser accept without a warning?`, ok.map((x) => x[0]).join(' '), 'numbers in order, like 1 3 4', ['Name, date and chain must all pass.', `A wildcard stands for exactly one label, so *.${d} covers www.${d} but not ${d} or a.b.${d}.`, `Wrong name: ${wild.map((x) => x[0]).join(', ')}.`, `Expired: ${rows.filter((x) => x[3] < today).map((x) => x[0]).join(', ') || 'none'}. Not trusted: ${rows.filter((x) => x[4] === 'no').map((x) => x[0]).join(', ') || 'none'}.`, `Accepted: ${ok.map((x) => x[0]).join(' ')}.`], { show: tab(['', 'Site', 'Certificate name', 'Expires', 'Trusted'], rows), data: { today } });
    }]));

function mail(r, i, d) {
  const bad = pick(r, ['mailer.example', 'spam.test', 'lists.example']), sub = (x) => (r() < 0.4 ? `mail.${x}` : x);
  return { id: i, env: r() < 0.6 ? sub(d) : bad, spf: r() < 0.65 ? 'pass' : 'fail', sig: r() < 0.6 ? sub(d) : bad, dkim: r() < 0.65 ? 'pass' : 'fail' };
}
const org = (x) => x.replace(/^mail\./, '');
const fits = (x, d, strict) => (strict ? x === d : org(x) === d);
ch(30, 'Email: SMTP, IMAP and POP3',
  sk('email-auth', 'SPF, DKIM and DMARC',
    [1600, 100, (r) => {
      const d = pick(r, ['bank.example', 'shop.example', 'club.example']), m = range(1, 5).map((i) => mail(r, i, d)), ok = m.filter((x) => (x.spf === 'pass' && fits(x.env, d)) || (x.dkim === 'pass' && fits(x.sig, d))); if (ok.length < 1 || ok.length > 4 || !m.some((x) => !ok.includes(x) && (x.spf === 'pass' || x.dkim === 'pass'))) return null;
      return T(`Five messages all say From: news@${d}. DMARC passes if SPF or DKIM passes for a domain that aligns with the From domain. Alignment is relaxed, so a subdomain counts. Which messages pass DMARC?`, ok.map((x) => x.id).join(' '), 'numbers in order, like 1 3 4', [`A pass counts only for ${d} or a name under it.`, ...[['SPF', 'spf', 'env'], ['DKIM', 'dkim', 'sig']].map(([w, a, b]) => `Aligned ${w} pass: ${m.filter((x) => x[a] === 'pass' && fits(x[b], d)).map((x) => x.id).join(', ') || 'none'}.`), `One of the two is enough: ${ok.map((x) => x.id).join(' ')}.`], { show: tab(['', 'SPF domain', 'SPF', 'DKIM domain', 'DKIM'], m.map((x) => [x.id, x.env, x.spf, x.sig, x.dkim])), data: { d, m, ss: false, ds: false } });
    }],
    [1800, 130, (r) => {
      const d = pick(r, ['bank.example', 'shop.example', 'club.example']), m = range(1, 5).map((i) => ({ ...mail(r, i, d), num: 10 * int(r, 1, 60) })), ss = r() < 0.5, ds = r() < 0.5, fwd = pick(r, m), pol = pick(r, ['reject', 'quarantine']); if (!ss && !ds) return null; const pass = (x, f) => (!f && x.spf === 'pass' && fits(x.env, d, ss)) || (x.dkim === 'pass' && fits(x.sig, d, ds)), lost = m.filter((x) => !pass(x)), a = sum(lost.map((x) => x.num)); if (!lost.length || lost.length === 5) return null;
      return N(`Five streams of mail all say From: @${d}, whose DMARC policy is p=${pol} with ${ss ? 'strict' : 'relaxed'} SPF alignment and ${ds ? 'strict' : 'relaxed'} DKIM alignment. Strict needs exactly the same domain, and relaxed also allows subdomains. The last column counts messages. How many messages does the policy apply to because DMARC fails?`, a, ['DMARC passes if either SPF or DKIM passes and aligns. A pass that is not aligned is worth nothing.', `Aligned SPF pass: ${m.filter((x) => x.spf === 'pass' && fits(x.env, d, ss)).map((x) => x.id).join(', ') || 'none'}.`, `Aligned DKIM pass: ${m.filter((x) => x.dkim === 'pass' && fits(x.sig, d, ds)).map((x) => x.id).join(', ') || 'none'}.`, `Failing: ${lost.map((x) => x.id).join(', ')}, with $${lost.map((x) => x.num).join(' + ')} = ${a}$ messages.`], { show: tab(['', 'SPF domain', 'SPF', 'DKIM domain', 'DKIM', 'Sent'], m.map((x) => [x.id, x.env, x.spf, x.sig, x.dkim, x.num])), data: { d, m, ss, ds }, unit: 'messages' });
    }]),
  sk('mail-size', 'Attachments in base64',
    [1450, 70, (r) => {
      const b = int(r, 200, 9000), c = 4 * Math.ceil(b / 3), l = Math.ceil(c / 76), pad = (3 - (b % 3)) % 3;
      return F(`A ${n(b)}-byte file is attached to an email in base64. Every 3 bytes become 4 characters, and the end is padded with = signs. Lines hold 76 characters and every line, including the last, ends with CRLF. How many = signs are there, and how many bytes does the attachment take?`, [['Padding signs', pad], ['Total', c + 2 * l, 0, 'bytes']], [`$${b} / 3 = ${round(b / 3, 2)}$, so ${Math.ceil(b / 3)} groups and ${c} characters.`, `The last group holds ${b % 3 || 3} byte${b % 3 === 1 ? '' : 's'}, so ${pad} = sign${pad === 1 ? '' : 's'}.`, `$${c} / 76$ needs ${l} lines, each with 2 more bytes.`, `$${c} + 2 \\times ${l} = ${c + 2 * l}$ bytes`]);
    }],
    [1650, 90, (r) => {
      const M = int(r, 5, 50), t = pick(r, [0, 20, 50, 100, 200, 300, 500]), k = int(r, 1, 6), a = ((M * 1000 - t) * (76 / 78) * 0.75) / k / 1000, near = Math.max(0.006, a * 0.004);
      return N(`A mail server accepts messages of up to ${M} MB (1 MB = 1,000,000 bytes), as sent. The text and headers take ${t ? `${t} kB` : 'almost nothing'}. You attach ${k === 1 ? 'one file' : `${k} files of equal size`} in base64, with a CRLF after every 76 characters. What is the largest size ${k === 1 ? 'the file' : 'each file'} can be, in MB, to 2 decimal places?`, a, [`The attachments may take $${M} - ${t / 1000} = ${M - t / 1000}$ MB as sent.`, 'Of every 78 bytes sent, 76 are base64 characters, and 4 characters carry 3 bytes.', `So the useful share is $\\tfrac{76}{78} \\times \\tfrac34 = 0.7308$.`, `$${M - t / 1000} \\times 0.7308${k > 1 ? ` / ${k}` : ''} = ${round(a, 2)}$ MB`], { unit: 'MB', near });
    }]),
  sk('mx-order', 'Where the mail goes next',
    [1450, 80, (r) => {
      const k = int(r, 4, 5), pf = range(1, k).map(() => 10 * int(r, 1, 9)); if (uniq(pf).length < k) return null; const st = range(1, k).map(() => pick(r, ['times out', 'refuses', 'says 421', 'says 451', 'says 250', 'says 550'])), rows = shuffle(r, pf.map((p, i) => [`mx${i + 1}`, p, st[i]])), o = [...rows].sort(by((x) => x[1])), i = o.findIndex((x) => /250|550/.test(x[2])); if (i < 1) return null; const got = o[i][2] === 'says 250';
      return T(`A mail server has one message for a domain with these MX records. It tries hosts in order of preference. If it can't connect or gets a temporary failure (4xx), it moves to the next host. A permanent failure (5xx) ends the attempt. Which host settles it, and is the message delivered or bounced?`, `${o[i][0]} ${got ? 'delivered' : 'bounced'}`, 'like mx1 delivered', [`Lowest number first: ${o.map((x) => x[0]).join(', ')}.`, `${list(o.slice(0, i).map((x) => x[0]))} ${i > 1 ? 'fail' : 'fails'} for now, so it moves on.`, `${o[i][0]} ${o[i][2]}, which is ${got ? 'an acceptance' : 'a permanent refusal'}.`, `${o[i][0]} ${got ? 'delivered' : 'bounced'}`], { show: tab(['Host', 'Preference', 'What it does'], rows) });
    }]));

// ============================================================ Part 6: performance
ch(31, 'Latency, throughput and the bandwidth-delay product',
  sk('path-delay', 'Adding up delay',
    [1450, 90, (r) => {
      const L = 125 * int(r, 1, 12), k = int(r, 2, 4), ln = range(1, k).map(() => [pick(r, [1, 2, 5, 10, 20, 50, 100, 1000]), 10 * int(r, 1, 300)]), t = sum(ln.map(([R, d]) => (L * 8) / (R * 1000) + d / 200)), p = pick(r, [0, 0, 1, 2]);
      return N(`One ${n(L)}-byte packet crosses these links in order. Routers store the whole packet before sending it on${p ? `, and each of the ${k - 1} takes ${p} ms to process it` : ', and take no other time'}. Signals travel at 200 km per ms. How many ms until its last bit arrives, to 2 decimal places?`.replace('each of the 1 takes', 'the one router takes'), t + p * (k - 1), [`Sending: ${ln.map(([R]) => `${n((L * 8) / (R * 1000), 3)}`).join(' + ')} ms, from $${L * 8}$ bits at each rate.`, `Propagation: $${sum(ln.map((x) => x[1]))} / 200 = ${n(sum(ln.map((x) => x[1])) / 200, 3)}$ ms.`, ...(p ? [`Processing: $${k - 1} \\times ${p} = ${p * (k - 1)}$ ms.`] : []), `Total ${n(t + p * (k - 1), 2)} ms.`], { show: tab(['Link', 'Rate (Mbps)', 'Length (km)'], ln.map(([R, d], i) => [i + 1, n(R), n(d)])), unit: 'ms', near: 0.015 });
    }],
    [1750, 120, (r) => {
      const L = pick(r, [500, 1000, 1250, 1500]), R = sample(r, [1, 2, 4, 5, 10, 20, 50, 100], 3), k = int(r, 3, 60), d = int(r, 0, 60), tx = R.map((x) => (L * 8) / (x * 1000)), m = Math.max(...tx), a = sum(tx) + (k - 1) * m + d;
      return N(`${k} packets of ${n(L)} bytes are sent back to back over three links of ${R[0]}, ${R[1]} and ${R[2]} Mbps, in that order. Routers store and forward, with plenty of buffer. Propagation adds ${d} ms in all. How many ms after the start does the last packet finish arriving, to 1 decimal place?`, a, [`One packet takes ${tx.map((x) => n(x, 3)).join(', ')} ms on the three links.`, `The first packet needs all three: ${n(sum(tx), 3)} ms.`, `After that packets come out at the pace of the slowest link, one every ${n(m, 3)} ms.`, `$${round(sum(tx), 3)} + ${k - 1} \\times ${m}${d ? ` + ${d}` : ''} = ${round(a, 1)}$ ms`], { unit: 'ms', near: 0.06 });
    }]),
  sk('bandwidth-delay', 'Filling the pipe',
    [1450, 75, (r) => {
      const C = pick(r, [20, 50, 100, 200, 400, 500, 1000, 2500, 10000]), rtt = int(r, 4, 250), W = pick(r, [64, 128, 256, 512, 1024, 2048, 4096]), bdp = (C * rtt) / 8, u = (100 * W * 1.024) / bdp; if (u > 90 || u < 1) return null;
      return F(`A ${n(C)} Mbps path has a round trip of ${rtt} ms. What is its bandwidth-delay product in kB (1 kB = 1,000 bytes)? With a window of ${n(W)} KiB (1 KiB = 1,024 bytes), what percentage of the path can one TCP connection use, to 1 decimal place?`, [['Product', bdp, 0.05, 'kB'], ['Used', u, 0.1, '%']], [`$${C} \\times 10^6 \\times ${rtt / 1000}$ s $= ${C * rtt * 1000}$ bits, or ${n(bdp, 1)} kB.`, `The window is $${W} \\times 1.024 = ${round(W * 1.024, 1)}$ kB.`, 'One window goes out per round trip, so the share used is window over product.', `$${round(W * 1.024, 1)} / ${round(bdp, 1)} = ${round(u, 1)}\\%$`]);
    }],
    [1700, 110, (r) => {
      const C = pick(r, [100, 200, 500, 1000, 2000, 10000]), rtt = 10 * int(r, 1, 25), W = pick(r, [64, 128, 256, 512, 1024]), one = (W * 1024 * 8) / (rtt * 1000), k = Math.ceil(C / one), GB = int(r, 1, 40), use = int(r, 2, 8); if (k < 3 || k > 400 || use * one >= C) return null; const t = (GB * 8000) / (use * one);
      return F(`A ${n(C)} Mbps path has a ${rtt} ms round trip. Each TCP connection is limited to a ${n(W)} KiB window (1 KiB = 1,024 bytes). How many connections are needed to fill the path? With only ${use} connections, how many seconds does it take to move ${GB} GB (1 GB = $10^9$ bytes), to the nearest second?`, [['Connections', k], ['Time', t, Math.max(1, t / 200), 's']], [`One connection gets $${W * 1024} \\times 8 / ${rtt / 1000}$ s $= ${round(one, 2)}$ Mbps.`, `$${C} / ${round(one, 2)} = ${round(C / one, 2)}$, so ${k} connections.`, `With ${use}: ${round(use * one, 2)} Mbps, less than the path can carry.`, `$${GB * 8000} / ${round(use * one, 2)} = ${round(t, 0)}$ s`]);
    }]),
  sk('slow-start-time', 'Short transfers and slow start',
    [1850, 130, (r) => {
      const iw = pick(r, [2, 4, 10, 10, 10]), M = pick(r, [1000, 1200, 1400, 1460]), rtt = 5 * int(r, 2, 50), S = int(r, 20, 900), seg = Math.ceil((S * 1000) / M), hs = pick(r, [1, 2, 3]); let k = 0, c = iw, s = 0; while (s < seg) { s += c; c *= 2; k++; } if (k < 2) return null;
      const w = { 1: 'TCP alone, with no TLS', 2: 'TCP and TLS 1.3', 3: 'TCP and TLS 1.2' }[hs], a = (hs + k) * rtt;
      return N(`A client opens a new connection (${w}) and asks for a ${S} kB file (1 kB = 1,000 bytes). The server starts with ${iw} segments of ${n(M)} bytes and doubles its window every round trip. The round trip is ${rtt} ms, the link is very fast and nothing is lost. How many ms until the whole file has arrived?`, a, [`Setup takes ${hs} round trip${hs > 1 ? 's' : ''}.`, `The file is $\\lceil ${S * 1000} / ${M} \\rceil = ${seg}$ segments.`, `Sent after each round: ${range(1, k).map((i) => iw * (2 ** i - 1)).join(', ')}. So ${k} rounds, and the request travels at the start of the first.`, `$(${hs} + ${k}) \\times ${rtt} = ${a}$ ms`], { unit: 'ms' });
    }]));

ch(32, 'Congestion, queues and bufferbloat',
  sk('mm1-queue', 'Waiting in a random queue',
    [1500, 80, (r) => {
      const R = pick(r, [2, 5, 10, 20, 50, 100, 200]), L = pick(r, [250, 500, 1000, 1250]), mu = (R * 1e6) / (L * 8), rho = int(r, 30, 97), lam = (mu * rho) / 100, W = 1000 / (mu - lam), q = rho / (100 - rho); if (lam % 1) return null;
      return F(`Packets of ${n(L)} bytes on average arrive at a ${R} Mbps link at ${n(lam)} a second. Treat it as an M/M/1 queue. How long does a packet spend there on average, waiting and being sent, in ms? How many packets are there on average? Give both to 2 decimal places.`, [['Time', W, Math.max(0.006, W / 200), 'ms'], ['Packets', q, Math.max(0.006, q / 200)]], [`The link can send $\\mu = ${R * 1e6} / ${L * 8} = ${mu}$ packets a second.`, `$W = 1/(\\mu - \\lambda) = 1/${round(mu - lam, 2)}$ s $= ${n(W, 3)}$ ms.`, `Little's law: $\\lambda W = ${lam} \\times ${round(W / 1000, 6)} = ${round(q, 2)}$ packets.`]);
    }],
    [1750, 110, (r) => {
      const L = pick(r, [250, 500, 1000, 1250, 1500]), lam = 100 * int(r, 2, 90), W = pick(r, [0.5, 1, 2, 4, 5, 10, 20]), mu = lam + 1000 / W, R = (mu * L * 8) / 1e6, bigger = r() < 0.5;
      if (bigger) return N(`${n(lam)} packets a second arrive at a link, ${n(L)} bytes each on average. Treat it as an M/M/1 queue. How fast must the link be, in Mbps, for packets to spend ${W} ms there on average, including being sent?`, R, [`$W = 1/(\\mu - \\lambda)$, so $\\mu = \\lambda + 1/W$.`, `$\\mu = ${lam} + ${1000 / W} = ${mu}$ packets a second.`, `$${mu} \\times ${L * 8} = ${round(mu * L * 8, 0)}$ bit/s, or ${n(R, 3)} Mbps.`], { unit: 'Mbps', near: 0.006 });
      const k = int(r, 2, 9), x = (100 * (1000 / W)) / mu, rho = 100 - x; if (rho < 20) return null; const g = 100 - x / k;
      return F(`An M/M/1 link serves ${n(mu)} packets a second on average and ${n(lam)} arrive. How long does a packet spend there on average, in ms? By what percentage can arrivals grow before that time becomes ${k} times as long? Give the percentage to 1 decimal place.`, [['Time', W, 0.006, 'ms'], ['Growth', 100 * (g / rho - 1), 0.1, '%']], [`$W = 1/(${mu} - ${lam}) = 1/${1000 / W}$ s $= ${W}$ ms.`, `For ${k} times as long, $\\mu - \\lambda$ must shrink to $${1000 / W} / ${k} = ${round(1000 / W / k, 2)}$.`, `Then $\\lambda = ${round(mu - 1000 / W / k, 1)}$.`, `That is ${round(100 * (g / rho - 1), 1)}% more than ${n(lam)}.`]);
    }]),
  sk('bufferbloat', 'Buffers and delay',
    [1450, 70, (r) => {
      const R = pick(r, [1, 2, 4, 5, 8, 10, 16, 20]), KiB = r() < 0.5, B = pick(r, [64, 100, 128, 200, 250, 256, 500, 512, 1000, 1024]), idle = int(r, 8, 60), bits = B * (KiB ? 1024 : 1000) * 8, q = bits / (R * 1000), f = int(r, 50, 100); if (q > 5000) return null; const a = idle + (q * f) / 100;
      return N(`A home router has a ${n(B)} ${KiB ? 'KiB buffer (1 KiB = 1,024 bytes)' : 'kB buffer (1 kB = 1,000 bytes)'} in front of a ${R} Mbps uplink. A ping takes ${idle} ms when the line is idle. During an upload the buffer stays ${f === 100 ? 'full' : `${f}% full`}. What does the ping take now, to the nearest ms?`, a, [`Queued: $${round((bits * f) / 100, 0)}$ bits.`, `At ${R} Mbps that takes $${n((q * f) / 100, 1).replaceAll(',', '')}$ ms to drain, and the ping waits behind it.`, `$${idle} + ${round((q * f) / 100, 1)} = ${round(a, 0)}$ ms`], { unit: 'ms', near: Math.max(0.6, a / 200) });
    }],
    [1700, 100, (r) => {
      const C = pick(r, [1, 2, 10, 20, 40, 100, 200, 400]), rtt = 10 * int(r, 1, 25), m = int(r, 10, 300), N0 = m * m, full = (C * 1e9 * rtt) / 1000 / 8 / 1e6, a = full / m, ms = rtt / m; if (a < 0.05) return null;
      return F(`A ${C} Gbps core link carries ${n(N0)} long TCP flows that are out of step, with a round trip of ${rtt} ms. The rule for its buffer is bandwidth × round trip / √N. How large is the buffer in MB (1 MB = $10^6$ bytes)? How long does it take to drain when full, in ms? Give both to 2 decimal places.`, [['Buffer', a, Math.max(0.006, a / 200), 'MB'], ['Drain time', ms, Math.max(0.006, ms / 200), 'ms']], [`Bandwidth × round trip: $${C} \\times 10^9 \\times ${rtt / 1000} / 8$ bytes = ${n(full)} MB.`, `$\\sqrt{${N0}} = ${m}$, so the buffer is $${full} / ${m} = ${round(a, 2)}$ MB.`, `It drains at the link rate: $${rtt} / ${m} = ${round(ms, 2)}$ ms.`]);
    }]),
  sk('codel', 'When CoDel starts to drop',
    [1650, 90, (r) => {
      const v = range(0, 19).map(() => (r() < 0.86 ? int(r, 6, 38) : int(r, 1, 4))), t0 = 20 * int(r, 0, 20); let since = -1, a = -1; v.forEach((x, i) => { if (x < 5) since = -1; else { if (since < 0) since = i; if (a < 0 && i - since >= 5) a = i; } }); if (a < 6) return null;
      return N(`CoDel measures how long each packet spent in the queue. It starts dropping at the first packet for which that time has stayed at 5 ms or more for 100 ms. Packets leave every 20 ms, the first at ${t0} ms. Their queueing times in ms are shown in order, along each row. At what time does CoDel start dropping?`, t0 + 20 * a, ['Any packet under 5 ms resets the clock. A large value on its own does not matter.', `The last reset before the drop is packet ${a - 5} in the list, so times are 5 ms or more from packet ${a - 4}, at ${t0 + 20 * (a - 5)} ms.`, `100 ms later, at ${t0 + 20 * a} ms, it is still at least 5 ms: ${v.slice(a - 5, a + 1).join(', ')}.`], { show: code(range(0, 3).map((i) => v.slice(i * 5, i * 5 + 5).map((x) => String(x).padStart(4)).join(''))), unit: 'ms' });
    }]));

ch(33, 'Quality of service and traffic management',
  sk('token-bucket', 'Token buckets',
    [1600, 90, (r) => {
      const R = pick(r, [1, 2, 4, 5, 8, 10]), L = pick(r, [500, 800, 1000, 1200, 1250, 1500]), B = 500 * int(r, 6, 40), g = pick(r, [0, 0.2, 0.25, 0.4, 0.5, 0.8, 1]), k = int(r, 12, 30), add = round(R * 125 * g); let t = B, ok = 0; for (let i = 0; i < k; i++) { if (i) t = Math.min(B, t + add); if (t >= L) { t -= L; ok++; } } if (ok === k || (add && ok * L <= B)) return null;
      return N(`A policer's token bucket holds ${n(B)} bytes and starts full. It refills at ${R} Mbps. ${k} packets of ${n(L)} bytes arrive ${g ? `one every ${g} ms` : 'at the same instant'}. A packet passes if the bucket holds at least its size, and uses that many tokens. Otherwise it is dropped and uses none. How many pass?`, ok, g ? [`Between packets the bucket gains $${R} \\times 125 \\times ${g} = ${round(add, 2)}$ bytes, since 1 Mbps is 125 bytes a ms.`, `Each packet that passes takes ${L}, more than that, so the level falls until packets have to be dropped.`, `The bucket never refills to the top, so in all there are $${B} + ${k - 1} \\times ${round(add, 2)} = ${round(B + (k - 1) * add, 2)}$ bytes of tokens.`, `$${round(B + (k - 1) * add, 2)} / ${L} = ${round((B + (k - 1) * add) / L, 2)}$, so ${ok} pass.`] : ['No time passes, so nothing refills.', `$${B} / ${L} = ${round(B / L, 2)}$, so ${ok} pass and ${k - ok} are dropped.`], { unit: 'packets' });
    }],
    [1850, 140, (r) => {
      const R = pick(r, [1, 2, 4, 8]), B = 500 * int(r, 4, 12), m = R * 125; let at = 0; const p = range(1, 7).map((i) => { if (i > 1) at += int(r, 0, 6); return [at, 100 * int(r, 5, 15)]; }); let t = B, last = 0; const log = p.map(([a, l]) => { t = Math.min(B, t + (a - last) * m); last = a; const ok = t >= l; const before = t; if (ok) t -= l; return [ok, before]; }); const bad = log.map((x, i) => (x[0] ? 0 : i + 1)).filter(Boolean); if (bad.length < 1 || bad.length > 3 || !log.at(-1)[0] && bad.length === 1) return null;
      return F(`A token bucket holds at most ${n(B)} bytes, starts full, and refills at ${R} Mbps. These packets arrive. A packet passes if there are enough tokens for all of it, and uses them. Otherwise it is dropped and uses none. How many are dropped, and how many bytes of tokens are left just after the last packet?`, [['Dropped', bad.length], ['Tokens left', t, 0, 'bytes']], [`$${R}$ Mbps is ${m} bytes a ms.`, `Tokens when each packet arrives: ${log.map((x) => n(x[1])).join(', ')}, never more than ${n(B)}.`, `Dropped: packet${bad.length > 1 ? 's' : ''} ${list(bad)}.`, `After the last packet ${n(t)} bytes are left.`], { show: tab(['Packet', 'Time (ms)', 'Bytes'], p.map(([a, l], i) => [i + 1, a, l])) });
    }]),
  sk('fair-queueing', 'Sharing by weight',
    [1650, 100, (r) => {
      const w = range(1, 4).map(() => pick(r, [1, 1, 2, 3, 4, 5])), C = 10 * int(r, 6, 30), d = w.map(() => int(r, 5, C)), got = [0, 0, 0, 0]; let left = C, live = [0, 1, 2, 3], rounds = 0; const say2 = []; while (live.length) { const u = left / sum(live.map((i) => w[i])), full = live.filter((i) => d[i] <= u * w[i]); rounds++; if (!full.length) { live.forEach((i) => { got[i] = u * w[i]; }); say2.push(`${list(live.map((i) => AZ[i]))} split the last ${round(left, 2)} by weight, ${round(u, 2)} for each unit.`); break; } say2.push(`At ${round(u, 2)} for each unit of weight, ${list(full.map((i) => AZ[i]))} need${full.length > 1 ? '' : 's'} no more than the share and get${full.length > 1 ? '' : 's'} all ${full.length > 1 ? 'they ask' : 'it asks'}.`); full.forEach((i) => { got[i] = d[i]; left -= d[i]; }); live = live.filter((i) => !full.includes(i)); } if (rounds < 2 || !live.length || sum(d) <= C || rounds > 4) return null; const i = pick(r, live);
      return N(`Weighted fair queueing shares a ${C} Mbps link between four classes. A class that doesn't need its share leaves the rest for the others, who split it by weight. How many Mbps does class ${AZ[i]} get, to 1 decimal place?`, got[i], [...say2, `${AZ[i]} gets ${round(got[i], 1)} Mbps.`], { show: tab(['Class', 'Weight', 'Wants (Mbps)'], w.map((x, j) => [AZ[j], x, d[j]])), unit: 'Mbps', near: 0.1 });
    }],
    [1900, 140, (r) => {
      const w = shuffle(r, pick(r, [[1, 2, 3], [1, 2, 4], [1, 1, 2], [1, 3, 4], [2, 3, 4], [1, 2, 6]])), q = range(0, 2).map(() => range(1, int(r, 2, 3)).map(() => 100 * int(r, 1, 15))), f = q.flatMap((l, i) => l.map((_, j) => ({ id: `${AZ[i]}${j + 1}`, f: sum(l.slice(0, j + 1)) / w[i], s: l[j] }))), o = [...f].sort(by((x) => x.f)); if (o.some((x, i) => i && x.f - o[i - 1].f < 1) || f.length < 7) return null;
      return T(`Three queues are all full of waiting packets at time 0. Weighted fair queueing gives each packet a finish number: the finish number of the packet ahead of it in its queue, or 0, plus its size divided by the queue's weight. The lowest finish number goes first. Which are the first five packets sent?`, o.slice(0, 5).map((x) => x.id).join(' '), 'like A1 B1 B2 C1 A2', [...range(0, 2).map((i) => `${AZ[i]}: ${f.filter((x) => x.id[0] === AZ[i]).map((x) => `${x.id} ${round(x.f, 1)}`).join(', ')}.`), `Sorted: ${o.slice(0, 5).map((x) => x.id).join(', ')}.`], { show: tab(['Queue', 'Weight', 'Packet sizes, first to last'], q.map((l, i) => [AZ[i], w[i], l.join(', ')])) });
    }]),
  sk('dscp', 'Reading a DSCP mark',
    [1500, 60, (r) => {
      const c = int(r, 1, 4), d = int(r, 1, 3), v = 8 * c + 2 * d, e = int(r, 0, 3), o = { 1: [1, 2, 3], 2: [1, 2, 3], 3: [1, 2, 3] }[d], len = int(r, 40, 1500), c2 = int(r, 1, 4), d2 = int(r, 1, 3), e2 = int(r, 0, 3), v2 = 8 * c2 + 2 * d2; if (d === d2) return null;
      return T(`Two packets wait in one router. The second byte of their IPv4 headers is 0x${hex(v * 4 + e, 2)} and 0x${hex(v2 * 4 + e2, 2)}. The top 6 bits are the DSCP, and AF class x with drop level y is the value 8x + 2y. Name both classes, then say which packet has the higher drop level.`, `AF${c}${d} AF${c2}${d2} ${d > d2 ? 'first' : 'second'}`, 'like AF21 AF43 second', [`0x${hex(v * 4 + e, 2)} is ${bin(v * 4 + e, 8)}. Drop the last 2 bits, which are for ECN: ${bin(v, 6)} is ${v}.`, `$${v} = 8 \\times ${c} + 2 \\times ${d}$, so AF${c}${d}.`, `0x${hex(v2 * 4 + e2, 2)} gives ${v2}, so AF${c2}${d2}.`, `A higher second digit means dropped sooner within its class: the ${d > d2 ? 'first' : 'second'}.`]);
    }]));

ch(34, 'Caching and content delivery networks',
  sk('hit-rate', 'Hit rates and origin load',
    [1500, 80, (r) => {
      const q = 1000 * int(r, 5, 200), h = int(r, 60, 98), s = int(r, 20, 90), kB = pick(r, [20, 40, 50, 100, 200, 250, 500]), o = (q * (100 - h) * (100 - s)) / 10000, g = (o * kB * 8) / 1e6;
      return F(`A CDN gets ${n(q)} requests a second. Edge caches answer ${h}% of them. The misses go to a shield cache, which answers ${s}% of what it sees. The rest go to the origin, and each answer is ${kB} kB (1 kB = 1,000 bytes). How many requests a second reach the origin? How much does it send, in Gbps, to 2 decimal places?`, [['Requests', o, 0.5], ['Sends', g, Math.max(0.006, g / 200), 'Gbps']], [`Past the edge: $${q} \\times ${round(1 - h / 100, 2)} = ${round((q * (100 - h)) / 100, 0)}$ a second.`, `Past the shield: $${round((q * (100 - h)) / 100, 0)} \\times ${round(1 - s / 100, 2)} = ${round(o, 1)}$ a second.`, `$${round(o, 1)} \\times ${kB * 8000}$ bits $= ${round(g, 2)}$ Gbps`]);
    }],
    [1700, 100, (r) => {
      const e = int(r, 5, 30), o = 10 * int(r, 9, 40), h = int(r, 50, 90), m = (h * e + (100 - h) * (e + o)) / 100, k = pick(r, [2, 3, 4]), tgt = m / k; if (tgt <= e + 1 || (tgt * 10) % 1 > 1e-9) return null; const a = 100 * (1 - (tgt - e) / o);
      return N(`An edge cache is ${e} ms from users. On a miss it also has to fetch from the origin, which adds ${o} ms. The hit rate is ${h}%. What hit rate would cut the average response time to 1/${k} of what it is now? Give a percentage to 1 decimal place.`, a, [`Every request takes ${e} ms, and misses take ${o} more.`, `Now: $${e} + ${round(1 - h / 100, 2)} \\times ${o} = ${round(m, 2)}$ ms.`, `Target: $${round(m, 2)} / ${k} = ${round(tgt, 2)}$ ms.`, `The miss rate must be $(${round(tgt, 2)} - ${e}) / ${o} = ${round((tgt - e) / o, 4)}$, so the hit rate is ${round(a, 1)}%.`], { unit: '%', near: 0.06 });
    }]),
  sk('cdn-freshness', 'Fresh, stale and gone',
    [1750, 120, (r) => {
      const a = 10 * int(r, 3, 12), s = 10 * int(r, 2, 12); let t = 0; const q = [0, ...range(1, 6).map(() => (t += 10 * int(r, 1, Math.ceil(a / 7)) + 5 * int(r, 0, 1)))]; let at = 0, wait = 1, stale = 0; const log = ['waits']; for (const x of q.slice(1)) { const age = x - at; if (age < a) log.push('fresh'); else if (age < a + s) { stale++; at = x; log.push('stale'); } else { wait++; at = x; log.push('waits'); } } if (!stale || wait < 2 && r() < 0.8) return null;
      return F(`An empty edge cache gets requests at ${q.join(', ')} s, with max-age=${a} and stale-while-revalidate=${s}. A copy is fresh until its age reaches ${a} s. For the next ${s} s it is served stale while a new copy is fetched, whose age starts at that moment. How many requests must wait for the origin? How many get a stale copy?`, [['Wait', wait], ['Stale', stale]], [`Under ${a} s old a copy is fresh. From ${a} s up to ${a + s} s it is stale but usable. From ${a + s} s it is gone.`, `In order: ${log.join(', ')}.`, 'Every stale or waiting request also resets the age to 0.', `${wait} wait${wait > 1 ? '' : 's'} and ${stale} get${stale > 1 ? '' : 's'} a stale copy.`]);
    }]));

const ringTable = (b) => tab(['Server', 'Position'], b);
const owner = (b, k) => [...b].sort(by((x) => x[1])).find((x) => x[1] >= k)?.[0] ?? [...b].sort(by((x) => x[1]))[0][0];
ch(35, 'Load balancing and anycast',
  sk('hash-ring', 'Consistent hashing',
    [1450, 75, (r) => {
      const S = 360, p = sample(r, range(0, 71), 4).map((x) => x * 5), b = p.map((x, i) => [AZ[i], x]), ks = sample(r, range(0, 359), 5), mx = Math.max(...p); if (!ks.some((k) => k > mx)) return null; const o = ks.map((k) => owner(b, k)); if (uniq(o).length < 3) return null;
      return T(`Servers sit on a hash ring of positions 0 to 359. A key belongs to the first server at or after its position, going up and wrapping round to 0. Which servers own the keys at positions ${ks.join(', ')}?`, o.join(' '), 'letters in order, like A C B B D', [`Round the ring: ${[...b].sort(by((x) => x[1])).map((x) => `${x[0]} at ${x[1]}`).join(', ')}.`, `Any key past ${mx} wraps to ${owner(b, 0)}.`, ...[ks.map((k, i) => `${k}: ${o[i]}`).join(', ') + '.']], { show: ringTable(b) });
    }],
    [1750, 130, (r) => {
      const p = sample(r, range(0, 71), 5).map((x) => x * 5), b = p.slice(0, 4).map((x, i) => [AZ[i], x]), arc = (l, id) => { const s = [...l].sort(by((x) => x[1])), i = s.findIndex((x) => x[0] === id); return (s[i][1] - s.at(i - 1)[1] + 360) % 360 || 360; };
      if (r() < 0.5) { const b2 = [...b, ['E', p[4]]], x = pick(r, 'ABCD'), sh = (100 * arc(b2, 'E')) / 360, loser = owner(b, p[4]); return F(`Keys spread evenly over a hash ring of positions 0 to 359, and each belongs to the first server at or after it, wrapping round. A new server E joins at position ${p[4]}. What percentage of all keys move to E? What percentage does ${loser}, the server they come from, still hold? Give 1 decimal place.`, [['Move to E', sh, 0.1, '%'], [`${loser} keeps`, (100 * arc(b2, loser)) / 360, 0.1, '%']], [`Just before ${p[4]} on the ring comes ${[...b2].sort(by((x) => x[1])).at([...b2].sort(by((x) => x[1])).findIndex((x) => x[0] === 'E') - 1).join(' at ')}.`, `E takes the ${arc(b2, 'E')} positions after that, up to its own: $${arc(b2, 'E')} / 360 = ${round(sh, 1)}\\%$.`, `Those keys all came from ${loser}, which had ${arc(b, loser)} positions and keeps ${arc(b2, loser)}: ${round((100 * arc(b2, loser)) / 360, 1)}%.`, 'No other server is affected.'], { show: ringTable(b) }); }
      const x = pick(r, 'ABCD'), rest = b.filter((y) => y[0] !== x), heir = owner(rest, b.find((y) => y[0] === x)[1]), load = arc(rest, heir) * 100 / 360;
      return F(`Keys spread evenly over a hash ring of positions 0 to 359, and each belongs to the first server at or after it, wrapping round. Server ${x} fails and leaves the ring. What percentage of all keys must move? What percentage does the busiest server then hold? Give 1 decimal place.`, [['Keys moved', (100 * arc(b, x)) / 360, 0.1, '%'], ['Busiest holds', (100 * Math.max(...rest.map((y) => arc(rest, y[0])))) / 360, 0.1, '%']], [`${x} held the ${arc(b, x)} positions up to its own: $${arc(b, x)} / 360 = ${round((100 * arc(b, x)) / 360, 1)}\\%$.`, `They all go to the next server round, ${heir}, which now holds ${round(load, 1)}%.`, `The shares are now ${rest.map((y) => `${y[0]} ${round((100 * arc(rest, y[0])) / 360, 1)}%`).join(', ')}.`], { show: ringTable(b) });
    }]),
  sk('backends', 'Spare capacity and remapping',
    [1450, 75, (r) => {
      const q = 1000 * int(r, 15, 400), c = 500 * int(r, 3, 30), f = int(r, 1, 3), u = pick(r, [60, 70, 75, 80, 90, 100]), eff = (c * u) / 100, k = Math.ceil(q / eff), a = k + f; if (k < 3 || k > 90) return null;
      return F(`A service peaks at ${n(q)} requests a second. Each server can take ${n(c)} a second and must not run above ${u}% of that, even after ${f} server${f > 1 ? 's have' : ' has'} failed at peak. How many servers are needed? With all of them working at peak, what percentage of its full capacity does each use, to 1 decimal place?`, [['Servers', a], ['Load', (100 * q) / (a * c), 0.1, '%']], [`Each may carry $${c} \\times ${u / 100} = ${round(eff, 1)}$ a second.`, `$${q} / ${round(eff, 1)} = ${round(q / eff, 2)}$, so ${k} must survive.`, `Add ${f} that may fail: ${a}.`, `Normal load: $${q} / (${a} \\times ${c}) = ${round((100 * q) / (a * c), 1)}\\%$.`]);
    }],
    [1700, 100, (r) => {
      const m = int(r, 3, 9), b = m + int(r, 1, 2), L = lcm(m, b), up = r() < 0.6, [x, y] = up ? [m, b] : [b, m], ks = sample(r, range(10, 199), 8), mv = ks.filter((k) => k % m !== k % b), a = 100 * (1 - m / L); if (mv.length === 8 || mv.length < 3) return null;
      return F(`A cache fleet stores each key on server hash mod n. It ${up ? 'grows' : 'shrinks'} from ${x} servers to ${y}. Eight keys have hashes ${ks.join(', ')}. How many of these change server? Over all keys, with hashes evenly spread, what percentage change server? Give 1 decimal place.`, [['Keys that move', mv.length], ['Overall', a, 0.1, '%']], [`A key stays only if its remainders mod ${x} and mod ${y} are equal.`, mv.length === 8 ? 'None stay.' : `Of the eight, ${list(ks.filter((k) => !mv.includes(k)))} stay${ks.length - mv.length > 1 ? '' : 's'}, so ${mv.length} move.`, `The pair of remainders repeats every $\\text{lcm}(${x}, ${y}) = ${L}$, and agrees only for 0 to ${m - 1}.`, `$1 - ${m}/${L} = ${round(a, 1)}\\%$ move. Consistent hashing would move about ${round((100 * (b - m)) / b, 1)}%.`]);
    }]));

// ============================================================ Part 7: operating real networks
const ladder = (rt) => { // Returns [winner, step that decided]
  let l = [...rt]; const cutBy = (f, name) => { const m = Math.min(...l.map(f)), k = l.filter((x) => f(x) === m); if (k.length < l.length) last = name; l = k; }; let last = '';
  cutBy((x) => -x.lp, 'LOCAL_PREF'); if (l.length > 1) cutBy((x) => x.path.length, 'AS path length'); if (l.length > 1) { const k = l.filter((x) => !l.some((y) => y.path[0] === x.path[0] && y.med < x.med)); if (k.length < l.length) last = 'MED'; l = k; } if (l.length > 1) cutBy((x) => (x.via === 'eBGP' ? 0 : 1), 'eBGP over iBGP'); if (l.length > 1) cutBy((x) => x.igp, 'IGP cost'); if (l.length > 1) cutBy((x) => x.rid, 'router ID'); return [l[0], last]; };
ch(36, 'BGP in depth: policy and operations',
  sk('bgp-ladder', 'Walking the decision process',
    [1750, 110, (r) => ladderAsk(r, 4, (w) => w !== 'LOCAL_PREF')],
    [2050, 160, (r) => ladderAsk(r, 5, (w, a, rt) => w !== 'LOCAL_PREF' && ladder(rt.map((x) => ({ ...x, path: [0, ...x.path] })))[0].id !== a.id && ladder(rt.map((x) => ({ ...x, med: 0 })))[0].id !== a.id)]),
  sk('route-origin', 'Origin validation and iBGP',
    [1700, 100, (r) => {
      const b = quad(203, 0, 0, 0) + 65536 * 0 + 1024 * int(r, 0, 60), as = sample(r, range(64500, 64599), 3), ro = [[net(b, 22), 22, pick(r, [22, 23, 24]), as[0]], [net(b, 22) + 256 * int(r, 0, 3), 24, 24, as[1]]], an = range(1, 5).map(() => { const p = pick(r, [21, 22, 23, 24, 24, 25]); return [net(b + 256 * int(r, 0, 3) + (r() < 0.2 ? 1024 : 0), p), p, pick(r, [as[0], as[0], as[1], as[2]])]; }); if (uniq(an.map(String)).length < 5) return null;
      const st = an.map(([x, p, o]) => { const cov = ro.filter(([y, q]) => p >= q && inside(x, y, q)); return !cov.length ? 'N' : cov.some(([, , m, a]) => p <= m && a === o) ? 'V' : 'I'; }); if (uniq(st).length < 3) return null;
      return T(`These signed route origins (ROAs) exist, each with a prefix, its longest allowed length and an AS: ${ro.map(([x, p, m, a]) => `${ip(x)}/${p} up to /${m} by ${a}`).join('; ')}. Mark each announcement below V for valid, I for invalid or N for not found.`, st.join(' '), 'letters in order, like V I N V I', ['Not found means no ROA prefix covers the announcement.', 'If one does cover it, some covering ROA must match the origin AS and allow the length. Otherwise it is invalid.', `Covered: ${an.map((x, i) => (st[i] === 'N' ? 0 : i + 1)).filter(Boolean).join(', ')}.`, `Results: ${st.join(' ')}.`], { show: tab(['', 'Announced prefix', 'Origin AS'], an.map(([x, p, o], i) => [i + 1, `${ip(x)}/${p}`, o])), data: { ro, an } });
    }]),
  sk('ibgp-sessions', 'Meshes and reflectors',
    [1500, 80, (r) => {
      const m = int(r, 10, 250), k = int(r, 2, 4), full = (m * (m - 1)) / 2, a = (m - k) * k + (k * (k - 1)) / 2;
      return F(`An AS has ${m} routers that all speak iBGP. How many sessions does a full mesh need? It then makes ${k} of the routers route reflectors, which mesh with each other. Every other router peers with ${k === 2 ? 'both' : `all ${k}`} reflectors and nothing else. How many iBGP sessions are there now?`, [['Full mesh', full], ['With reflectors', a]], [`Full mesh: $${m} \\times ${m - 1} / 2 = ${full}$.`, `Clients: $(${m} - ${k}) \\times ${k} = ${(m - k) * k}$ sessions.`, `Between reflectors: $${k} \\times ${k - 1} / 2 = ${(k * (k - 1)) / 2}$.`, `$${(m - k) * k} + ${(k * (k - 1)) / 2} = ${a}$`]);
    }]));
function ladderAsk(r, k, want) {
  const nb = sample(r, range(64500, 64999), 2), rt = range(1, k).map((i) => { const via = pick(r, ['eBGP', 'eBGP', 'iBGP']); return { id: AZ[i - 1], lp: pick(r, [100, 100, 100, 200]), path: [pick(r, nb), ...range(1, pick(r, [1, 1, 2])).map(() => int(r, 65000, 65400))], med: pick(r, [0, 10, 20, 50]), via, igp: via === 'eBGP' ? 0 : pick(r, [5, 10, 20]), rid: i }; }), [a, why] = ladder(rt); if (!want(why, a, rt) || rt.some((x) => new Set(x.path).size < x.path.length)) return null;
  const live = rt.filter((x) => x.lp === Math.max(...rt.map((y) => y.lp))), short = live.filter((x) => x.path.length === Math.min(...live.map((y) => y.path.length)));
  return T(`Which of these routes to one prefix does BGP choose? Compare highest LOCAL_PREF, shortest AS path, lowest MED (only between routes with the same first AS), eBGP over iBGP, then lowest IGP cost. If routes still tie, take the first in the alphabet. All have the same origin type.`, a.id, 'a letter', [`Highest LOCAL_PREF leaves ${live.map((x) => x.id).join(', ')}.`, `The shortest AS path leaves ${short.map((x) => x.id).join(', ')}.`, `MED is compared only inside one neighbour AS${(() => { const g = short.filter((x) => !short.some((y) => y.path[0] === x.path[0] && y.med < x.med)); return `, which leaves ${g.map((x) => x.id).join(', ')}.`; })()}`, `${a.id} wins. The step that settles it is ${why === 'router ID' ? 'the final tie-break' : why}.`], { show: tab(['', 'Pref', 'AS path', 'MED', 'Learned', 'IGP'], rt.map((x) => [x.id, x.lp, x.path.join(' '), x.med, x.via, x.igp])), data: { rt } });
}

ch(37, 'MPLS and traffic engineering',
  sk('label-switching', 'Labels hop by hop',
    [1500, 90, (r) => {
      const R = ['A', 'B', 'C', 'D', 'E'], used = sample(r, range(16, 99), 14), rows = [], nx = {}; let q = 0; for (const x of R) for (let i = 0; i < 2; i++) { const to = pick(r, R.filter((y) => y !== x)); rows.push([x, used[q++], null, to]); } for (const row of rows) { const t = rows.filter((y) => y[0] === row[3]); if (r() < 0.22) row[2] = 'pop'; else row[2] = pick(r, t)[1]; } const st = pick(r, rows.filter((x) => x[0] === 'A')), path = []; let c = st; while (c && path.length < 9) { path.push(c); if (c[2] === 'pop') break; c = rows.find((y) => y[0] === c[3] && y[1] === c[2]); } if (path.length < 3 || path.length > 6 || path.at(-1)[2] !== 'pop') return null;
      return F(`Each row is a rule: when the router gets a packet with that label, it swaps or pops the label and sends the packet on. A packet reaches router A with label ${st[1]}. With which label does it arrive at the router that pops it? How many links does it cross in all, counting the one after the pop?`, [['Label when popped', path.at(-1)[1]], ['Links crossed', path.length]], ['Labels mean something only to the router that receives them, so match router and label together.', path.map((x) => `${x[0]} gets ${x[1]}, ${x[2] === 'pop' ? 'pops' : `swaps to ${x[2]}`}, sends to ${x[3]}`).join('; ') + '.', `Popped at ${path.at(-1)[0]} with label ${path.at(-1)[1]}, after which it crosses one more link: ${path.length} in all.`], { show: tab(['Router', 'Label in', 'Label out', 'Next'], rows), data: { start: st[1] } });
    }],
    [1700, 100, (r) => {
      const k = int(r, 2, 3), st = range(1, k).map((i) => [int(r, 16, 0xfffff), int(r, 0, 7), i === k ? 1 : 0, int(r, 2, 255)]), h = st.map(([l, t, s, x]) => hex(l * 4096 + t * 512 + s * 256 + x, 8)), i = int(r, 0, k - 1), junk = bytes(hex(0x45000000 + int(r, 40, 1500), 8));
      return F(`An MPLS label entry is 4 bytes: a 20-bit label, 3 bits of traffic class, 1 bit that is set on the last entry, and an 8-bit TTL. After the Ethernet header a frame has these bytes, in hex: ${bytes(h.join(''))} ${junk}. How many labels are there? What are the label and TTL of entry ${i + 1}, in decimal?`, [['Labels', k], ['Label', st[i][0]], ['TTL', st[i][3]]], [`Read 4 bytes at a time. The last-entry bit is the lowest bit of the third byte.`, `It is first set in entry ${k}, so there are ${k}. The 45 after that starts an IPv4 header.`, `Entry ${i + 1} is ${h[i]}. The label is the first 5 hex digits: 0x${h[i].slice(0, 5)} = ${n(st[i][0])}.`, `The TTL is the last byte: 0x${h[i].slice(6)} = ${st[i][3]}.`]);
    }]),
  sk('te-paths', 'Paths with bandwidth to spare',
    [1850, 130, (r) => {
      const g = mesh(r, 5, 7, (q) => [int(q, 1, 12), 10 * int(q, 2, 10)]), need = 10 * int(r, 3, 8), all = paths(g.ids, g.edges.map(([a, b, w]) => [a, b, w[0]]), 'A'), ok = g.edges.filter((e) => e[2][1] >= need), q = paths(g.ids, ok.map(([a, b, w]) => [a, b, w[0]]), 'A'); if (!Number.isFinite(q.d.E) || q.ways.E > 1 || all.d.E === q.d.E) return null; const w = route(q, 'E'), bad = g.edges.filter((e) => e[2][1] < need);
      return T(`Each link shows its cost, then its free bandwidth in Mbps. A tunnel from A to E must reserve ${need} Mbps on every link it uses. Which is the cheapest path that can carry it, and at what cost?`, `${w.join('')} ${q.d.E}`, 'like ABDE 14', [`Remove links with less than ${need} free: ${bad.map((e) => e[0] + e[1]).join(', ')}.`, `The shortest path without that check, ${route(all, 'E').join('')}, uses one of them.`, `Run Dijkstra on what is left: ${q.order.map((x) => `${x} (${q.d[x]})`).join(', ')}.`, `Path ${w.join('')}, cost ${q.d.E}.`], { show: drawn(g.ids, g.edges.map(([a, b, w2]) => [a, b, w2.join(':')])) });
    }],
    [2050, 190, (r) => {
      const g = mesh(r, 5, 7, (q) => [int(q, 1, 12), 10 * int(q, 3, 10)]), ds = range(1, 3).map(() => 10 * int(r, 2, 6)), free = g.edges.map((e) => [...e]), got = []; for (const d of ds) { const p = paths(g.ids, free.filter((e) => e[2][1] >= d).map(([a, b, w]) => [a, b, w[0]]), 'A'); if (!Number.isFinite(p.d.E)) { got.push('none'); continue; } if (p.ways.E > 1) return null; const w = route(p, 'E'); got.push(w.join('')); w.slice(1).forEach((y, i) => { const e = free.find((z) => [z[0], z[1]].sort().join() === [w[i], y].sort().join()); e[2] = [e[2][0], e[2][1] - d]; }); } if (uniq(got).length < 2 || got.filter((x) => x === 'none').length > 1) return null; if (got[0] === 'none') return null;
      return T(`Each link shows its cost, then its free bandwidth in Mbps. Three tunnels from A to E are placed one after another, needing ${list(ds)} Mbps. Each takes the cheapest path with enough free bandwidth on every link, and reserves it. Which path does each get? Write none if it can't be placed.`, got.join(' '), 'like ABDE ACE none', got.map((p, i) => (p === 'none' ? `Tunnel ${i + 1} needs ${ds[i]}: no path has that much free on every link.` : `Tunnel ${i + 1} needs ${ds[i]}: the cheapest path with room is ${p}. Each of its links loses ${ds[i]}.`)).concat([`Answer: ${got.join(' ')}.`]), { show: drawn(g.ids, g.edges.map(([a, b, w2]) => [a, b, w2.join(':')])) });
    }]));

ch(38, 'Software-defined networking',
  sk('flow-table', 'Matching flow rules',
    [1550, 90, (r) => {
      const { rows, hit, hosts } = flows(r), pk = [pick(r, hosts), pick(r, hosts), pick(r, [22, 53, 80, 443])], m = rows.filter((x) => hit(x, pk)).sort(by((x) => -x[0])); if (m.length < 2 || uniq(rows.map((x) => x[0])).length < rows.length || r() < 0.5 && rows.indexOf(m[0]) < rows.indexOf(m[1])) return null;
      return T(`A switch uses the matching rule with the highest priority, and * matches anything. A TCP packet goes from ${pk[0]} to ${pk[1]}, port ${pk[2]}. What does the switch do with it?`, m[0][4], 'port 3, drop or controller', [`Rules that match have priorities ${m.map((x) => x[0]).join(', ')}.`, 'The order of the rows and how specific a rule is make no difference. Only priority counts.', `Priority ${m[0][0]}: ${m[0][4]}.`], { show: tab(['Priority', 'Source', 'Destination', 'Port', 'Action'], rows), data: { pk } });
    }],
    [1750, 120, (r) => {
      const T0 = pick(r, [5, 10, 15, 20, 30]), h = ['A', 'B', 'C']; let t = 0; const p = range(1, 9).map((i) => { if (i > 1) t += int(r, 1, Math.ceil(T0 * 0.55)); const s = pick(r, h); return [t, s, pick(r, h.filter((x) => x !== s))]; }), last = {}; const up = p.map(([a, s, d]) => { const k = s + d, x = !(k in last) || a - last[k] >= T0; last[k] = a; return x; }), q = up.filter(Boolean).length, flowsN = uniq(p.map((x) => x[1] + x[2])).length; if (q === flowsN || q > 8) return null;
      const end = p.at(-1)[0], live = Object.values(last).filter((x) => end - x < T0).length;
      return F(`A switch sends a packet to its controller when no rule matches. The controller at once installs a rule for that source and destination, one way only. A rule goes once it has been unused for ${T0} s. Times are in seconds, and there are no rules at first. How many packets go to the controller? How many rules exist just after the last packet?`, [['To the controller', q], ['Rules left', live]], ['A to B and B to A need separate rules. Each match restarts the idle timer.', `Sent up: ${p.filter((_, i) => up[i]).map((x) => `${x[1]}${x[2]} at ${x[0]}`).join(', ')}.`, `That is ${q}, though there are only ${flowsN} different pairs.`, `At ${end} s, rules used within the last ${T0} s: ${live}.`], { show: tab(['Time', 'From', 'To'], p) });
    }]),
  sk('controller-load', 'Sizing the control plane',
    [1500, 80, (r) => {
      const s = int(r, 5, 80), f = 50 * int(r, 2, 40), d = int(r, 1, 20), idle = pick(r, [5, 10, 15, 30, 60]), hops = int(r, 2, 4), rate = s * f;
      return F(`At each of ${s} edge switches ${n(f)} new flows start every second. For each flow the controller installs a rule in each of the ${hops} switches on its path. Flows last ${d} s on average, and rules stay ${idle} s after the flow ends. How many rules a second does the controller install? How many exist at once, over all switches?`, [['Installs a second', rate * hops], ['Rules at once', rate * hops * (d + idle)]], [`New flows: $${s} \\times ${f} = ${rate}$ a second.`, `Installs: $${rate} \\times ${hops} = ${rate * hops}$ a second.`, `Each rule lives $${d} + ${idle} = ${d + idle}$ s.`, `Rules at once = rate × lifetime $= ${rate * hops} \\times ${d + idle} = ${rate * hops * (d + idle)}$.`]);
    }]));
function flows(r) {
  const hosts = ['10.0.1.5', '10.0.1.9', '10.0.2.7', '10.0.2.8'], nets = ['10.0.1.0/24', '10.0.2.0/24', '*'], rows = sample(r, range(1, 40), 6).map((p) => [p * 10, pick(r, [...hosts, ...nets, '*']), pick(r, [...hosts, ...nets, '*']), pick(r, ['*', '*', 22, 53, 80, 443]), pick(r, ['port 1', 'port 2', 'port 3', 'port 4', 'drop', 'drop', 'controller'])]);
  const one = (m, x) => m === '*' || m === x || (String(m).endsWith('/24') && x.startsWith(m.slice(0, 7))); return { rows, hosts, hit: (row, k) => one(row[1], k[0]) && one(row[2], k[1]) && (row[3] === '*' || row[3] === k[2]) };
}

const mmac = (x) => { const l = x % 2 ** 23; return `01:00:5e:${hex(Math.floor(l / 65536), 2)}:${hex(Math.floor(l / 256) % 256, 2)}:${hex(l % 256, 2)}`; };
ch(39, 'Multicast and group communication',
  sk('multicast-mac', 'Group addresses in Ethernet',
    [1500, 70, (r) => {
      const g = quad(int(r, 224, 239), int(r, 0, 255), int(r, 0, 255), int(r, 1, 254)), b = Math.floor(g / 65536) % 256;
      return T(`Which Ethernet address does a frame for the multicast group ${ip(g)} use? IPv4 multicast copies the low 23 bits of the group after the prefix 01:00:5e.`, mmac(g), 'like 01:00:5e:01:02:03', [`23 bits are the last 7 bits of the second byte, and all of the last two.`, `${b} is ${bin(b, 8)}. ${b > 127 ? `Clear its top bit to get ${b - 128}, which is ${hex(b % 128, 2)} in hex` : `Its top bit is already 0, so it stays as ${hex(b, 2)} in hex`}.`, `The last two bytes are ${hex(Math.floor(g / 256) % 256, 2)} and ${hex(g % 256, 2)}.`, mmac(g)]);
    }],
    [1700, 100, (r) => {
      const b = [int(r, 224, 239), int(r, 0, 255), int(r, 0, 255), int(r, 1, 254)], var2 = () => { const k = int(r, 0, 5), c = [...b]; if (k < 3) c[0] = int(r, 224, 239); if (k === 1 || k === 2) c[1] = (c[1] + 128) % 256; if (k === 3) c[1] ^= 64; if (k === 4) c[2] ^= 128; if (k === 5) { c[0] = int(r, 224, 239); c[3] = (c[3] % 254) + 1; } return c; }, g = range(1, 6).map(var2), ok = g.filter((x) => mmac(quad(...x)) === mmac(quad(...b))); if (uniq([b, ...g].map(String)).length < 7 || ok.length < 1 || ok.length > 5) return null;
      return N(`A network card is set to accept the Ethernet address for group ${b.join('.')}. IPv4 multicast copies only the low 23 bits of the group into the frame's address. Frames for these six other groups are on the wire. How many of the groups does the card let through?`, ok.length, [`${b.join('.')} becomes ${mmac(quad(...b))}.`, 'The first byte and the top bit of the second are lost, so they make no difference. Everything else must match.', `Same address: ${ok.map((x) => x.join('.')).join(', ')}.`, `So ${ok.length}. The IP layer has to throw those away.`], { show: code(g.map((x) => x.join('.'))) });
    }]),
  sk('multicast-tree', 'Copies on a tree',
    [1650, 100, (r) => {
      const par = { B: 'A', C: 'A' }; ['D', 'E', 'F', 'G', 'H'].forEach((x, i) => { par[x] = pick(r, i < 2 ? ['B', 'C'] : ['B', 'C', 'D', 'E'].slice(0, i < 3 ? 3 : 4)); }); const ids = ['A', ...Object.keys(par)], rec = Object.fromEntries(sample(r, ids.slice(1), int(r, 3, 5)).map((x) => [x, int(r, 1, 9)])), dep = (x) => (x === 'A' ? 0 : 1 + dep(par[x])), up = (x) => (x === 'A' ? [] : [x, ...up(par[x])]), uni = sum(Object.entries(rec).map(([x, k]) => k * dep(x))), mul = uniq(Object.keys(rec).flatMap(up)).length, bw = int(r, 2, 9);
      return F(`A source at router A sends a ${bw} Mbps stream. The table shows how each router connects towards A, and how many receivers it has. Counting only links between routers, how many Mbps do all the links carry in total if every receiver gets its own unicast copy? And with multicast?`, [['Unicast', uni * bw, 0, 'Mbps'], ['Multicast', mul * bw, 0, 'Mbps']], [`Hops from A: ${Object.keys(rec).sort().map((x) => `${x} ${dep(x)}`).join(', ')}.`, `Unicast: receivers × hops adds to ${uni} copies, so $${uni} \\times ${bw} = ${uni * bw}$.`, `Multicast sends one copy on each link that leads to any receiver. Those are the links up from ${uniq(Object.keys(rec).flatMap(up)).sort().join(', ')}.`, `$${mul} \\times ${bw} = ${mul * bw}$`], { show: tab(['Router', 'Towards A', 'Receivers'], ids.slice(1).map((x) => [x, par[x], rec[x] ?? 0])) });
    }],
    [1900, 160, (r) => {
      const g = mesh(r, 6, int(r, 8, 9), (q) => int(q, 1, 9)), src = pick(r, ['A', 'B', 'C']), p = paths(g.ids, g.edges, src); if (g.ids.some((x) => p.ways[x] > 1)) return null; const rec = sample(r, g.ids.filter((x) => x !== src), 3).sort(), links2 = uniq(rec.flatMap((x) => { const w = route(p, x); return w.slice(1).map((y, i) => [w[i], y].sort().join('')); })), tree2 = g.ids.length - 1, copies = 2 * g.edges.length - tree2; const flood = sum(g.ids.map((x) => nextTo(g.edges, x).length - (x === src ? 0 : 1)));
      return F(`A source is attached to router ${src}. Routers accept a multicast packet only from the neighbour on their own cheapest path to ${src}, and drop any other copy. First every router floods each accepted packet to all its other neighbours. How many copies cross links? After pruning, how many links carry traffic if only ${list(rec)} have receivers?`, [['Copies when flooding', flood], ['Links after pruning', links2.length]], [`${src} sends one copy on each of its links. Every other router accepts one copy and sends one on each remaining link.`, `Links at each router: ${g.ids.map((x) => `${x} ${nextTo(g.edges, x).length}`).join(', ')}. Copies: ${flood}.`, `Cheapest paths: ${rec.map((x) => route(p, x).join('')).join(', ')}.`, `Together they use ${links2.length} different links: ${links2.sort().join(', ')}.`], { show: drawn(g.ids, g.edges) });
    }]));

const WRAP = [['WireGuard over IPv4', 20 + 8 + 32], ['WireGuard over IPv6', 40 + 8 + 32], ['GRE over IPv4', 20 + 4], ['IP-in-IP over IPv4', 20], ['VXLAN over IPv4', 20 + 8 + 8 + 14]];
const WHY = { 'WireGuard over IPv4': 'outer IPv4 20, UDP 8, WireGuard 32', 'WireGuard over IPv6': 'outer IPv6 40, UDP 8, WireGuard 32', 'GRE over IPv4': 'outer IPv4 20, GRE 4', 'IP-in-IP over IPv4': 'outer IPv4 20', 'VXLAN over IPv4': 'outer IPv4 20, UDP 8, VXLAN 8, inner Ethernet header 14' };
ch(40, 'Tunnels, VPNs and overlays',
  sk('tunnel-mtu', 'Room inside a tunnel',
    [1500, 75, (r) => {
      const [w, o] = pick(r, WRAP), M = r() < 0.2 ? pick(r, [1500, 1492, 9000]) : int(r, 1300, 1500), v = pick(r, [4, 6]), a = M - o;
      return F(`A tunnel uses ${w}. It adds these bytes to every inner packet: ${WHY[w]}. The path outside has an MTU of ${n(M)}. What is the largest inner IP packet that needs no fragmentation? What TCP payload does it hold, if the inner packet is IPv${v} with no options?`, [['Inner packet', a, 0, 'bytes'], ['TCP payload', a - (v === 4 ? 40 : 60), 0, 'bytes']], [`The tunnel adds ${o} bytes inside the outer MTU.`, `$${M} - ${o} = ${a}$ bytes for the inner packet.`, `Take off ${v === 4 ? 'IPv4 20' : 'IPv6 40'} and TCP 20: $${a} - ${v === 4 ? 40 : 60} = ${a - (v === 4 ? 40 : 60)}$.`]);
    }],
    [1700, 110, (r) => {
      const [i, j] = sample(r, [0, 1, 2, 3, 4], 2), M = r() < 0.2 ? pick(r, [1500, 1492, 9000]) : int(r, 1400, 1500), tot = WRAP[i][1] + WRAP[j][1], inn = M - tot, pay = inn - 40;
      return F(`One tunnel runs inside another. The inner is ${WRAP[i][0]}, adding ${WHY[WRAP[i][0]]}. The outer is ${WRAP[j][0]}, adding ${WHY[WRAP[j][0]]}. The path outside has an MTU of ${n(M)}. What is the largest user packet, in bytes, and the TCP payload in it over IPv4 with no options?`, [['User packet', inn, 0, 'bytes'], ['TCP payload', pay, 0, 'bytes']], [`The outer tunnel adds ${WRAP[j][1]} bytes, leaving ${M - WRAP[j][1]} for the inner tunnel's packets.`, `The inner tunnel adds ${WRAP[i][1]}, leaving ${inn}.`, `Take off 40 for IPv4 and TCP: ${pay}.`]);
    }]),
  sk('allowed-ips', 'Cryptokey routing',
    [1700, 110, (r) => {
      const b = 10 * int(r, 1, 20), P0 = ['A', 'B', 'C'], pre = [[quad(10, b, 0, 0), 16], [quad(10, b, 64 * int(r, 0, 3), 0), 18], [quad(10, b, int(r, 0, 255), 0), 24], [quad(10, b, int(r, 0, 255), int(r, 1, 254)), 32], [0, 0]], own = pre.map((x, i) => [...x, i < 3 ? P0[i] : pick(r, P0)]), tb = shuffle(r, own), find = (x) => [...tb].sort(by((y) => -y[1])).find((y) => inside(x, y[0], y[1])); if (uniq(pre.map(String)).length < 5) return null;
      const tests = range(1, 4).map(() => { const src = pick(r, own), x = src[1] ? src[0] + int(r, 0, size(src[1]) - 1) : quad(192, 0, 2, int(r, 1, 254)); return [x, pick(r, P0)]; }), ok = tests.filter(([x, p]) => find(x)[2] === p), out = pick(r, own.slice(0, 4)), dst = out[0] + int(r, 0, size(out[1]) - 1), to = find(dst)[2]; if (ok.length < 1 || ok.length > 3) return null;
      return F(`WireGuard sends to the peer with the longest matching allowed prefix. It keeps an arriving packet only if its source would be sent back to the same peer. These arrive: ${tests.map(([x, p]) => `${ip(x)} from ${'ABC'.indexOf(p) + 1}`).join(', ')}. How many are kept? Which peer gets a packet to ${ip(dst)}?`, [['Kept', ok.length], ['Peer', P0.indexOf(to) + 1]], [`Sources map to peers: ${tests.map(([x]) => `${ip(x)} to ${'ABC'.indexOf(find(x)[2]) + 1}`).join(', ')}.`, `The sender matches in ${ok.length} case${ok.length > 1 ? 's' : ''}.`, `${ip(dst)} best matches ${ip(find(dst)[0])}/${find(dst)[1]}, which belongs to peer ${'ABC'.indexOf(to) + 1}.`], { show: tab(['Allowed IPs', 'Peer'], tb.map((x) => [`${ip(x[0])}/${x[1]}`, 'ABC'.indexOf(x[2]) + 1])), data: { tests, dst } });
    }]));

ch(41, 'Data center networking',
  sk('leaf-spine', 'Leaves, spines and fat trees',
    [1500, 80, (r) => {
      const d = 4 * int(r, 4, 24), dr = pick(r, [10, 25, 50, 100]), u = int(r, 2, 12), ur = pick(r, [40, 100, 200, 400]), L = int(r, 4, 40), dn = d * dr, up = u * ur, ratio = dn / up; if (ratio <= 1 || ratio > 10) return null; const flat = Math.ceil(dn / ur);
      return F(`Each leaf switch has ${d} server ports at ${dr} Gbps and one ${ur} Gbps uplink to each of ${u} spines. What is the oversubscription ratio, server bandwidth over uplink bandwidth, to 2 decimal places? How many spines would bring it to 1 or less?`, [['Ratio', ratio, 0.006], ['Spines', flat]], [`Down: $${d} \\times ${dr} = ${dn}$ Gbps.`, `Up: $${u} \\times ${ur} = ${up}$ Gbps.`, `$${dn} / ${up} = ${round(ratio, 2)}$`, `For 1 or less: $${dn} / ${ur} = ${round(dn / ur, 2)}$, so ${flat} spines.`]);
    }],
    [1700, 110, (r) => {
      if (r() < 0.3) { const k = 2 * int(r, 2, 64), g = pick(r, [10, 25, 40, 50, 100, 200, 400]), srv = k ** 3 / 4; return F(`A three-tier fat tree is built from identical switches with ${k} ports of ${g} Gbps. Each of its ${k} pods has ${k / 2} edge and ${k / 2} aggregation switches, and half of each edge switch's ports go to servers. How many servers can it hold, and how many switches does it use, including the core?`, [['Servers', srv], ['Switches', (5 * k * k) / 4]], [`Servers: $${k} \\times ${k / 2} \\times ${k / 2} = ${srv}$.`, `In the pods: $${k} \\times ${k} = ${k * k}$ switches.`, `Core: each pod has $(${k / 2})^2$ uplinks, and each core switch takes one from every pod, so ${(k * k) / 4}.`, `$${k * k} + ${(k * k) / 4} = ${(5 * k * k) / 4}$`]); }
      const p = 4 * int(r, 6, 48), o = int(r, 1, 4), up = Math.ceil(p / (1 + o)), dn = p - up, sp = 4 * int(r, 6, 64);
      return F(`A leaf-spine fabric uses leaf switches with ${p} ports and spine switches with ${sp} ports, all the same speed. Every leaf has one link to every spine. Oversubscription may be at most ${o}:1. Using as many server ports as that allows, how many servers can one leaf take, and how many can the largest such fabric hold?`, [['Per leaf', dn], ['In all', dn * sp]], [`With $u$ uplinks, $(${p} - u) \\le ${o > 1 ? o : ''}u$, so $u \\ge ${p}/${o + 1} = ${round(p / (o + 1), 2)}$: take ${up}.`, `That leaves ${dn} ports for servers.`, `Each spine port feeds one leaf, so there are at most ${sp} leaves.`, `$${dn} \\times ${sp} = ${dn * sp}$`]);
    }]),
  sk('fabric-traffic', 'Flows across the fabric',
    [1700, 100, (r) => {
      const s = int(r, 3, 64), f = int(r, 2, 8), m = int(r, 0, 2), free = range(0, f - 1).reduce((a, i) => (a * (s - i)) / s, 1), miss = ((s - 1) / s) ** f, a = [100 * (1 - free), 100 * (1 - miss), s * (1 - miss)][m]; if (f > s || (m < 2 && a < 2)) return null; const rule = 'ECMP puts each on a spine chosen at random, evenly and independently.';
      if (m === 2) return N(`${f} large flows leave one leaf of a fabric with ${s} spines. ${rule} How many different spines carry at least one of the flows, on average? Give 2 decimal places.`, a, [`One flow misses a given spine with probability $${s - 1}/${s}$.`, `All ${f} miss it with probability $(${s - 1}/${s})^{${f}} = ${round(miss, 4)}$.`, `So each spine is in use with probability ${round(1 - miss, 4)}, and there are ${s}: $${s} \\times ${round(1 - miss, 4)} = ${round(a, 2)}$.`], { near: 0.015 });
      return N(m === 0 ? `${f} large flows cross a leaf-spine fabric with ${s} spines. ${rule} What is the probability that at least two of them share a spine? Give a percentage to 1 decimal place.` : `You start a large flow from a leaf switch in a fabric with ${s} spines, where ${f} other large flows from the same leaf are running. ${rule} What is the probability that yours shares a spine with at least one of them? Give a percentage to 1 decimal place.`, a, m === 0 ? [`All different: $${range(0, f - 1).map((i) => `\\tfrac{${s - i}}{${s}}`).join(' \\times ')} = ${round(free, 4)}$.`, `At least two share: $1 - ${round(free, 4)}$, or ${round(a, 1)}%.`] : [`One other flow misses your spine with probability $${s - 1}/${s}$.`, `All ${f} miss it: $(${s - 1}/${s})^{${f}} = ${round(miss, 4)}$.`, `So yours shares with probability ${round(a, 1)}%.`], { unit: '%', near: 0.1 });
    }],
    [1850, 130, (r) => {
      const g = pick(r, [[1, 16], [1, 8], [1, 4]]), al = pick(r, [0, 0.1, 0.2, 0.25, 0.4, 0.5]), W = 10 * int(r, 4, 40), F1 = pick(r, [0.1, 0.2, 0.25, 0.5, 0.75, 1]), F2 = pick(r, [0, 0.25, 0.5, 1]), G = g[0] / g[1], a1 = (1 - G) * al + G * F1, w1 = W * (1 - a1 / 2), w2 = w1 + 1, a2 = (1 - G) * a1 + G * F2, end = F2 ? w2 * (1 - a2 / 2) : w2 + 1;
      return F(`DCTCP updates $\\alpha \\leftarrow (1 - g)\\alpha + gF$ each round, where F is the share of packets marked. If any were marked it then sets the window to $W(1 - \\alpha/2)$. Now g = 1/${g[1]}, $\\alpha = ${al}$ and W = ${W}. The next round has F = ${F1}. What is $\\alpha$, as a percentage, and what is the window? Give 1 decimal place.`, [['Alpha', 100 * a1, 0.06, '%'], ['Window', w1, 0.06]], [`$\\alpha = ${round(1 - G, 4)} \\times ${al} + ${round(G, 4)} \\times ${F1} = ${round(a1, 4)}$`, `That is ${round(100 * a1, 1)}%.`, `$W = ${W} \\times (1 - ${round(a1, 4)}/2) = ${round(w1, 1)}$ segments`, `Plain TCP would have halved it to ${W / 2}.`]);
    }]));

ch(42, 'Network security: attacks and defenses',
  sk('flood-size', 'Sizing defences',
    [1450, 75, (r) => {
      const syn = 1000 * int(r, 2, 400), t = pick(r, [15, 30, 45, 60, 63, 75]), b = pick(r, [16, 64, 128, 256, 300]), need = syn * t, back = 1024 * 2 ** int(r, 0, 8);
      return F(`A server under a SYN flood gets ${n(syn)} connection requests a second that are never completed. Without SYN cookies it keeps ${b} bytes for each, for ${t} s. How many half-open connections does it hold at once, and how much memory is that in MB (1 MB = $10^6$ bytes)?`, [['Half-open', need], ['Memory', (need * b) / 1e6, Math.max(0.05, (need * b) / 2e8), 'MB']], [`Held at once = rate × time: $${syn} \\times ${t} = ${need}$.`, `$${need} \\times ${b} / 10^6 = ${round((need * b) / 1e6, 2)}$ MB`, 'SYN cookies avoid this by keeping no state until the handshake completes.']);
    }],
    [1700, 110, (r) => {
      const q = pick(r, [40, 50, 60, 64, 80]), k = pick(r, [10, 20, 30, 50, 100]), a = 100 * int(r, 1, 30), pop = int(r, 5, 80), cap = pick(r, [20, 50, 100, 200, 400, 800]), big = pick(r, [20, 30, 40, 60]), busy = (a * big) / 100; if (busy > 4 * cap || busy < cap / 2) return null;
      return F(`A service plans for a reflection attack of ${n(a)} Gbps, where reflectors send ${k} times the bytes they receive. How many Gbps of forged requests lie behind it, to 2 decimal places? It has ${pop} anycast sites with ${cap} Gbps free at each, and one attracts ${big}% of the attack. How many Gbps too much does that site get? Answer 0 if it copes.`, [['Forged requests', a / k, 0.006, 'Gbps'], ['Overload', Math.max(0, busy - cap), 0.006, 'Gbps']], [`$${a} / ${k} = ${round(a / k, 2)}$ Gbps of requests, which is why networks should block forged source addresses.`, `The busiest site receives $${a} \\times ${big / 100} = ${round(busy, 1)}$ Gbps.`, busy > cap ? `$${round(busy, 1)} - ${cap} = ${round(busy - cap, 1)}$ Gbps too much. The total capacity of all sites does not help it.` : `That is within its ${cap} Gbps, so the overload is 0.`]);
    }]),
  sk('filtering', 'Filters and segments',
    [1650, 110, (r) => {
      const ifs = [1, 2, 3], b = int(r, 1, 200), tb = shuffle(r, [[quad(10, b, 0, 0), 16, pick(r, ifs)], [quad(10, b, 128 * int(r, 0, 1), 0), 17, pick(r, ifs)], [quad(172, 16 + int(r, 0, 9), 0, 0), 16, pick(r, ifs)], [quad(198, 51, 100, 0), 24, pick(r, ifs)], [quad(203, 0, 113, 0), 24, pick(r, ifs)]]), best3 = (x) => [...tb].sort(by((y) => -y[1])).find((y) => inside(x, y[0], y[1])); if (uniq(tb.map((x) => x[2])).length < 3) return null;
      const pk = range(1, 5).map(() => { const t = pick(r, tb); return [r() < 0.8 ? t[0] + int(r, 1, size(t[1]) - 2) : quad(192, 0, 2, int(r, 1, 254)), pick(r, ifs)]; }), strict = pk.filter(([x, i]) => best3(x)?.[2] !== i).length, loose = pk.filter(([x]) => !best3(x)).length; if (!loose || strict > 4 || strict === loose) return null;
      return F(`These are a router's only routes. Strict source checking drops a packet unless the best route back to its source uses the interface it came in on. Loose checking accepts any route back. Packets arrive from ${pk.map(([x, i]) => `${ip(x)} on ${i}`).join(', ')}. How many does each mode drop?`, [['Strict', strict], ['Loose', loose]], [`Best route back: ${pk.map(([x]) => best3(x)?.[2] ?? 'none').join(', ')}.`, `They came in on ${pk.map((x) => x[1]).join(', ')}. Strict mode drops the ${strict} that differ.`, `Loose mode drops only the ${loose} with no route at all.`], { show: tab(['Route', 'Interface'], tb.map((x) => [`${ip(x[0])}/${x[1]}`, x[2]])), data: { pk } });
    }],
    [1750, 120, (r) => {
      const z = ['Internet', 'Web', 'Mail', 'App', 'Admin', 'Backup', 'Data'], ok = new Set(); const add = (a, b) => ok.add(`${a}>${b}`); add('Internet', 'Web'); if (r() < 0.6) add('Internet', 'Mail'); while (ok.size < 9) { const [a, b] = sample(r, z, 2); if (b === 'Internet' || a === 'Data' || (a === 'Internet' && b === 'Data')) continue; add(a, b); } const nx = (x) => [...ok].filter((e) => e.startsWith(`${x}>`)).map((e) => e.split('>')[1]), d = { Internet: 0 }, q = ['Internet'], par = {}; while (q.length) { const x = q.shift(); for (const y of nx(x)) if (!(y in d)) { d[y] = d[x] + 1; par[y] = x; q.push(y); } } if (!d.Data || d.Data < 3) return null; const reach = Object.keys(d).length - 1, w = ['Data']; while (w[0] !== 'Internet') w.unshift(par[w[0]]);
      return F('You are checking a firewall design. New connections are allowed only as listed, left to right. Assume an attacker who holds one zone can take any zone it may connect to. Starting from the Internet, how many other zones can fall in the end? What is the fewest that must fall for them to hold Data, counting Data itself?', [['Zones reachable', reach], ['Fewest break-ins', d.Data]], [`Work outwards from the Internet: ${range(1, Math.max(...Object.values(d))).map((k) => `step ${k} ${Object.keys(d).filter((x) => d[x] === k).join(', ')}`).join('; ')}.`, `That is ${reach} zones.`, `The shortest way to Data is ${w.join(' to ')}: ${d.Data} break-ins.`], { show: code([...ok].sort().map((e) => { const [a, b] = e.split('>'); return `${a.padEnd(9)}-> ${b}`; })) });
    }]));

export default { id: 'networking', name: 'Networking', chapters };
