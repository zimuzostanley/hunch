// Moving pictures for the networking book, one idea per chapter. The stage is
// measured in pixels, 400 across and 300 down, except where a panel says so.
import { clamp, during, ease, mix } from './stage.js';
import { seeded } from '../books/kit.js';

const L = {};
/** One lesson. A beat is its words, or [words, seconds of movement]. */
const lesson = (n, title, beats, controls, draw, more = {}) => { L[n] = { title, view: [0, 400, 300, 0], stretch: true, beats: beats.map((b) => (Array.isArray(b) ? { say: b[0], move: b[1] } : { say: b })), controls, draw, ...more }; };
const slide = (id, label, min, max, value, step = 1, format) => ({ id, label, min, max, value, step, ...(format ? { format } : {}) });
const upto = (n) => Array.from({ length: n }, (_, i) => i);
const total = (l) => l.reduce((a, b) => a + b, 0);
const comma = (x) => Math.round(x).toLocaleString('en-GB');
const dp = (x, d = 1) => String(Math.round(x * 10 ** d) / 10 ** d);
/** The place a fraction t of the way along a line of points. */
const along = (pts, t) => { const d = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let s = clamp(t) * total(d), i = 0; while (i < d.length - 1 && s > d[i]) s -= d[i++]; return mix(pts[i], pts[i + 1], d[i] ? s / d[i] : 0); };
/** A labelled box round a centre point. */
const box = (g, p, w, t, s = '', { size = 12, textc = 'ink', ...o } = {}) => { g.rect(p[0] - w / 2, p[1] - t / 2, w, t, { fill: 0.2, w: 1.5, ...o }); if (s !== '') g.text(s, p, { size, c: textc, o: o.o ?? 1 }); };
/** A packet part way along a path. Nothing before it leaves or after it lands. */
const fly = (g, pts, t, s = '', { w = 26, t: tall = 16, ...o } = {}) => { if (t > 0 && t < 1) box(g, along(pts, t), w, tall, s, { c: 'yellow', fill: 0.85, textc: 'back', w: 0, ...o }); };
/** How far a trip in beat i has got. It pauses just short of landing, so a still shows it, and is over once the next beat begins. */
const trip = (at, i, next, stop = 0.88) => (next && at(next) > 0 ? 1 : at(i) * stop);
const words = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, align: 'left', ...o });
const cross = (g, p, r, o) => { g.line([[p[0] - r, p[1] - r], [p[0] + r, p[1] + r]], o); g.line([[p[0] - r, p[1] + r], [p[0] + r, p[1] - r]], o); };

lesson(1, 'Why messages are cut into packets', [
  'A file must cross three links. Each router waits until a whole message has arrived, then sends it on.',
  'Sent in one piece, the file uses one link at a time. The other two links always sit idle.',
  'Now cut the file into 4 packets. So far nothing is quicker. They’re only pieces.',
  ['But the first packet doesn’t have to wait for the rest. Let each one leave as soon as it has arrived.', 3.6],
  'All three links are now busy at once. The whole journey takes about half as long.',
  'Is smaller always better? Every packet needs its own 40-byte header. Look for the number of packets that is quickest.',
], [slide('k', 'packets', 1, 60, 4)], (g, at, v) => {
  const end = at(5), k = end ? v.k : 4, size = 9000 / k + 40, ms = (b) => b * 0.008, px = 330 / 220, X = 52, whole = 3 * ms(9040), T = (j) => ms((j + 2) * (9000 / j + 40)), names = ['link 1', 'link 2', 'link 3'], go = at(3);
  names.forEach((s, i) => { const y = 24 + i * 38; words(g, s, 8, y + 13, { c: 'soft', size: 12 }); g.line([[X, y + 27], [386, y + 27]], { c: 'faint', w: 1 }); });
  for (let i = 0; i < 3; i++) for (let j = 0; j < k; j++) {
    const w = ms(size) * px, slow = X + px * (i * ms(9040) + (j * ms(9040)) / k), x = mix(slow, X + (i + j) * w, go), wide = mix((ms(9040) * px) / k, w, go), y = 24 + i * 38, grow = i === 0 ? at(0) : during(at(1), (i - 1) / 2, i / 2);
    const from = X + px * i * ms(9040), seen = go > 0 ? wide : clamp(from + grow * px * ms(9040) - x, 0, wide); if (seen > 0) g.rect(x, y, seen, 26, { c: 'blue', w: 0, fill: 0.8 });
    if (seen > 0 && k > 1) g.line([[x, y], [x, y + 26]], { c: 'back', w: k > 24 ? 0.6 : 2, o: at(2) });
    g.rect(x, y, Math.max(1, 40 * 0.008 * px), 26, { c: 'red', w: 0, fill: 1, o: during(end, 0, 0.5) });
  }
  const now = go < 1 ? mix(whole, T(k), go) : T(k), x = X + px * now;
  g.line([[X + px * whole, 18], [X + px * whole, 134]], { c: 'soft', w: 1.5, dash: true, o: at(1) }); g.line([[x, 18], [x, 140]], { c: 'yellow', w: 2, o: during(at(1), 0.7, 1) });
  g.text(`${Math.round(now)} ms`, [clamp(x, 80, 368), 152], { c: 'yellow', size: 15, bold: true, o: during(at(1), 0.7, 1), dx: -6 });
  g.text('one piece: 217 ms', [386, 9], { c: 'soft', size: 12, align: 'right', o: at(4) });
  g.panel([52, 172, 334, 104], [0, 61, 0, 230], () => { g.line([[0.6, 0], [61, 0]], { c: 'soft', w: 1.5, o: end }); g.line([[0.6, 0], [0.6, 230]], { c: 'soft', w: 1.5, o: end }); g.plot(T, 1, 60, { c: 'yellow', upto: end, w: 2.5 }); g.dot([k, T(k)], { c: 'ink', o: end }); });
  g.text('time', [30, 222], { c: 'soft', size: 12, o: end }); g.text('number of packets', [386, 288], { c: 'soft', size: 12, o: end, align: 'right' });
  const run = at(4) * (1 - end), old = at(0) * (1 - during(end, 0, 0.4)), one = (1 - at(2)) * at(0), cut = at(2) * (1 - go); for (let i = 0; i < 4; i++) { g.dot([80 + i * 80, 230], { c: 'soft', r: 7, o: old }); if (i < 3) g.line([[90 + i * 80, 230], [150 + i * 80, 230]], { c: 'soft', o: old, w: 1.5 }); }
  box(g, [mix(80, 320, (at(0) + 2 * at(1)) * 0.27 + 0.03), 230], 44, 14, 'file', { c: 'blue', o: one, fill: 0.8, textc: 'back', w: 0 }); upto(4).forEach((i) => box(g, [mix(80, 320, 0.84) - 17 + i * 12, 230], 10, 14, '', { c: 'blue', o: cut, fill: 0.8, w: 0 })); if (run > 0) for (let i = 0; i < 4; i++) { if (i < 3) { box(g, [120 + i * 80, 230], 22, 14, String(3 - i), { c: 'blue', o: run, fill: 0.8, textc: 'back', w: 0 }); } }
  g.text('three packets moving at the same moment', [200, 262], { c: 'soft', size: 12, o: run });
});

lesson(2, 'Why sharing a line beats dividing it', [
  'Twelve people use a network. Each row is one person, and time runs to the right. Most of the time, a row is silent.',
  'The telephone way gives each person a private line. Every row is paid for, all the time, used or not.',
  ['Instead, put everyone on one line. Let the bursts fall into a single pile, moment by moment.', 4],
  'The pile never gets close to twelve high. People are rarely busy at the same moment.',
  'So a far thinner line serves them all. This is why the internet sends packets instead of reserving circuits.',
  'It relies on bursts. Make everyone busier and see the saving vanish. Add people and see the pile smooth out.',
], [slide('n', 'people', 4, 40, 12), slide('p', 'busy', 0.04, 0.96, 0.12, 0.02, (x) => `${Math.round(x * 100)}%`)], (g, at, v) => {
  const end = at(5), n = end ? v.n : 12, p = end ? v.p : 0.12, N = 56, w = 6, X = 40, t = 118 / n, r = seeded(77), rnd = upto(40).map(() => upto(N / 2).map(() => r())), pile = upto(N).map(() => 0), fall = at(2);
  for (let i = 0; i < n; i++) { const y = 20 + i * t; g.rect(X, y, N * w * at(0), t - 1, { c: 'soft', w: 0, fill: 0.13 + 0.25 * at(1) * (1 - fall) }); for (let s = 0; s < N; s++) if (rnd[i][s >> 1] < p) { const x = X + s * w, to = 280 - t * ++pile[s], drop = during(fall, (0.4 * s) / N, 0.6 + (0.4 * s) / N); if (s / N > at(0)) continue; if (drop > 0) g.rect(x, y, w - 0.5, t - 1, { c: 'blue', w: 0, fill: 0.22 }); g.rect(x, mix(y, to, drop), w - 0.5, t - 1, { c: 'blue', w: 0, fill: 0.9 }); } }
  const most = Math.max(...pile), need = 280 - most * t, full = 280 - n * t;
  g.text(`shared: ${Math.round((100 * most) / n)}% as much`, [376, 9], { c: 'yellow', size: 12, align: 'right', o: end });
  words(g, `a line each: room for ${n}`, X, 9, { c: 'soft', size: 12, o: at(1) }); g.line([[X, 281], [X + N * w, 281]], { c: 'soft', w: 1.5, o: fall });
  g.line([[X, full], [X + N * w, full]], { c: 'red', w: 1.5, dash: true, o: at(3) }); words(g, `if all ${n} were busy at once`, X, full - 9, { c: 'red', size: 12, o: at(3) });
  g.line([[X, need], [X + N * w * during(at(4), 0, 0.7), need]], { c: 'yellow', w: 2.5, o: at(4) }); g.text(`busiest moment: ${most}`, [376, need > full + 24 ? need - 10 : 290], { c: 'yellow', size: 13, bold: true, align: 'right', o: at(4) }); g.text('time', [X, 291], { c: 'soft', size: 12, align: 'left', o: fall });
});

lesson(3, 'What changes at each hop, and what doesn’t', [
  'A browser wants to send a request to a server two routers away. Here’s the request, on its own.',
  'TCP adds a header in front, saying which program at each end the data belongs to.',
  'IP adds another: from the browser’s machine, A, to the server, S. These two names are for the whole journey.',
  'Ethernet wraps all of that for one link only. Its header is addressed just to the next machine, R1.',
  ['R1 throws the outer wrapper away, reads the IP header, and wraps the packet again for the next link.', 3.6],
  'It happens again at R2. The outer wrapper is new every time. What’s inside is carried through.',
  'Move the packet along the path. Watch which header changes, and which hardly does.',
], [slide('x', 'place', 0, 1, 0.5, 0.01, (x) => `${Math.round(x * 100)}%`)], (g, at, v) => {
  const end = at(6), X = [40, 146, 254, 360], names = ['A', 'R1', 'R2', 'S'], y0 = 60, place = end ? mix(1, v.x, end) * 3 : during(at(3), 0.4, 1) * 0.5 + at(4) + at(5), link = Math.min(2, Math.floor(place - (place > 0 && Number.isInteger(place) && !end ? 1 : 0))), hop = Math.max(0, link);
  X.forEach((x, i) => { if (i < 3) g.line([[x, y0], [X[i + 1], y0]], { c: 'soft', w: 2, o: at(0) }); }); X.forEach((x, i) => g.node(names[i], [x, y0], { r: 15, c: i % 3 ? 'soft' : 'green', o: at(0) })); g.text('browser', [40, 88], { c: 'soft', size: 12, o: at(0) }); g.text('server', [360, 88], { c: 'soft', size: 12, o: at(0) });
  const px = X[0] + (Math.min(place, 3) * 320) / 3; if (at(3) > 0) { g.rect(px - 13, 18, 26, 16, { c: 'yellow', fill: 0.9, w: 0, o: at(3) }); g.line([[px, 34], [px, 44]], { c: 'yellow', o: at(3) }); }
  const y = 128, t = 50, near = Math.abs(place - Math.round(place)), swap = at(4) > 0 && !end ? 1 : 1, e = at(3) * swap, gap = near < 0.12 && place > 0.5 && place < 2.5 ? near / 0.12 : 1;
  const cell = (x, w, col, head, a, b, o, lift = 0) => { g.rect(x, y - lift, w, t, { c: col, fill: 0.22, o }); g.text(head, [x + w / 2, y + 11 - lift], { c: col, size: 12, o }); if (a) g.text(a, [x + w / 2, y + 28 - lift], { size: 12, o }); if (b) g.text(b, [x + w / 2, y + 42 - lift], { size: 12, o }); };
  cell(300, 86, 'blue', 'request', 'GET /', 'index.html', at(0)); cell(206 - 30 * (1 - at(1)), 90, 'pink', 'TCP', 'from 50112', 'to 443', at(1)); cell(110 - 30 * (1 - at(2)), 92, 'green', 'IP', 'from A to S', `TTL ${64 - hop}`, at(2)); cell(14 - 20 * (1 - at(3)), 92, 'yellow', 'Ethernet', `from ${names[hop]}`, `to ${names[hop + 1]}`, e * gap, (1 - gap) * 26);
  g.text('stays the same from end to end', [252, 196], { c: 'soft', size: 12, o: at(5) }); g.line([[112, 184], [386, 184]], { c: 'soft', w: 1.5, o: at(5) }); g.text('new on every link', [58, 196], { c: 'yellow', size: 12, o: at(5) });
  upto(3).forEach((i) => { const o = i === 0 ? at(3) : i === 1 ? at(4) : at(5), on = hop === i, q = [80 + i * 120, 246]; box(g, q, 108, 40, '', { c: 'yellow', o, fill: on ? 0.45 : 0.08, w: on ? 2 : 1 }); g.text(`link ${i + 1}\n${names[i]} to ${names[i + 1]}`, q, { size: 12, o }); });
});

lesson(4, 'Why a clean line carries more bits', [
  'A modem sends a wave with a chosen strength and timing. That makes one point on this map. The receiver reads the point.',
  'With 4 agreed points, naming one of them takes 2 bits. So each symbol carries 2 bits.',
  'With 16 points and the same average power, each symbol carries 4 bits. But the points have to stand closer together.',
  'The line adds noise, so what arrives is a cloud round each point. The receiver picks the nearest agreed point.',
  'Pack in 64 points and the clouds overlap. The red ones land nearer to a wrong point, so they’re misread.',
  'Noise therefore sets a limit on bits per symbol, and Shannon found it. Turn the noise down and see how many points fit.',
], [slide('b', 'bits', 2, 8, 6, 2), slide('s', 'noise', 0.01, 0.3, 0.07, 0.005, (x) => `${dp(x * 100, 1)}%`)], (g, at, v) => {
  const end = at(5), b = end ? v.b : 2 + 2 * (at(2) > 0) + 2 * (at(4) > 0), sig = end ? v.s : 0.07, m = 2 ** (b / 2), step = Math.sqrt(6 / (m * m - 1)) , pos = (i) => (i - (m - 1) / 2) * step, r = seeded(5), born = b === 4 && !end ? at(2) : b === 6 && !end ? at(4) : 1;
  const mPrev = m / 2, sPrev = Math.sqrt(6 / Math.max(3, mPrev * mPrev - 1)), from = (i) => (Math.floor(i / 2) - (mPrev - 1) / 2) * sPrev, spot = (i) => (b === 2 || born === 1 ? pos(i) : mix(from(i), pos(i), born)); let bad = 0, count = 0; const N = 900;
  g.panel([12, 14, 272, 272], [-1.6, 1.6, -1.6, 1.6], () => {
    g.line([[-1.6, 0], [1.6, 0]], { c: 'soft', w: 1.2, o: at(0) }); g.line([[0, -1.6], [0, 1.6]], { c: 'soft', w: 1.2, o: at(0) });
    if (at(0) > 0 && at(1) === 0) { const a = at(0) * Math.PI * 0.25 + (1 - at(0)) * 2.4, q = [Math.cos(a) * mix(0.3, 1, at(0)), Math.sin(a) * mix(0.3, 1, at(0))]; g.arrow([0, 0], q, { c: 'yellow' }); g.dot(q, { c: 'yellow', r: 6 }); }
    const cloud = at(3); if (cloud > 0) for (let k = 0; k < N; k++) { const i = Math.floor(r() * m), j = Math.floor(r() * m), R = Math.sqrt(-2 * Math.log(r() + 1e-9)) * sig, a = r() * 2 * Math.PI, d = [R * Math.cos(a), R * Math.sin(a)], near = (x) => clamp(Math.round(x / step + (m - 1) / 2), 0, m - 1), wrong = near(pos(i) + d[0]) !== i || near(pos(j) + d[1]) !== j; count++; bad += wrong; if (k % 2 === 0) g.dot([spot(i) + d[0] * cloud, spot(j) + d[1] * cloud], { c: wrong ? 'red' : 'blue', r: wrong ? 2.2 : 1.6, o: wrong ? 0.95 : 0.55 }); }
    if (at(1) > 0) for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) g.dot([spot(i), spot(j)], { c: 'yellow', r: m > 8 ? 2 : m > 4 ? 3 : 4.5, o: at(1) });
  });
  const snr = 1 / (2 * sig * sig), cap = Math.log2(1 + snr), y = (i) => 40 + i * 58, show = (i, a, big, c, o) => { words(g, a, 296, y(i), { size: 12, c: 'soft', o }); words(g, big, 296, y(i) + 21, { size: 17, bold: true, c, o }); };
  show(0, 'agreed points', String(m * m), 'yellow', at(1)); show(1, 'bits a symbol', String(b), 'yellow', at(1)); show(2, 'misread', `${dp((100 * bad) / (count || 1))}%`, bad ? 'red' : 'green', at(3)); show(3, 'Shannon’s limit', `${dp(cap)} bits`, 'ink', at(5));
});

lesson(5, 'How a message can mend itself', [
  'Here are four bits of data, each in the overlap of some circles.',
  'Add one check bit to each circle, chosen so that every circle holds an even number of 1s.',
  'Now noise flips one bit on the way. The receiver doesn’t know which.',
  'It counts the 1s in each circle. Two circles have gone odd, and one is still even.',
  'Only one bit is inside both odd circles and outside the third. That must be the culprit, so flip it back.',
  'Each of the 7 bits breaks its own set of circles. Flip any one bit. Then flip two, and see it blame the wrong bit.',
], [slide('a', 'flip', 0, 7, 3, 1, (x) => (x ? `bit ${x}` : 'none')), slide('b', 'also', 0, 7, 0, 1, (x) => (x ? `bit ${x}` : 'none'))], (g, at, v) => {
  const end = at(5), C = [[150, 112], [234, 112], [192, 184]], R = 74, spots = [[192, 136], [192, 88], [148, 163], [236, 163], [112, 88], [272, 88], [192, 232]], inside = [[0, 1, 2], [0, 1], [0, 2], [1, 2], [0], [1], [2]], sent = [1, 0, 1, 1], odd = (bits, c) => total(bits.filter((_, i) => inside[i].includes(c))) % 2;
  for (let c = 0; c < 3; c++) sent.push(total(sent.filter((_, i) => i < 4 && inside[i].includes(c))) % 2);
  const got = [...sent], hit = end ? [v.a, v.b].filter(Boolean) : at(2) > 0.5 ? [3] : []; hit.forEach((k) => { got[k - 1] ^= 1; }); const bad = [0, 1, 2].map((c) => odd(got, c)), blame = bad.some(Boolean) ? inside.findIndex((s) => bad.every((x, c) => !!x === s.includes(c))) : -1, look = end ? 1 : at(3), fixed = !end && at(4) > 0.75;
  if (fixed) got[2] ^= 1;
  C.forEach((p, c) => { const red = bad[c] && look && !fixed; g.circle(p, R, { c: red ? 'red' : at(1) > 0.5 ? 'green' : 'soft', fill: red ? 0.2 * look : 0.07, o: at(0), w: 2.5 }); });
  spots.forEach((p, i) => { const o = i < 4 ? at(0) : at(1), flipped = hit.includes(i + 1) && !fixed; g.dot(p, { c: 'back', r: 14, o }); g.dot(p, { c: flipped && !end ? 'yellow' : i < 4 ? 'blue' : 'green', r: 14, ring: true, o }); g.text(String(got[i]), p, { size: 16, bold: true, o }); if (i === (end ? blame : 2) && at(4) > 0) g.dot(p, { c: 'yellow', r: 14 + 5 * Math.max(at(4), end), ring: true, o: Math.max(during(at(4), 0, 0.4), end) }); });
  const tag = [[52, 60], [334, 60], [276, 226]], sums = [0, 1, 2].map((c) => got.filter((x, i) => x && inside[i].includes(c)).length); tag.forEach((p, c) => g.text(`${sums[c]} ${sums[c] === 1 ? 'one' : 'ones'}\n${sums[c] % 2 ? 'odd' : 'even'}`, p, { size: 13, c: sums[c] % 2 ? 'red' : 'green', o: look, align: c === 1 || c === 2 ? 'left' : 'center' }));
  if (at(2) > 0 && at(3) < 0.5) { const t = at(2), p = mix([20, 280], spots[2], clamp(t * 2)); g.line([[20, 280], p], { c: 'red', w: 2, dash: true, o: 1 - at(3) * 2 }); }
  words(g, blame < 0 ? 'nothing looks wrong' : `blames bit ${blame + 1}`, 24, 270, { c: 'yellow', size: 14, bold: true, o: end }); words(g, !hit.length || v.a === v.b ? '' : hit.length === 1 && blame + 1 === hit[0] ? 'right: it can be mended' : 'wrong: two flips fool it', 24, 288, { c: hit.length === 1 ? 'green' : 'red', o: end });
  spots.forEach((p, i) => g.text(String(i + 1), [p[0] + 21, p[1] - 11], { size: 11, o: 0.85 * end }));
});

lesson(6, 'Why a frame can be too short', [
  'Two stations share a cable. Distance runs across, and time runs down. A starts to send.',
  'The signal needs time to travel, so on this picture it slopes. B can’t hear it yet, and the cable seems free.',
  'So B starts too, just before A’s signal reaches it. The two signals collide.',
  'News of the collision has to travel all the way back. It reaches A after a full round trip.',
  'A only connects the noise with its own frame if it’s still sending. So a frame must last at least one round trip.',
  'That’s why Ethernet has a smallest frame. Stretch the cable, or shorten the frame, until A misses the collision.',
], [slide('d', 'cable km', 500, 5000, 2500, 100, (x) => dp(x / 1000)), slide('b', 'frame bytes', 16, 100, 64)], (g, at, v) => {
  const end = at(5), d = end ? v.d : 2500, b = end ? v.b : 64, tau = d / 200, T = b * 0.8, X = [70, 330], y0 = 46, k = 2.02, Y = (t) => y0 + t * k, bot = 260, late = 0.94 * tau, back = late + tau - (tau - late) / 2, meet = (tau + late) / 2, reach = (t) => Math.min(t, 90), xAt = (f) => X[0] + 260 * f;
  g.rect(X[0], y0 - 8, 260, 5, { c: 'soft', fill: 0.8, w: 0, o: at(0) }); g.node('A', [X[0], 22], { c: 'blue', o: at(0) }); g.node('B', [X[1], 22], { c: 'yellow', o: at(0) }); g.text(`${comma(d)} m of cable`, [200, 22], { c: 'soft', size: 12, o: at(0) });
  X.forEach((x) => g.line([[x, y0], [x, bot]], { c: 'faint', w: 1.5, o: at(0) }));
  const sent = T * (at(0) * 0.35 + at(1) * 0.15 + at(2) * 0.1 + at(3) * 0.4), front = tau * at(1), clip = (pts, o) => g.panel([X[0], y0, 260, bot - y0], [X[0], X[1], bot, y0], () => g.poly(pts, o));
  g.rect(X[0] - 12, y0, 12, Math.min(sent, 89) * k, { c: 'blue', fill: 0.9, w: 0 }); g.text('A\nsends', [34, Y(Math.min(T / 2, 30))], { c: 'blue', size: 12, o: at(0) });
  if (front > 0) clip([[X[0], Y(0)], [xAt(at(1)), Y(front)], [xAt(at(1)), Y(front + sent)], [X[0], Y(sent)]], { c: 'blue', w: 0, fill: 0.35 });
  const h = at(2); if (h > 0) { g.rect(X[1], Y(late), 12, Math.max(0, Math.min(T * h, 89 - late)) * k, { c: 'yellow', fill: 0.9, w: 0 }); const f = Math.max(at(3), 0.04 * h), len = tau * f; clip([[X[1], Y(late)], [xAt(1 - f), Y(late + len)], [xAt(1 - f), Y(late + len + 14)], [X[1], Y(late + 14)]], { c: 'red', w: 0, fill: 0.6 }); const p = [xAt(1 - (meet - late) / tau), Y(meet)]; g.dot(p, { c: 'red', r: 7 * during(h, 0.5, 1) }); g.text('collision', [p[0] - 14, p[1] - 2], { c: 'red', size: 13, bold: true, align: 'right', dy: -12, o: during(h, 0.5, 1) }); }
  const home = late + tau, ok = T >= home, o = at(4); g.line([[X[0] - 12, Y(home)], [X[0] + 8, Y(home)]], { c: 'red', w: 3, o: at(3) });
  g.line([[X[0] - 12, Y(T)], [X[0] + 8, Y(T)]], { c: 'blue', w: 3, o }); const yT = clamp(Y(T), 60, 250), yH = clamp(Y(home), 60, 250), apart = Math.abs(yT - yH) < 18; g.text('news arrives', [84, yH + (apart ? (ok ? -9 : 9) : 0)], { c: 'ink', size: 12, align: 'left', o: during(at(3), 0.8, 1) }); g.text('A stops sending', [84, yT + (apart ? (ok ? 9 : -9) : 0)], { c: 'ink', size: 12, align: 'left', o });
  words(g, `round trip ${dp(2 * tau)} µs, frame ${dp(T)} µs`, 16, 271, { o }); words(g, `needs ${Math.ceil(home / 0.8)} bytes or more`, 16, 288, { o: end, c: 'yellow' }); g.text(ok ? 'A notices' : 'A never knows', [386, 280], { size: 15, bold: true, c: ok ? 'green' : 'red', align: 'right', o });
});

lesson(7, 'How one switch becomes two', [
  'Six machines share a switch. When one of them shouts to everybody, the switch copies the frame to all the others.',
  'Say three belong to accounts and three to guests. Give each port a colour: a VLAN number.',
  'Shout again. The switch only copies the frame to ports of the same colour. One box now acts as two networks.',
  'Add a second switch, joined by one cable. Both colours have to cross it, so how can they be told apart?',
  'Each frame gets a small tag with its VLAN number for the crossing. The far switch reads it, then takes it off.',
  'Choose who shouts. Then make the cable carry only VLAN 10, and see who gets cut off.',
], [slide('s', 'sender', 1, 10, 2), slide('t', 'cable', 0, 1, 1, 1, (x) => (x ? '10, 20' : '10'))], (g, at, v) => {
  const end = at(5), wide = at(3), vl = [10, 20, 10, 20, 10, 20, 20, 10, 20, 10], cx = mix(200, 110, wide), sw = [[cx, 150], [296, 150]], host = (i) => (i < 6 ? [cx + (i % 3 - 1) * mix(110, 72, wide), i < 3 ? 60 : 240] : [296 + ((i % 2) * 2 - 1) * 40, i < 8 ? 60 : 240]);
  const col = (i) => (at(1) > 0.4 ? (vl[i] === 10 ? 'blue' : 'yellow') : 'soft'), show = (i) => (i < 6 ? at(0) : wide), port = (i) => { const [c, y] = sw[i < 6 ? 0 : 1], h = host(i); return [c + (h[0] - c) * 0.3, y + (h[1] < y ? -16 : 16)]; };
  g.line([[sw[0][0] + 50, 150], [sw[1][0] - 50, 150]], { c: 'ink', w: 4, o: wide * 0.7 });
  const send = (from, t, coloured, cable = true) => { if (t <= 0) return; const home = from < 6 ? 0 : 1; upto(10).forEach((i) => { if (i === from || (i > 5 && !wide) || (coloured && vl[i] !== vl[from])) return; const far = (i < 6 ? 0 : 1) !== home; if (far && !cable) return; const leg = far ? during(t, 0.7, 1) : during(t, 0.35, 0.65), k = far ? 1 - home : home; if (leg > 0) { g.line([port(i), host(i)], { c: col(from), w: 4, upto: leg, o: 0.9 }); fly(g, [sw[k], port(i), host(i)], leg, '', { c: col(from), w: 16, t: 11 }); } }); fly(g, [host(from), port(from), sw[home]], during(t, 0, 0.35), '', { c: col(from), w: 16, t: 11 }); g.line([host(from), port(from)], { c: col(from), w: 4, upto: during(t, 0, 0.35) }); if (wide && cable && coloured) { const x = during(t, 0.4, 0.7), p = mix([sw[home][0] + (home ? -50 : 50), 128], [sw[1 - home][0] + (home ? 50 : -50), 128], x); g.rect(p[0] - 22, 119, 44, 17, { c: col(from), fill: 0.9, w: 0, o: x < 1 ? during(t, 0.38, 0.45) : 0 }); if (x < 1) g.text(`tag ${vl[from]}`, p, { size: 12, c: 'back', o: during(t, 0.38, 0.45) }); } };
  upto(10).forEach((i) => g.line([port(i), host(i)], { c: 'soft', w: 1.5, o: show(i) * 0.7 }));
  if (end) send(v.s - 1, end, true, v.t === 1 || vl[v.s - 1] === 10); else if (at(4) > 0) send(1, at(4), true); else if (at(3) > 0) { fly(g, [[sw[0][0] + 50, 150], [sw[1][0] - 50, 150]], during(at(3), 0.4, 1) * 0.5, '?', { c: 'soft', w: 18 }); } else if (at(2) > 0) send(0, at(2), true); else if (at(1) === 0) send(0, at(0), false);
  g.rect(sw[0][0] - 50, 134, 100, 32, { c: 'soft', fill: 0.25, o: at(0) }); g.text('switch 1', sw[0], { size: 13, o: at(0) }); g.rect(246, 134, 100, 32, { c: 'soft', fill: 0.25, o: wide }); g.text('switch 2', sw[1], { size: 13, o: wide });
  upto(10).forEach((i) => { const p = host(i), s = i < 3 || i === 6 || i === 7 ? -24 : 24; g.node(String(i + 1), p, { c: col(i), o: show(i) }); g.text(`VLAN ${vl[i]}`, p, { dy: s, size: 12, c: col(i), o: Math.min(show(i), at(1)) }); });
  const from = v.s - 1, crosses = v.t === 1 || vl[from] === 10; if (!crosses) cross(g, [203, 150], 8, { c: 'red', w: 3, o: end }); const heard = upto(10).filter((i) => i !== from && vl[i] === vl[from] && (crosses || (i < 6) === (from < 6))).length; g.text(`machine ${v.s} shouts on VLAN ${vl[from]}: ${heard} of the other 4 hear it`, [200, 290], { size: 13, o: end, c: heard < 4 ? 'red' : 'ink' });
});

const MESH = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
lesson(8, 'Why spare cables are dangerous', [
  'Four switches are joined by every possible cable, so that no single break can cut anyone off.',
  'A broadcast arrives at switch 1. The rule is simple: copy it out of every cable except the one it came in on.',
  'Every switch that gets a copy does the same. So each copy becomes two, then four. Nothing ever tells them to stop.',
  'The spares are the trouble. So the switches agree on a root, and each keeps only its best path to it.',
  'The other cables are switched off. Now there are no loops, and a broadcast reaches everyone exactly once.',
  'A spare isn’t wasted, though. Cut a cable, and see which one wakes up. Try another root as well.',
], [slide('r', 'root', 1, 4, 1), slide('c', 'cut', 0, 6, 0, 1, (x) => (x ? MESH[x - 1].map((i) => i + 1).join(' to ') : 'none'))], (g, at, v) => {
  const end = at(5), S = [[110, 70], [290, 70], [110, 210], [290, 210]], cut = end ? v.c - 1 : -1, root = end ? v.r - 1 : 0, live = MESH.map((_, i) => i !== cut), depth = [9, 9, 9, 9], up = [], order = [root]; depth[root] = 0;
  for (const u of order) MESH.forEach((e, i) => { if (!live[i] || !e.includes(u)) return; const w = e[0] === u ? e[1] : e[0]; if (depth[w] === 9) { depth[w] = depth[u] + 1; order.push(w); } }); [0, 1, 2, 3].forEach((w) => { if (w === root) return; const u = [0, 1, 2, 3].find((x) => depth[x] === depth[w] - 1 && MESH.some((e, i) => live[i] && e.includes(x) && e.includes(w))); up.push([u, w]); });
  const tree = (e) => up.some(([a, b]) => e.includes(a) && e.includes(b)), t = Math.max(at(3), end);
  MESH.forEach((e, i) => { const p = S[e[0]], q = S[e[1]], used = tree(e), gone = !live[i]; g.line([p, q], { c: gone ? 'red' : t > 0 && used ? 'green' : 'soft', w: t > 0 && used ? 2 + 2 * t : 2, dash: (t > 0.4 && !used) || gone, o: at(0) * (gone ? 0.8 : used ? 1 : 1 - 0.65 * t), upto: during(at(0), i * 0.1, 0.5 + i * 0.1) }); if (gone) cross(g, mix(p, q, 0.36), 6, { c: 'red', w: 3 }); });
  let copies = [[0, 1], [0, 2], [0, 3]]; const step = at(1) * 0.6 + at(2) * 3, k = Math.min(3, Math.floor(Math.max(0, step - 1e-6))), storm = at(1) > 0 && at(3) < 1 ? 1 - at(3) : 0;
  for (let i = 0; i < k; i++) copies = copies.flatMap(([a, b]) => [0, 1, 2, 3].filter((x) => x !== a && x !== b).map((x) => [b, x]));
  if (storm > 0) copies.forEach(([a, b], i) => { const p = mix(S[a], S[b], clamp(step - k)), off = copies.length > 6 ? ((i * 7) % 5) * 4 - 8 : 0; g.rect(p[0] - 7 + off, p[1] - 5 - off * 0.6, 14, 10, { c: 'red', fill: 0.9, w: 0, o: storm }); });
  const wave = !end ? at(4) : during(end, 0.3, 1); if (wave > 0) up.forEach(([a, b]) => { const d = depth[b] - 1, f = during(wave, d / 3, (d + 1) / 3), p = mix(S[a], S[b], f); if (f > 0 && f < 1) g.rect(p[0] - 8, p[1] - 6, 16, 12, { c: 'yellow', fill: 0.95, w: 0 }); });
  S.forEach((p, i) => { g.node(String(i + 1), p, { r: 17, c: t > 0.5 && i === root ? 'yellow' : (wave > 0.95 || (wave > 0 && during(wave, (depth[i] - 1) / 3, depth[i] / 3) === 1)) ? 'green' : 'soft', o: at(0) }); if (i === root) g.text('root', [p[0], p[1] + (i < 2 ? -29 : 29)], { c: 'yellow', size: 13, o: during(t, 0.4, 1) }); });
  if (storm > 0) g.text(`${copies.length} copies on the wires`, [200, 262], { c: 'red', size: 15, bold: true, o: storm * during(at(1), 0.2, 0.6) }); g.text(end ? `${up.length} cables carry traffic, ${live.filter(Boolean).length - up.length} wait in reserve` : 'one copy each, and then it stops', [200, 262], { c: 'green', size: 14, o: Math.max(at(4), end) * (end ? during(end, 0.2, 1) : 1) });
});

lesson(9, 'Whose hardware address do you ask for?', [
  'A wants to send a packet to 10.0.0.7. Frames on this wire need a hardware address, and A doesn’t know one for it.',
  'So A shouts to everyone on the wire: who has 10.0.0.7? Every machine has to listen.',
  'Only the owner answers, and only to A. The answer carries its hardware address.',
  'A writes it down, and the packet can go. For a while, no more shouting is needed.',
  'What if the target is far away? Nobody on this wire owns 93.184.1.9. A shout can’t pass the router.',
  'A can tell from its subnet that it’s far off. So it asks for the router’s hardware address, and hands the packet over.',
  'Choose where to send. The packet’s IP address is always the real target. The hardware address is the next stop.',
], [slide('d', 'to', 0, 3, 1, 1, (x) => ['host 1', 'host 2', 'host 3', 'far off'][x])], (g, at, v) => {
  const end = at(6), ips = ['10.0.0.4', '10.0.0.7', '10.0.0.9', '10.0.0.1'], macs = ['4c', '7a', '9e', '01'], X = [130, 212, 294, 360], wire = 130, A = [44, 70], H = (i) => [X[i], i === 3 ? 130 : 190], d = end ? v.d : at(4) > 0 ? 3 : 1, far = d > 2, who = far ? 3 : d, ip = ['10.0.0.4', '10.0.0.7', '10.0.0.9', '93.184.1.9'][d];
  g.line([[44, wire], [348, wire]], { c: 'soft', w: 3, o: at(0) }); g.line([A, [44, wire]], { c: 'soft', w: 2, o: at(0) }); upto(3).forEach((i) => g.line([[X[i], wire], H(i)], { c: 'soft', w: 2, o: at(0) })); g.node('A', A, { r: 16, c: 'blue', o: at(0) }); words(g, '10.0.0.2 / 24', 66, 70, { size: 12, c: 'soft', o: at(0) });
  const lit = (i) => (i === who && (at(2) > 0.1)) ? 'green' : 'soft'; upto(3).forEach((i) => { g.node(String(i + 1), H(i), { r: 14, c: lit(i), o: at(0) }); g.text(ips[i], [X[i], 216], { size: 12, c: i === who ? 'ink' : 'soft', o: at(0) }); }); g.rect(339, 115, 42, 30, { c: 'back', fill: 1, w: 0, o: at(0) }); box(g, H(3), 42, 30, 'router', { c: lit(3), o: at(0), fill: 0.35, size: 12 }); g.text('10.0.0.1', [354, 160], { size: 12, c: 'soft', o: at(0) });
  g.line([[360, 115], [360, 54]], { c: 'soft', w: 2, o: at(4) }); g.circle([360, 34], 20, { c: 'soft', fill: 0.2, o: at(4) }); g.text('far\naway', [360, 34], { size: 11, o: at(4) });
  const shout = (t, dead) => { if (t <= 0 || t >= 1) return; const f = during(t, 0.25, 1), x = mix(44, 338, f); fly(g, [A, [44, wire]], clamp(t * 4), 'who?', { w: 36 }); g.line([[44, wire], [x, wire]], { c: 'yellow', w: 5, o: 0.9 }); upto(3).forEach((i) => { if (x > X[i]) g.line([[X[i], wire], mix([X[i], wire], H(i), 0.75 * clamp((x - X[i]) / 40))], { c: 'yellow', w: 5, o: 0.9 }); }); if (dead) cross(g, [360, 92], 7 * during(t, 0.6, 0.9), { c: 'red', w: 3 }); };
  const wayBack = [H(who), [X[who], wire], [44, wire], A], out = [...wayBack].reverse();
  if (!end) { shout(trip(at, 1, 2, 0.98)); fly(g, [H(1), [X[1], wire], [44, wire], A], trip(at, 2, 3), 'me: 7a', { c: 'green', w: 48 }); fly(g, [A, [44, wire], [X[1], wire], H(1)], at(4) > 0 ? 1 : 0.88 * during(at(3), 0.35, 1), 'packet', { w: 48, c: 'blue' }); shout(trip(at, 4, 5, 0.98), true); if (at(5) > 0) { fly(g, wayBack, during(at(5), 0, 0.45), 'me: 01', { c: 'green', w: 48 }); fly(g, [...out, [360, 54]], 0.9 * during(at(5), 0.5, 1), 'packet', { w: 48, c: 'blue' }); } } else { fly(g, far ? [...out, [360, 54]] : out, 0.86 * end, 'packet', { w: 48, c: 'blue' }); }
  const note = Math.max(during(at(3), 0, 0.3), end), known = end || at(5) > 0.45, frame = Math.max(during(at(3), 0.2, 0.5) * (1 - during(at(4), 0, 0.3)), during(at(5), 0.4, 0.6)); words(g, 'A’s notes', 14, 240, { size: 12, c: 'green', o: note }); words(g, `${end && !far ? ip : '10.0.0.7'} is at ${end && !far ? macs[who] : '7a'}${known ? '\n10.0.0.1 is at 01' : ''}`, 14, known ? 266 : 258, { size: 13, o: note });
  box(g, [278, 262], 220, 50, '', { c: 'blue', o: frame, fill: 0.12 }); words(g, `to hardware address  ${macs[who]}${far ? '  (router)' : ''}`, 178, 252, { size: 12, c: 'yellow', o: frame }); words(g, `to IP address  ${ip}`, 178, 273, { size: 12, o: frame });
});

lesson(10, 'Why one slow laptop slows everybody', [
  'WiFi is one shared channel: only one frame can be in the air at a time. Two laptops take turns, both close by and fast.',
  'Their frames are the same size and take the same time, so each gets half of the channel’s speed.',
  'A third laptop joins from the far end of the garden. Its signal is weak, so it can only use a slow rate.',
  'It also gets one frame per turn. But at a tenth of the speed, that frame fills ten times as much airtime.',
  'Turns are fair in frames, so all three get the same speed. And it’s a poor one, even for the fast pair.',
  'If airtime were shared fairly instead, the slow one would only hurt itself. Change its rate and compare the two.',
], [slide('s', 'slow Mbps', 6, 300, 30, 6)], (g, at, v) => {
  const end = at(5), R = 300, s = end ? v.s : 30, X = 20, W = 360, cost = [1, 1, R / s], cols = ['blue', 'green', 'red'], three = at(2), grow = at(3), unit = 14;
  [[40, 44, 'fast 1'], [40, 94, 'fast 2'], [360, 69, 'slow']].forEach(([x, y, nm], i) => { const o = i < 2 ? at(0) : three; g.line([[200, 69], [x, y]], { c: cols[i], w: 2, dash: i === 2, o: o * 0.7 }); g.node(String(i + 1), [x, y], { c: cols[i], o }); g.text(nm, [x, y + (i === 0 ? -22 : 23)], { size: 12, c: cols[i], o }); }); g.node('AP', [200, 69], { r: 17, o: at(0) }); g.text(`${s} Mbps`, [286, 57], { c: 'red', size: 12, o: three });
  let x = X, k = 0; const lim = X + W * at(0); while (x < lim && k < 60) { const i = three > 0.3 ? k % 3 : k % 2, w = unit * (i < 2 ? 1 : mix(1, cost[2], grow)), a = Math.min(w, lim - x); g.rect(x, 148, Math.max(0.5, a - 1), 26, { c: cols[i], fill: 0.85, w: 0 }); x += w; k++; }
  words(g, 'airtime', X, 138, { c: 'soft', size: 12, o: at(0) }); g.text('time', [380, 184], { c: 'soft', size: 12, align: 'right', o: at(0) });
  const each = 1 / (1 / R + 1 / R + 1 / s), eq = mix(R / 2, mix(R / 3, each, grow), three), col = (x0, vals, title, o) => { words(g, title, x0, 198, { size: 12, c: 'soft', o }); vals.forEach((q, i) => { const w = Math.max(1, (110 * q) / 150), y = 210 + i * 25; g.rect(x0, y, w * o, 18, { c: cols[i], fill: 0.85, w: 0, o }); words(g, `${dp(q, q < 10 ? 1 : 0)} Mbps`, x0 + w + 6, y + 9, { size: 12, o }); }); };
  [0, 1].forEach((i) => g.rect(X, 210 + i * 25, 110, 18, { c: cols[i], fill: 0, w: 1.2, o: at(4) * (1 - end) })); words(g, 'before: 150', 138, 220 + 12, { size: 12, c: 'soft', o: at(4) * (1 - end) });
  col(X, three > 0.3 ? [eq, eq, eq] : [eq, eq], 'speed each, by turns', at(1)); col(212, [R / 3, R / 3, s / 3], 'if airtime were shared', end);
});

lesson(11, 'What happens to a packet that’s too big', [
  'An IPv4 packet carries 3,980 bytes behind a 20-byte header. Next comes a link that takes at most 1,500 bytes at a time.',
  'So the router cuts the data. Each piece holds at most 1,480 bytes, because it needs a header of its own.',
  'Each new header says where its piece starts: its offset. The pieces can arrive in any order and still be put back.',
  'They’re only put back together at the destination. Routers on the way never do it.',
  'And if a single piece is lost, the others are useless. The whole packet has to be sent again.',
  'Make the link’s limit smaller. Count the pieces, the extra headers, and the ways to lose the packet.',
], [slide('m', 'limit', 200, 1500, 1500, 4)], (g, at, v) => {
  const end = at(5), m = end ? v.m : 1500, D = 3980, fit = Math.floor((m - 20) / 8) * 8, sizes = []; for (let left = D, first = true; left > 0; first = false) { const s = left <= m - 20 ? left : fit; sizes.push(s); left -= s; } const n = sizes.length, X = 26, k = 340 / 3980, cut = at(1), wrap = at(2), gapMax = Math.min(10, 20 / n), hd = Math.min(9, 50 / n), back = at(3) * (1 - at(4));
  g.rect(X - 10, 40, 10, 34, { c: 'green', fill: 0.9, w: 0, o: at(0) }); g.rect(X, 40, 340 * at(0), 34, { c: 'blue', fill: 0.35 }); g.text('3,980 bytes of data', [196, 57], { size: 13, o: during(at(0), 0.6, 1) }); words(g, 'header', 16, 28, { c: 'green', size: 12, o: at(0) });
  const lossy = Math.min(1, n - 1), shuffle = n === 3 ? [2, 0, 1] : upto(n); let off = 0;
  sizes.forEach((s, i) => { const x0 = X + off * k, w = s * k, home = x0 + (gapMax + hd) * (i - (n - 1) / 2) * cut * 0.5, x = home, y = 40 + 74 * cut, lost = i === lossy ? at(4) : 0, y2 = y; const shrink = (340 - (n - 1) * (gapMax + hd)) / 340, xx = mix(x0, X + off * k * shrink + i * (gapMax + hd), cut), ww = mix(w, w * shrink, cut); if (cut > 0) { g.rect(xx, y2, ww, 34, { c: lost > 0.3 ? 'red' : 'blue', fill: lost > 0.3 ? 0.15 : 0.6, w: 1.5, o: cut * (1 - 0.3 * lost) }); g.rect(xx - hd, y2, hd, 34, { c: 'green', fill: 0.9, w: 0, o: cut * (1 - lost) }); if (n < 7) { g.text(comma(s), [xx + ww / 2, y2 + 17], { size: 12, o: cut * (1 - lost) }); g.text(`${n < 4 ? 'offset ' : ''}${comma(off)}`, [xx + ww / 2, y2 + 46], { size: 12, c: 'yellow', o: wrap }); } if (lost) cross(g, [xx + ww / 2, y2 + 17], 9 * lost, { c: 'red', w: 3 }); }
    const got = during(back, shuffle.indexOf(i) / n, (shuffle.indexOf(i) + 1) / n); if (n === 3 && back > 0) g.rect(x0, mix(y + 34, 214, got), w, 34, { c: 'blue', fill: 0.6 * got, w: 1.5, o: got }); off += s; });
  g.rect(X, 214, 340, 34, { c: 'soft', fill: 0.04, w: 1.2, o: Math.max(at(3), 0) * (1 - end) }); words(g, 'at the destination', X, 202, { c: 'soft', size: 12, o: at(3) * (1 - end) }); if (at(4) > 0 && !end) sizes.reduce((o, s, i) => { if (i !== lossy) g.rect(X + o * k, 214, s * k, 34, { c: 'soft', fill: 0.35, w: 1, o: at(4) }); return o + s; }, 0); g.text('useless with a hole in it', [196, 268], { c: 'red', size: 13, o: at(4) * (1 - end) });
  const q = 1 - 0.99 ** n; [['pieces', String(n)], ['header bytes', String(20 * n)], ['packet lost, if each piece\nhas a 1% chance', `${dp(q * 100)}%`]].forEach(([a, b], i) => { const x = [60, 164, 304][i]; g.text(b, [x, 222], { size: 20, bold: true, c: ['blue', 'green', 'red'][i], o: end }); g.text(a, [x, 250], { size: 12, c: 'soft', o: end }); });
});

lesson(12, 'What a subnet mask really does', [
  'Are 10.0.0.77 and 10.0.0.100 neighbours? You can’t tell from the addresses alone. It depends where a line is drawn.',
  'Write the last number of each in binary. Computers compare addresses bit by bit.',
  ['The prefix length says where to draw the line. Bits on the left name the network, and bits on the right name the host.', 3.4],
  'With /26, the bits left of the line match, so these two are neighbours. With one more bit, they aren’t.',
  'On the number line, each step to the right cuts the block in half, and keeps the half with our address in it.',
  'So a prefix is just a zoom level. Slide it, and move the second address in and out of the block.',
], [slide('p', 'prefix', 24, 30, 26, 1, (x) => `/${x}`), slide('b', 'second', 0, 255, 100)], (g, at, v) => {
  const end = at(5), A = 77, B = end ? v.b : 100, p = end ? v.p : at(3) > 0.6 && at(4) === 0 ? 27 : 26, pos = end ? v.p : 24 + 2 * at(2) + during(at(3), 0.5, 0.7) * (1 - during(at(4), 0, 0.05)), n = p - 24, size = 2 ** (32 - p), lo = Math.floor(A / size) * size, same = Math.floor(B / size) * size === lo, X0 = 142, cw = 28, bits = (x) => x.toString(2).padStart(8, '0').split('');
  [[A, 48, 'blue'], [B, 98, 'yellow']].forEach(([x, y, c], r) => { words(g, `10.0.0.${x}`, 16, y + 14, { size: 15, bold: true, c, o: at(0) }); bits(x).forEach((b, i) => { const o = during(at(1), i / 12, (i + 4) / 12), left = i < pos - 24 && at(2) > 0; const diff = left && bits(A)[i] !== bits(B)[i]; g.rect(X0 + i * cw, y, cw - 3, 28, { c: diff ? 'red' : left ? 'green' : 'soft', fill: left ? 0.4 : 0.12, w: 1.2, o }); g.text(b, [X0 + i * cw + (cw - 3) / 2, y + 14], { size: 15, mono: true, o }); }); });
  const lx = X0 + (pos - 24) * cw - 1.5; g.line([[lx, 34], [lx, 140]], { c: 'ink', w: 3, o: at(2) }); g.text(`/${p}`, [lx, 24], { size: 15, bold: true, o: at(2) }); g.text('after the first 24 bits', [X0 + 3, 152], { c: 'soft', size: 12, align: 'left', o: at(1) }); g.text('host', [372, 152], { size: 12, align: 'right', o: at(2), c: 'soft' });
  g.text(same ? 'same network: neighbours' : 'different networks: go through a router', [200, 178], { size: 14, bold: true, c: same ? 'green' : 'red', o: at(3) });
  const N = (x) => 24 + (x * 352) / 256, y = 226, zoom = at(4); if (zoom > 0) { g.rect(24, y, 352, 24, { c: 'soft', fill: 0.1, w: 1.2, o: zoom }); const steps = end ? n : zoom * 2; for (let k = 0; k <= n; k++) { const s = 256 / 2 ** k, a = Math.floor(A / s) * s, o = end ? (k === n ? 1 : 0.25) : during(steps, k - 1, k); g.rect(N(a), y, N(s) - 24, 24, { c: 'green', fill: k === n ? 0.5 : 0.12, w: 1.5, o }); } g.text(`${lo} to ${lo + size - 1}`, [clamp(N(lo + size / 2), 60, 340), y + 39], { size: 13, c: 'green', o: zoom }); [0, 128].forEach((q) => g.text(String(q), [N(q), y + 39], { size: 11, c: 'soft', o: zoom * (Math.abs(clamp(N(lo + size / 2), 60, 340) - N(q)) < 52 ? 0 : 1) })); }
  g.text(`${size} addresses in the block`, [200, 286], { size: 13, c: 'soft', o: end });
  const close = Math.abs(N(A) - N(B)) < 26; [[A, 'blue', -12], [B, 'yellow', close ? -24 : -12]].forEach(([x, c, dy]) => { g.line([[N(x), y - 4], [N(x), y + 24]], { c, w: 3, o: zoom }); g.text(String(x), [N(x), y + dy], { c, size: 13, bold: true, o: zoom }); });
});

lesson(14, 'How a whole house hides behind one address', [
  'Two laptops at home open the same website. Their private addresses mean nothing outside the house.',
  'The first request leaves. The router swaps in its own public address, picks a port, and writes that down.',
  'The second laptop happens to use the same port number, 5000. The router picks a different outside port, so they can’t be confused.',
  'The website answers to the router. It has no idea there are two laptops.',
  'The outside port is the key. The router looks it up, puts the private address back, and passes the packet on.',
  'Choose the port of an arriving packet. If no line matches, nobody inside asked for it, so it’s dropped.',
], [slide('p', 'port', 40000, 40004, 40001)], (g, at, v) => {
  const end = at(5), H = [[40, 60], [40, 170]], R = [196, 115], S = [360, 115], q = end ? v.p : 0, row = q === 40001 ? 0 : q === 40002 ? 1 : -1, cols = ['blue', 'yellow'];
  g.rect(8, 24, 214, 184, { c: 'soft', fill: 0.04, w: 1, o: at(0) }); words(g, 'home', 14, 15, { size: 12, c: 'soft', o: at(0) }); H.forEach((h, i) => { g.line([h, R], { c: 'soft', w: 1.5, o: at(0) }); g.node(String(i + 1), h, { c: cols[i], r: 15, o: at(0) }); g.text(`192.168.0.${i + 2}`, [14, h[1] + 27], { size: 12, align: 'left', o: at(0) }); }); g.line([R, S], { c: 'soft', w: 1.5, o: at(0) });
  box(g, [R[0], R[1]], 50, 34, '', { c: 'back', fill: 1, w: 0, o: at(0) }); box(g, R, 50, 34, 'router', { c: 'green', o: at(0), fill: 0.3 }); g.text('203.0.113.5', [230, 164], { size: 12, c: 'green', align: 'left', o: at(0) }); box(g, S, 50, 34, '', { c: 'back', fill: 1, w: 0, o: at(0) }); box(g, S, 50, 34, 'website', { c: 'pink', o: at(0) });
  const move = (a, b, t, s, c) => { if (t > 0 && t < 1) { const p = mix(a, b, t); g.rect(p[0] - 34, p[1] - 37, 68, 16, { c, fill: 0.95, w: 0 }); g.text(s, [p[0], p[1] - 29], { size: 12, c: 'back' }); } };
  const out = (i, beat) => { const t = at(beat); if (t <= 0 || at(beat + 1) > 0) return; if (t < 0.5) move(H[i], R, during(t, 0, 0.5), 'from 5000', cols[i]); else move(R, S, 0.2 + 0.55 * during(t, 0.5, 1), `from ${40001 + i}`, cols[i]); };
  out(0, 1); out(1, 2); const back = at(4) > 0 ? 0 : at(3); if (back > 0) { const a = mix(0.05, 0.42, back), b = mix(0.05, 0.42, during(back, 0.2, 1)); [[a, 0, -1], [b, 1, 1]].forEach(([t, i, side]) => { const p = mix(S, R, t); g.rect(p[0] - 32, p[1] + (side < 0 ? -37 : 21), 64, 16, { c: cols[i], fill: 0.95, w: 0 }); g.text(`to ${40001 + i}`, [p[0], p[1] + (side < 0 ? -29 : 29)], { size: 12, c: 'back' }); }); }
  if (at(4) > 0 && !end) { const t = at(4); move(R, H[0], 0.05 + 0.55 * t, 'to 5000', 'blue'); const p = mix(R, H[1], 0.05 + 0.55 * t); g.rect(p[0] - 32, p[1] + 6, 64, 16, { c: 'yellow', fill: 0.95, w: 0 }); g.text('to 5000', [p[0], p[1] + 14], { size: 12, c: 'back' }); }
  if (end) { const t = clamp(end * 2), u = clamp(end * 2 - 1); if (row < 0) { move(S, R, 0.12 + 0.55 * t, `to ${q}`, 'red'); cross(g, [236, 115], 9 * u, { c: 'red', w: 4 }); } else if (u === 0) move(S, R, t * 0.8, `to ${q}`, cols[row]); else move(R, H[row], 0.1 + 0.5 * u, 'to 5000', cols[row]); }
  const y = 222, line = (i, a, b, c, o, on) => { g.rect(40, y + i * 23, 320, 21, { c, fill: on ? 0.55 : 0.14, w: on ? 2 : 1, o }); g.text(a, [54, y + 11 + i * 23], { size: 13, align: 'left', o }); g.text(b, [250, y + 11 + i * 23], { size: 13, align: 'left', o }); };
  line(0, 'inside', 'outside port', 'soft', at(1)); [0, 1].forEach((i) => line(i + 1, `192.168.0.${i + 2}, port 5000`, String(40001 + i), cols[i], at(i + 1), end ? row === i : at(4) > 0));
});

lesson(15, 'Making the routers give themselves away', [
  'Which routers lie between you and a server? None of them announces itself. But they do have one habit you can use.',
  'Every packet carries a number called its TTL. Each router takes 1 off, so that lost packets can’t wander for ever.',
  'The router that brings it to 0 drops the packet, and sends a note back to say so. That note reveals its address.',
  'So set the TTL to 1 on purpose. The packet dies at the first router, which tells you who it is.',
  ['Try again with 2, then 3. Each packet gets one step further, and the path is drawn router by router.', 4],
  'This is all traceroute does. Raise the TTL until the server itself answers. One router here never sends its note.',
], [slide('t', 'TTL', 1, 6, 1)], (g, at, v) => {
  const end = at(5), X = upto(7).map((i) => 28 + i * 57), y = 110, names = ['you', 'R1', 'R2', 'R3', 'R4', 'R5', 'server'], ms = [0, 2, 9, 14, 0, 31, 38], quiet = 4;
  const run = (ttl, t) => { if (t <= 0) return 0; const stop = Math.min(ttl, 6), go = during(t, 0, 0.55) * stop, ret = during(t, 0.6, 1), dead = ttl < 6; if (t < 0.6) { const x = 28 + go * 57, left = Math.max(0, ttl - Math.floor(go + 1e-6)); g.rect(x - 11, y - 48, 22, 20, { c: 'yellow', fill: 0.95, w: 0 }); g.text(String(left), [x, y - 38], { size: 13, bold: true, c: 'back' }); g.line([[x, y - 28], [x, y - 17]], { c: 'yellow', w: 1.5 }); } else { if (dead) cross(g, [X[stop], y - 32], 8, { c: 'red', w: 3 }); if (stop !== quiet || !dead) { const x = mix(X[stop], 28, ret); g.line([[X[stop], y + 34], [x, y + 34]], { c: 'green', w: 3 }); g.dot([x, y + 34], { c: 'green', r: 5 }); } else g.text('nothing comes back', [X[stop], y + 34], { size: 12, c: 'soft', o: ret }); } return ret; };
  let known = 0, part = 0, ttl = 0; if (end) { ttl = v.t; part = run(ttl, end); known = ttl - 1; } else if (at(4) > 0) { const k = at(4) < 0.5 ? 2 : 3, t = at(4) < 0.5 ? at(4) * 2 : at(4) * 2 - 1; ttl = k; known = k - 1; part = run(k, t); } else if (at(3) > 0) { ttl = 1; part = run(1, at(3)); } else if (at(2) > 0) run(3, at(2)); else if (at(1) > 0) { const go = at(1) * 2.45, x = 28 + go * 57; g.rect(x - 11, y - 48, 22, 20, { c: 'yellow', fill: 0.95, w: 0 }); g.text(String(3 - Math.floor(go)), [x, y - 38], { size: 13, bold: true, c: 'back' }); g.line([[x, y - 28], [x, y - 17]], { c: 'yellow', w: 1.5 }); words(g, 'TTL', x + 16, y - 38, { size: 12, c: 'yellow' }); }
  X.slice(1).forEach((x, i) => g.line([[X[i], y], [x, y]], { c: 'soft', w: 2, upto: during(at(0), i / 8, (i + 2) / 8) })); X.forEach((x, i) => { const seen = i <= known || (i === ttl && part > 0.9), end2 = i === 0 || i === 6; g.node(end2 ? '' : seen && i !== quiet ? names[i] : '?', [x, y], { r: 15, c: end2 ? 'blue' : seen && i !== quiet ? 'green' : 'soft', o: during(at(0), i / 9, (i + 2) / 9) }); if (end2) g.text(names[i], [x, y - 26], { size: 12, o: at(0) * (i && end ? 1 : 1) * (at(1) > 0 && !end && i === 0 && at(1) < 0.25 ? 0 : 1) }); });
  const list = Math.max(at(3), end); words(g, 'TTL', 42, 170, { size: 12, c: 'soft', o: list }); words(g, 'answer from', 90, 170, { size: 12, c: 'soft', o: list }); words(g, 'time', 250, 170, { size: 12, c: 'soft', o: list }); for (let i = 1; i <= Math.max(known, part > 0.9 ? ttl : 0); i++) { const yy = 188 + (i - 1) * 18, no = i === quiet; words(g, String(i), 42, yy, {}); words(g, no ? 'no answer' : i === 6 ? 'the server' : `R${i}, 10.${i}.0.1`, 90, yy, { c: no ? 'soft' : i === 6 ? 'blue' : 'green' }); words(g, no ? '*' : `${ms[i]} ms`, 250, yy, {}); }
});

lesson(16, 'How routers find the way by gossip', [
  'Six routers, and links with costs. Each wants the cheapest way to D. But none of them can see this map.',
  'At first only D knows anything: it’s 0 away from itself. It tells its neighbours.',
  'A neighbour adds the cost of the link. So C can say it’s 1 from D, and E can say 6.',
  ['Now they tell their neighbours, who add their own link. Each router keeps the smallest total it has heard.', 3.6],
  'After a few rounds nobody has anything new to say. Every number is right, though nobody ever saw the whole map.',
  'Follow the arrows: each points to the neighbour that gave the best offer. Change one link’s cost and count the rounds.',
], [slide('r', 'rounds', 0, 5, 5), slide('c', 'link C to D', 1, 12, 1)], (g, at, v) => {
  const end = at(5), P = { A: [52, 60], B: [52, 206], F: [170, 130], C: [270, 54], E: [270, 214], D: [356, 130] }, E = [['A', 'B', 3], ['A', 'F', 4], ['B', 'F', 2], ['F', 'C', 2], ['F', 'E', 3], ['C', 'D', end ? v.c : 1], ['E', 'D', 6], ['C', 'E', 2]], names = Object.keys(P), near = (x) => E.filter((e) => e.includes(x)).map((e) => [e[0] === x ? e[1] : e[0], e[2]]);
  const rounds = [Object.fromEntries(names.map((x) => [x, x === 'D' ? 0 : Infinity]))]; for (let i = 0; i < 6; i++) rounds.push(Object.fromEntries(names.map((x) => [x, x === 'D' ? 0 : Math.min(...near(x).map(([y, c]) => rounds[i][y] + c))])));
  const t = end ? v.r : at(2) + at(3) * 1 + at(4) * 3, k = Math.floor(t + 1e-9), f = t - k, D = rounds[k], next = rounds[Math.min(6, k + 1)], talk = end ? 0 : at(1) > 0 && k === 0 ? at(1) * 0.8 + 0.2 * at(2) : f;
  E.forEach(([a, b, c], i) => { const o = during(at(0), i / 16, 0.5 + i / 16); g.line([P[a], P[b]], { c: 'soft', w: 2, o: 0.7 * o }); const m = mix(P[a], P[b], 0.5), up = Math.abs(P[a][1] - P[b][1]) < 5; g.dot(m, { c: 'back', r: 10, o }); g.text(String(c), m, { size: 13, c: end && i === 5 ? 'yellow' : 'ink', o }); });
  if (end) names.forEach((x) => { if (x === 'D' || !Number.isFinite(D[x])) return; const by = near(x).find(([y, c]) => rounds[Math.max(0, k - 1)][y] + c === D[x]); if (by) { const a = mix(P[x], P[by[0]], 0.17), b = mix(P[x], P[by[0]], 0.38), d = Math.hypot(P[x][0] - P[by[0]][0], P[x][1] - P[by[0]][1]); g.arrow(mix(P[x], P[by[0]], 18 / d), mix(P[x], P[by[0]], Math.min(0.42, 46 / d)), { c: 'green', w: 4, o: end }); } });
  if (talk > 0 && talk < 1) names.forEach((x) => { if (Number.isFinite(D[x])) near(x).forEach(([y]) => { if (y === 'D') return; const p = mix(P[x], P[y], mix(0.12, 0.85, talk)); g.dot(p, { c: 'yellow', r: 9 }); g.text(String(D[x]), p, { size: 12, c: 'back', bold: true }); }); });
  names.forEach((x) => { const hot = Number.isFinite(D[x]), ty = P[x][1] + (P[x][1] > 180 || x === 'F' ? 30 : -29), tx = P[x][0]; g.node(x, P[x], { r: 16, c: x === 'D' ? 'blue' : hot ? 'green' : 'soft', o: at(0) }); if (at(1) > 0) g.text(hot ? `${D[x]} away` : 'no idea', [x === 'F' ? 170 : tx, ty], { size: 13, c: hot ? 'ink' : 'soft', bold: hot, o: at(1) }); });
  const settled = names.every((x) => D[x] === next[x]); g.text(end || at(4) > 0 ? `round ${end ? v.r : k}: ${settled ? 'nothing left to change' : 'still changing'}` : '', [200, 282], { size: 14, c: settled ? 'green' : 'yellow', o: Math.max(at(4), end) });
});

lesson(17, 'Why Dijkstra’s algorithm works', [
  'Here every router has the whole map. The number on each link is its cost. Which way from S to T is cheapest?',
  'Pour water in at S and let it run down every link at the same speed: one unit of cost each second.',
  'The first place it reaches must be settled. Any other route there would have to be longer.',
  ['From each place it reaches, the water runs on. Wherever two streams race, the first to arrive wins.', 4],
  'When everything is wet, each arrival time is the cheapest cost. The winning streams are the routes.',
  'Dijkstra’s algorithm is this flood, jumping from one arrival to the next. Change a cost and pour again.',
], [slide('t', 'time', 0, 14, 14, 0.1, (x) => dp(x)), slide('c', 'link S to B', 1, 12, 7)], (g, at, v) => {
  const end = at(5), P = { S: [40, 136], A: [130, 52], B: [146, 212], C: [246, 118], D: [270, 226], T: [362, 142] }, E = [['S', 'A', 2], ['S', 'B', end ? v.c : 7], ['A', 'B', 3], ['A', 'C', 6], ['B', 'C', 2], ['B', 'D', 4], ['C', 'T', 5], ['D', 'T', 2], ['C', 'D', 3]], names = Object.keys(P), dist = Object.fromEntries(names.map((x) => [x, Infinity])), from = {}; dist.S = 0; const left = new Set(names); while (left.size) { const u = [...left].sort((a, b) => dist[a] - dist[b])[0]; left.delete(u); E.forEach(([a, b, c]) => { const w = a === u ? b : b === u ? a : null; if (w && dist[u] + c < dist[w] - 1e-9) { dist[w] = dist[u] + c; from[w] = u; } }); }
  const T = end ? v.t * end : at(1) * 1.4 + at(2) * 0.8 + at(3) * 6.3 + at(4) * 5.5;
  E.forEach(([a, b, c], i) => { const o = during(at(0), i / 18, 0.5 + i / 18); g.line([P[a], P[b]], { c: 'soft', w: 2, o: 0.55 * o }); const tree = from[b] === a || from[a] === b, fa = clamp((T - dist[a]) / c), fb = clamp((T - dist[b]) / c), win = Math.max(at(4), end); const col = tree ? 'blue' : 'blue', op = tree ? 1 : 1 - 0.75 * win; if (from[a] !== b && fa > 0) g.line([P[a], mix(P[a], P[b], Math.min(fa, fb > 0 ? Math.max(0.5 + (dist[b] - dist[a]) / (2 * c), 0) : 1))], { c: tree && win > 0.5 && T >= dist[b] ? 'green' : col, w: tree ? 5 : 4, o: op }); if (from[b] !== a && fb > 0) g.line([P[b], mix(P[b], P[a], Math.min(fb, fa > 0 ? Math.max(0.5 + (dist[a] - dist[b]) / (2 * c), 0) : 1))], { c: tree && win > 0.5 && T >= dist[a] ? 'green' : col, w: tree ? 5 : 4, o: op }); const m = mix(P[a], P[b], 0.5); g.dot(m, { c: 'back', r: 10, o }); g.text(String(c), m, { size: 13, c: end && i === 1 ? 'yellow' : 'ink', o }); });
  names.forEach((x) => { const wet = T >= dist[x] && at(1) > 0, below = P[x][1] > 180; g.node(x, P[x], { r: 15, c: wet ? 'blue' : 'soft', o: at(0) }); if (wet) g.text(dp(dist[x]), [P[x][0], P[x][1] + (below ? 28 : -27)], { size: 15, bold: true, c: 'yellow' }); }); g.text(`time ${dp(T)}`, [386, 22], { size: 15, bold: true, align: 'right', c: 'blue', o: at(1) });
  const way = ['T']; while (from[way[0]]) way.unshift(from[way[0]]); g.text(`cheapest to T: ${way.join(' to ')}, cost ${dist.T}`, [200, 278], { size: 14, c: 'green', o: T >= dist.T ? Math.max(at(4), end) : 0 });
});

lesson(18, 'Why the internet doesn’t take the shortest path', [
  'Each circle is a whole company’s network. Those lower down pay those above them. The two at the top swap traffic for free.',
  'X on the left wants to reach Y on the right. The shortest way seems to run down through M, and up again.',
  'But M pays both of the networks above it. It would be paying twice to carry strangers’ traffic. So it never offers that route.',
  'A network only passes on what earns money or helps its own customers. So a path climbs first.',
  'It may cross level ground once, and then it only goes down. A path never comes down into a valley and climbs out.',
  'Choose two networks and look at the shape of the path: up, perhaps across once, and down.',
], [slide('a', 'from', 1, 8, 6), slide('b', 'to', 1, 8, 8)], (g, at, v) => {
  const end = at(5), N = [['1', 130, 50], ['2', 270, 50], ['3', 66, 136], ['4', 200, 136], ['5', 334, 136], ['6', 40, 226], ['7', 200, 226], ['8', 360, 226]], up = [[2, 0], [3, 0], [3, 1], [4, 1], [5, 2], [6, 2], [6, 4], [7, 4]], peer = [[0, 1]], pt = (i) => [N[i][1], N[i][2]], s = end ? v.a - 1 : 5, d = end ? v.b - 1 : 7;
  const best = (() => { const seen = new Set(), q = [[s, 0, [s]]]; while (q.length) { const [x, ph, path] = q.shift(); if (x === d) return path; if (seen.has(`${x},${ph}`)) continue; seen.add(`${x},${ph}`); if (ph === 0) up.forEach(([c, p]) => c === x && q.push([p, 0, [...path, p]])); if (ph === 0) peer.forEach((e) => { if (e.includes(x)) q.push([e[0] === x ? e[1] : e[0], 1, [...path, e[0] === x ? e[1] : e[0]]]); }); up.forEach(([c, p]) => p === x && q.push([c, 1, [...path, c]])); } return []; })();
  [50, 136, 226].forEach((y, i) => { g.line([[12, y + 24], [388, y + 24]], { c: 'faint', w: 1, o: at(0) }); }); up.forEach(([c, p]) => { g.line([pt(c), pt(p)], { c: 'soft', w: 2, o: at(0) * 0.8 }); const a = at(0) * (1 - at(1)); const m = mix(pt(c), pt(p), 0.5); g.text('£', m, { size: 14, c: 'yellow', o: a * during(at(0), 0.6, 1), dx: 9 }); }); g.line([pt(0), pt(1)], { c: 'soft', w: 2, dash: true, o: at(0) }); g.text('free swap', [200, 38], { size: 12, c: 'soft', o: at(0) });
  const bad = [5, 2, 6, 4, 7]; if (at(1) > 0 && at(3) < 1) g.line(bad.map(pt), { c: 'red', w: 5, upto: at(1), o: 1 - at(3) }); if (at(2) > 0 && at(3) < 1) { cross(g, [200, 226], 22 * at(2), { c: 'red', w: 4, o: 1 - at(3) }); g.text('pays both sides', [200, 262], { c: 'red', size: 13, o: at(2) * (1 - at(3)) }); }
  const done = end ? end : at(3) * 0.5 + at(4) * 0.5; if (done > 0 && best.length > 1) g.line(best.map(pt), { c: 'green', w: 5, upto: done }); N.forEach(([nm, x, y], i) => { const tip = i === s || i === d; g.node(!end && i === 5 ? 'X' : !end && i === 7 ? 'Y' : !end && i === 6 && at(1) > 0 ? 'M' : nm, [x, y], { r: 17, c: tip ? 'blue' : done > 0.9 && best.includes(i) ? 'green' : 'soft', o: at(0) }); });
  const dir = best.slice(1).map((x, i) => (N[x][2] < N[best[i]][2] ? 'up' : N[x][2] > N[best[i]][2] ? 'down' : 'across')); g.text(dir.length ? dir.join(', ') : 'already there', [200, 282], { size: 15, bold: true, c: 'green', o: Math.max(at(4), end) });
});

lesson(19, 'Where does one message end?', [
  'A program sends three messages, one after another, over TCP.',
  'TCP doesn’t carry messages, though. It carries a stream of bytes. The joins between the messages vanish.',
  ['The other program reads whatever has arrived. Its pieces are cut in quite different places.', 3.4],
  'So one read may hold two messages, or only part of one. A program that expects one message per read will break.',
  'The cure is for the programs to mark the ends themselves. Send each message’s length first.',
  'Now the reader always knows how many bytes to wait for. Change the size of each read. The messages still come out whole.',
], [slide('r', 'bytes a read', 1, 16, 7)], (g, at, v) => {
  const end = at(5), msgs = ['HELLO', 'BUY', 'STOP'], cols = ['blue', 'yellow', 'pink'], r = end ? v.r : 7, fr = at(4), w = 22, bytes = []; msgs.forEach((m, i) => { bytes.push({ s: String(m.length), i, len: true }); [...m].forEach((s) => bytes.push({ s, i })); });
  const plain = bytes.filter((b) => !b.len), X1 = (400 - plain.length * w) / 2, X2 = (400 - bytes.length * w) / 2; let kp = 0;
  const place = bytes.map((b, j) => { const a = b.len ? X1 + kp * w - w / 2 : X1 + kp++ * w; return mix(a, X2 + j * w, fr); });
  words(g, 'sent', 16, 26, { size: 12, c: 'soft', o: at(0) }); let mx = 60; msgs.forEach((m, i) => { const t = during(at(0), i / 4, (i + 2) / 4), wd = m.length * 20; [...m].forEach((s, j) => { g.rect(mx + j * 20, 34, 19, 24, { c: cols[i], fill: 0.6, w: 0, o: t }); g.text(s, [mx + j * 20 + 9.5, 46], { size: 13, o: t }); }); mx += wd + 34; });
  words(g, 'the stream', 16, 88, { size: 12, c: 'soft', o: at(1) }); bytes.forEach((b, j) => { const o = b.len ? fr : at(1), grey = !b.len && fr === 0 ? at(1) * (1 - at(3)) : 0; g.rect(place[j], mix(58, 98, at(1)), w - 1, 26, { c: grey > 0.5 ? 'soft' : cols[b.i], fill: b.len ? 0.15 : 0.55, w: b.len ? 1.5 : 0, o }); g.text(b.s, [place[j] + w / 2, mix(71, 111, at(1))], { size: 13, bold: b.len, c: b.len ? cols[b.i] : 'ink', o }); });
  const src = fr > 0.5 ? bytes : plain, Xs = fr > 0.5 ? X2 : X1, n = Math.ceil(src.length / r); words(g, 'what each read returns', 16, 152, { size: 12, c: 'soft', o: at(2) });
  const gap = Math.min(14, (384 - src.length * w * 1) / Math.max(1, n)), cw = gap < 4 ? (384 - n * 4) / src.length : w, gp = gap < 4 ? 4 : gap, tot = src.length * cw + (n - 1) * gp, x0 = (400 - tot) / 2; const show = fr > 0 && fr < 1 ? Math.abs(2 * fr - 1) : 1;
  for (let k = 0; k < n; k++) { const t = during(at(2), k / (n + 1), (k + 2) / (n + 1)); if (k) g.line([[Xs + k * r * w - 0.5, 92], [Xs + k * r * w - 0.5, 130]], { c: 'red', w: 2.5, o: t * show }); src.slice(k * r, k * r + r).forEach((b, j) => { const x = x0 + (k * r + j) * cw + k * gp, y = mix(98, 164, t); g.rect(x, y, cw - 1, 26, { c: at(3) > 0 || end ? cols[b.i] : 'soft', fill: b.len ? 0.15 : 0.55, w: b.len ? 1.5 : 0, o: t * show }); if (cw > 12) g.text(b.s, [x + cw / 2, y + 13], { size: 13, c: b.len ? cols[b.i] : 'ink', o: t * show }); }); }
  g.text('HELLO and part of BUY, stuck together', [200, 214], { size: 13, c: 'red', o: at(3) * (1 - at(4)) }); const o = Math.max(during(at(4), 0.5, 1), end); words(g, 'after reading each length', 16, 220, { size: 12, c: 'soft', o }); msgs.forEach((m, i) => box(g, [100 + i * 100, 246], m.length * 14 + 14, 28, m, { c: cols[i], o, size: 14, fill: 0.4 })); g.text(`${n} ${n === 1 ? 'read' : 'reads'}, always 3 messages`, [200, 282], { size: 13, c: 'green', o: end });
});

lesson(20, 'When a lost packet is better than a late one', [
  'A phone call sends a packet of sound every 20 ms. The listener plays each one a fixed time after it was sent.',
  'One packet is lost on the way. What should happen next?',
  'TCP insists on order. It sends the packet again, and holds back everything behind it until the gap is filled.',
  'By then the moment has gone. Every packet that was held past its time is useless, though it did arrive.',
  'UDP does nothing at all. One packet is missing, the rest play on time, and you hear a tiny click.',
  'That’s why calls and games choose UDP. Make the network slower, or let the listener wait longer, and compare.',
], [slide('r', 'resend ms', 40, 300, 160, 10), slide('b', 'wait ms', 20, 300, 60, 10)], (g, at, v) => {
  const end = at(5), R = end ? v.r : 160, B = end ? v.b : 60, n = 14, D = 30, X = (t) => 50 + t * 0.76, lost = 3, show = [at(0), at(2), at(4)], y = [44, 124, 210], arrive = (j) => j * 20 + D;
  const tcp = (j) => (j < lost ? arrive(j) : Math.max(arrive(j), lost * 20 + D + R)); let lateTcp = 0; const cw = 13;
  words(g, 'sent', 12, y[0] - 17, { size: 12, c: 'soft', o: at(0) }); words(g, 'over TCP: when each reaches the app', 12, y[1] - 24, { size: 12, c: 'soft', o: at(2) }); words(g, 'over UDP', 12, y[2] - 24, { size: 12, c: 'soft', o: at(4) });
  for (let j = 0; j < n; j++) { const o = during(at(0), j / 18, (j + 4) / 18), gone = j === lost; g.rect(X(j * 20), y[0], cw, 18, { c: gone && at(1) > 0.3 ? 'red' : 'blue', fill: 0.8, w: 0, o }); if (gone && at(1) > 0) cross(g, [X(j * 20) + cw / 2, y[0] + 32 * at(1)], 6 * at(1), { c: 'red', w: 3 });
    const due = j * 20 + D + B, t = tcp(j), late = t > due; lateTcp += late; const f = during(at(2), j / 24, (j + 10) / 24); if (f > 0) { const stack = j >= lost && t === lost * 20 + D + R ? j - lost : 0; const x = mix(X(j * 20), X(Math.min(t, 455)), f); g.rect(x, y[1] + stack * 4.4, cw, stack || (j >= lost && t > arrive(j)) || j === lost ? 4 : 18, { c: late && (at(3) > 0 || end) ? 'red' : 'blue', fill: 0.85, w: 0, o: f }); }
    const u = during(at(4), j / 24, (j + 10) / 24); if (u > 0 && !gone) g.rect(mix(X(j * 20), X(arrive(j)), u), y[2], cw, 18, { c: 'blue', fill: 0.85, w: 0, o: u }); if (u > 0 && gone) g.rect(X(arrive(j)), y[2], cw, 18, { c: 'red', fill: 0, w: 1.5, o: u }); }
  const m = at(3); if (m > 0) { g.line([[X(lost * 20 + D + B), y[1] - 10], [X(lost * 20 + D + B), y[1] + 60]], { c: 'yellow', w: 2, dash: true, o: m }); const far = B > 180; g.text('its time to be played', [X(lost * 20 + D + B) + (far ? 4 : 6), y[1] + 66], { size: 12, c: 'yellow', align: far ? 'right' : 'left', o: m }); }
  g.text(`${lateTcp} too late`, [388, y[1] - 24], { size: 14, bold: true, align: 'right', c: lateTcp ? 'red' : 'green', o: at(3) }); g.text('1 missing', [388, y[2] - 24], { size: 14, bold: true, align: 'right', c: 'red', o: at(4) }); g.line([[50, 270], [388, 270]], { c: 'soft', w: 1.5, o: at(0) }); [0, 100, 200, 300, 400].forEach((t) => g.text(String(t), [X(t), 283], { size: 11, c: 'soft', o: at(0) })); g.text('ms', [388, 283], { size: 11, c: 'soft', align: 'right', o: at(0) });
  words(g, `the listener waits ${B} ms after each should arrive`, 50, 256, { size: 12, c: 'yellow', o: end });
});

lesson(21, 'Why TCP shakes hands three times', [
  'A client and a server want to number every byte they send, so that losses and copies can be spotted. Time runs down.',
  'Each side picks its own first number. The client sends its choice, 7000. This message is called SYN.',
  'The server answers with two things: I got 7000, so I expect 7001 next. And my own number is 300.',
  'Would two messages be enough? The client is now sure of both numbers. But the server can’t tell if 300 ever arrived.',
  'The third message settles it. Now each side knows that the other has its number, and data can flow.',
  'Lose any one of the three. Whoever is left unsure sends its message again after a wait.',
], [slide('l', 'lose', 0, 3, 0, 1, (x) => ['none', '1st', '2nd', '3rd'][x])], (g, at, v) => {
  const end = at(5), l = end ? v.l : 0, XC = 112, XS = 288, d = 22, wait = 46, legs = [['SYN, my number is 7000', 1], ['got 7000, mine is 300', -1], ['got 300', 1]], cols = ['blue', 'green', 'yellow'];
  g.node('C', [XC, 24], { c: 'blue', r: 15, o: at(0) }); g.node('S', [XS, 24], { c: 'green', r: 15, o: at(0) }); [XC, XS].forEach((x) => g.line([[x, 42], [x, 42 + 236 * at(0)]], { c: 'soft', w: 1.5 }));
  let y = 58; const done = [0, 0, 0], prog = [at(1), at(2), at(4)], ys = [];
  const draw = (i, y0, t, lost, again) => { const [s, dir] = legs[i], a = [dir > 0 ? XC : XS, y0], b = [dir > 0 ? XS : XC, y0 + d], stop = lost ? 0.6 : 1; if (t <= 0) return; g.arrow(a, mix(a, b, stop), { c: lost ? 'red' : cols[i], w: 2.5, upto: t }); if (lost) cross(g, mix(a, b, 0.66), 6, { c: 'red', w: 3, o: during(t, 0.7, 1) }); g.text(again ? `again: ${s.replace('SYN, ', '')}` : s, [200, y0 + d / 2 - 17], { size: 12, c: lost ? 'red' : cols[i], o: during(t, 0.2, 0.7) }); };
  legs.forEach((_, i) => { const t = end ? 1 : prog[i], hit = l === i + 1; draw(i, y, t, hit); if (hit) { const who = i === 2 ? XS : i === 1 ? XC : XC, side = who === XC ? 'right' : 'left'; g.text('no answer:\nwait', [who + (who === XC ? -10 : 10), y + 38], { size: 12, c: 'soft', align: side, o: end }); if (i === 0) { y += wait; draw(0, y, end, false, true); } if (i === 1) { y += wait; draw(0, y, end, false, true); y += d + 12; draw(1, y, end, false, true); } if (i === 2) { y += wait; draw(1, y, end, false, true); y += d + 12; draw(2, y, end, false, true); } } ys.push(y); done[i] = t; y += d + 16; });
  const sure = (x, s, o, yy, c) => g.text(s, [x, yy], { size: 12, c, o, align: x < 200 ? 'right' : 'left' }); const plain = l === 0 ? 1 : 0;
  sure(XC - 10, 'sure of\nboth', at(3) * plain, 140, 'green'); sure(XS + 10, 'has 300\narrived?', at(3) * (1 - at(4)) * plain, 140, 'red'); sure(XS + 10, 'sure of\nboth', during(at(4), 0.7, 1) * plain, 166, 'green');
  const o = during(Math.max(at(4), 0), 0.6, 1); if (o > 0) { const y0 = Math.min(y + 6, 262); g.rect(XC, y0, (XS - XC) * o, 18, { c: 'pink', fill: 0.4, w: 0, o }); g.text('data, numbered from 7001', [200, y0 + 9], { size: 12, o }); }
  g.text(l ? 'a lost message costs a wait, but nobody is fooled' : 'nothing lost', [200, 288], { size: 12, c: 'soft', o: end });
});

lesson(22, 'How to keep a long pipe busy', [
  'A sender has a row of numbered segments. The receiver sends back a note for each one it gets: an ACK.',
  ['Send one, wait for its ACK, then send the next. The line stands empty nearly all the time.', 3.6],
  'So allow several to be on their way at once. This frame is the window: here, 4 segments that may be sent without waiting.',
  ['Each ACK that comes back slides the window along by one, and that lets one more segment go.', 4],
  'The window sets the speed: one windowful for each round trip. If the window is small, there’s still a gap.',
  'Widen the window until the gap closes. Beyond that, the line itself is the limit, and a bigger window gains nothing.',
], [slide('w', 'window', 1, 14, 4), slide('r', 'trip', 4, 12, 8)], (g, at, v) => {
  const end = at(5), W = end ? v.w : 4, R = end ? v.r : 8, n = 16, cw = 22, X = 24, XA = 60, XB = 340, one = at(2) > 0 ? 0 : 1, w = one ? 1 : W, y0 = 110, k = 7.4;
  const T = 21, sent = [], acked = [], free = []; for (let i = 0; i < 40; i++) { const s = Math.max(i ? sent[i - 1] + 1 : 0, i >= w ? acked[i - w] : 0); sent.push(s); acked.push(s + R); }
  const clock = end ? T : one ? at(1) * (R * 1.9) : at(2) * (w - 0.2) + at(3) * 13 + at(4) * (T - w - 12.8), gone = sent.filter((s) => s < clock).length, base = acked.filter((a) => a <= clock).length;
  for (let i = 0; i < n; i++) { const st = clock <= 0 ? 0 : i < base ? 2 : i < gone ? 1 : 0, o = during(at(0), i / 22, (i + 6) / 22); g.rect(X + i * cw, 34, cw - 3, 24, { c: st === 2 ? 'green' : st === 1 ? 'yellow' : 'soft', fill: st ? 0.75 : 0.12, w: 1.2, o }); g.text(String(i + 1), [X + i * cw + cw / 2 - 1.5, 46], { size: 12, c: st ? 'back' : 'ink', o }); }
  const wb = Math.min(base, n - 1), we = Math.min(n, base + w), wo = Math.max(at(2), end); g.rect(X + wb * cw - 2.5, 29, Math.max(1, we - wb) * cw + 2, 34, { c: 'ink', fill: 0, w: 2.5, o: wo }); g.text('window', [clamp(X + ((wb + we) / 2) * cw, 50, 350), 18], { size: 12, o: wo });
  words(g, 'waiting', X, 76, { size: 12, c: 'soft', o: at(0) }); words(g, 'on its way', X + 66, 76, { size: 12, c: 'yellow', o: at(1) }); words(g, 'acknowledged', X + 146, 76, { size: 12, c: 'green', o: at(1) });
  [XA, XB].forEach((x) => g.line([[x, y0 - 4], [x, 268]], { c: 'soft', w: 1.5, o: at(0) })); g.text('sender', [30, 98], { size: 12, c: 'soft', o: at(0) }); g.text('receiver', [370, 98], { size: 12, c: 'soft', o: at(0) });
  g.panel([XA, y0 - 6, XB - XA, 164], [XA, XB, y0 + 158, y0 - 6], () => sent.forEach((s, i) => { if (s > T || s >= clock) return; const f = clamp((clock - s) / (R / 2)), b = clamp((clock - s - R / 2) / (R / 2)), y = y0 + s * k, h = (R / 2) * k; g.line([[XA, y], mix([XA, y], [XB, y + h], f)], { c: 'yellow', w: 4.5 }); if (b > 0) g.line([[XB, y + h], mix([XB, y + h], [XA, y + 2 * h], b)], { c: 'green', w: 1.5, o: 0.8 }); }));
  const busy = Math.min(1, w / R), so = Math.max(at(4), end); if (so > 0) { const yb = y0; g.rect(38, yb, 10, Math.min(w, R) * k, { c: 'yellow', fill: 0.9, w: 0, o: so }); g.rect(38, yb, 10, R * k, { c: 'ink', fill: 0, w: 1.5, o: so }); g.text(`${w < R ? `${R - w} of every ${R} turns wasted` : 'nothing wasted'}`, [200, 97], { size: 12, c: w < R ? 'red' : 'green', o: end }); g.text(`line busy ${Math.round(busy * 100)}% of the time`, [200, 285], { size: 14, bold: true, c: busy === 1 ? 'green' : 'yellow', o: so }); g.text('one\ntrip', [19, yb + (R * k) / 2], { size: 12, c: 'soft', o: so }); }
});

lesson(23, 'How strangers end up sharing fairly', [
  'Two senders share a link that carries 100. One’s speed is measured across and the other’s up, so this dot is both at once.',
  'On this line they fill the link exactly. Above it, packets are lost. Below it, capacity is wasted.',
  'On this one they’re equal. The perfect place is where the lines cross. But neither sender knows that the other exists.',
  'So each follows a blind rule. While nothing is lost, speed up steadily. Both add the same, so the dot climbs at 45 degrees.',
  'When packets are lost, cut your speed in half. The dot jumps halfway to the corner, and so halfway to the equal line.',
  ['Adding keeps the gap between them. Halving halves it. Round after round, the dot is driven to a fair share.', 4.5],
  'Drag the starting point anywhere, however unfair. Then change how hard they brake, and watch the path.',
], [slide('b', 'keep', 0.1, 0.95, 0.5, 0.05, (x) => `${Math.round(x * 100)}%`)], (g, at, v) => {
  const end = at(6), b = end ? v.b : 0.5, s = end ? v.p : [12, 58], C = 100, pts = [s]; let p = s; const V = [-9, 119, -8, 105]; g.view([-13, 133.67, -9, 101]);
  if (p[0] + p[1] > C) { p = [p[0] * b, p[1] * b]; pts.push(p); if (p[0] + p[1] > C) { p = [p[0] * b, p[1] * b]; pts.push(p); } } for (let i = 0; i < 9; i++) { const d = (C - p[0] - p[1]) / 2; p = [p[0] + d, p[1] + d]; pts.push(p); p = [p[0] * b, p[1] * b]; pts.push(p); }
  g.line([[0, 0], [104, 0]], { c: 'soft', w: 1.5, o: at(0) }); g.line([[0, 0], [0, 99]], { c: 'soft', w: 1.5, o: at(0) }); g.text('first sender', [104, 0], { c: 'soft', size: 12, dy: 13, align: 'right', o: at(0) }); g.text('second\nsender', [0, 90], { c: 'soft', size: 12, dx: 8, align: 'left', o: at(0) * (1 - at(1)) });
  g.poly([[0, 100], [100, 0], [104, 0], [104, 99], [1, 99]], { c: 'red', fill: 0.1, w: 0, o: at(1) }); g.line([[0, 100], [100, 0]], { c: 'red', w: 2.5, upto: at(1), o: at(1) }); g.text('too much: loss', [103, 62], { c: 'red', size: 13, align: 'right', o: at(1) });
  g.line([[0, 0], [96, 96]], { c: 'green', w: 2.5, upto: at(2), o: at(2) }); g.text('equal', [90, 82], { c: 'green', size: 13, align: 'left', dx: 2, o: at(2) }); g.dot([50, 50], { c: 'green', r: 9, ring: true, o: at(2) });
  const leg = end ? pts.length - 1 : at(3) + at(4) + at(5) * (pts.length - 3); g.line(pts, { c: 'yellow', w: 2.5, upto: leg / (pts.length - 1), o: leg > 0 ? 1 : 0 }); const k = Math.min(pts.length - 2, Math.floor(leg)), now = leg > 0 ? mix(pts[k], pts[k + 1], leg - k) : s;
  if (at(4) > 0 && at(5) < 1) g.line([now, [0, 0]], { c: 'soft', w: 1.5, dash: true, o: 1 - at(5) }); const gap = Math.abs(now[0] - now[1]), foot = [(now[0] + now[1]) / 2, (now[0] + now[1]) / 2]; g.line([now, foot], { c: 'pink', w: 2, o: Math.max(at(3), at(4)) * (1 - end) }); g.dot(now, { c: 'yellow', r: 6, o: at(0) });
  g.text(`${dp(now[0], 0)} and ${dp(now[1], 0)}`, [131, 38], { size: 15, bold: true, c: 'yellow', align: 'right', o: at(0) }); g.text(`gap ${dp(gap)}`, [131, 28], { size: 13, c: 'pink', align: 'right', o: at(3) });
}, { view: [-13, 133.67, -9, 101], stretch: false, state: { p: [80, 10] }, drag: [{ at: (v) => v.p, set: (v, p) => { v.p = p.map((x) => Math.round(clamp(x, 1, 95))); } }] });

lesson(24, 'Where the waiting goes before a page appears', [
  'A page is on its way from a server 100 ms away, there and back. Watch how many trips are spent just getting ready.',
  'First TCP agrees to talk. One round trip has gone, and nothing useful has been asked for.',
  'Then TLS 1.2 sets up the encryption, one step at a time. Two more trips. Only then can the request be sent.',
  'TLS 1.3 guesses what the server will pick, and saves a whole trip.',
  'QUIC notices that both jobs start with a hello. So it does them together, in a single trip.',
  'To a server it knows, it can send the request in its very first packet. Change the distance and see what each trip costs.',
], [slide('r', 'trip ms', 5, 300, 100, 5)], (g, at, v) => {
  const end = at(5), R = end ? v.r : 100, cols = [['TCP, TLS 1.2', ['tcp', 'tls', 'tls', 'req']], ['TCP, TLS 1.3', ['tcp', 'tls', 'req']], ['QUIC', ['both', 'req']], ['QUIC again', ['req']]], C = { tcp: 'soft', tls: 'pink', both: 'blue', req: 'green' }, name = { tcp: 'TCP', tls: 'TLS', both: 'both', req: 'page' }, h = 49, y0 = 54;
  const shown = [at(0) * 0 + at(1) + 3 * at(2), 3 * at(3), 2 * at(4), at(5)]; cols.forEach(([nm, legs], c) => { const x = 10 + c * 93, a = x + 8, b = x + 60, o = c === 0 ? at(0) : Math.min(1, shown[c] * 3); g.text(nm, [x + 38, 20], { size: 12, bold: true, o }); g.line([[a, 36], [a, 256]], { c: 'faint', w: 1.5, o }); g.line([[b, 36], [b, 256]], { c: 'faint', w: 1.5, o });
    legs.forEach((s, i) => { const t = clamp(shown[c] - i), y = y0 + i * h; if (t <= 0) return; g.arrow([a, y], [b, y + h / 2 - 2], { c: C[s], w: 2.5, upto: clamp(t * 2) }); g.arrow([b, y + h / 2 - 2], [a, y + h - 4], { c: C[s], w: 2.5, upto: clamp(t * 2 - 1) }); g.text(name[s], [b + 6, y + h / 2 - 2], { size: 12, align: 'left', c: C[s], o: during(t, 0.4, 0.8) }); });
    const fin = clamp(shown[c] - legs.length + 1); g.text(`${legs.length * R} ms`, [x + 38, y0 + legs.length * h + 13], { size: 15, bold: true, c: 'yellow', o: during(fin, 0.8, 1) }); });
  if (at(0) > 0 && at(1) === 0) { const p = 0.5 - 0.5 * Math.cos(at(0) * 2 * Math.PI); g.dot([22 + 52 * p, 54 + 22 * at(0)], { c: 'yellow', r: 5 }); } g.text('time', [388, 270], { size: 12, c: 'soft', align: 'right', o: at(0) }); g.arrow([392, 200], [392, 256], { c: 'soft', w: 1.5, upto: at(0) });
  g.text('one round trip is one there-and-back on each ladder', [200, 288], { size: 12, c: 'soft', o: at(1) });
});

lesson(25, 'How a name is found with nobody in charge of all names', [
  'You type shop.example.uk. No single machine holds every name. The names are arranged as a tree, and each branch looks after its own.',
  'Your resolver starts at the top. The root doesn’t know the answer, but it knows who runs uk.',
  'The uk servers don’t know either. They know who looks after example.uk.',
  'That server holds the real record, and gives the address. Three questions, each one step further down.',
  'The resolver keeps everything it was told. Ask for another name nearby, and it can skip the upper steps.',
  'So the top of the tree is rarely troubled. Choose the next name, and count the questions it still needs.',
], [slide('q', 'next', 0, 4, 1, 1, (x) => ['same', 'mail', 'other', 'fr', 'com'][x])], (g, at, v) => {
  const end = at(5), T = { root: [226, 40, 'root'], uk: [150, 104, 'uk'], fr: [252, 104, 'fr'], com: [346, 104, 'com'], ex: [104, 168, 'example.uk'], ot: [204, 168, 'other.uk'], fe: [276, 168, 'cafe.fr'], ce: [354, 168, 'news.com'], shop: [66, 232, 'shop'], mail: [130, 232, 'mail'], o1: [204, 232, 'www'], f1: [276, 232, 'www'], c1: [354, 232, 'www'] }, E = [['root', 'uk'], ['root', 'fr'], ['root', 'com'], ['uk', 'ex'], ['uk', 'ot'], ['fr', 'fe'], ['com', 'ce'], ['ex', 'shop'], ['ex', 'mail'], ['ot', 'o1'], ['fe', 'f1'], ['ce', 'c1']];
  const pt = (k) => [T[k][0], T[k][1]], RS = [30, 60], nm = ['shop.example.uk', 'mail.example.uk', 'www.other.uk', 'www.cafe.fr', 'www.news.com'], ask = [[], ['ex'], ['uk', 'ot'], ['root', 'fr', 'fe'], ['root', 'com', 'ce']], leaf = ['shop', 'mail', 'o1', 'f1', 'c1'], q = end ? v.q : 1, main = ['root', 'uk', 'ex'];
  E.forEach(([a, b], i) => g.line([pt(a), pt(b)], { c: 'soft', w: 1.5, o: 0.7, upto: during(at(0), i / 24, 0.5 + i / 24) })); const known = new Set(); main.forEach((k, i) => at(i + 1) > 0.9 && known.add(k)); if (at(3) > 0.9) known.add('shop');
  const target = at(4) > 0 ? leaf[q] : 'shop'; Object.entries(T).forEach(([k, [x, y, s]], i) => { const o = during(at(0), i / 26, 0.5 + i / 26), w = s.length * 6.6 + 12, on = known.has(k), goal = k === target; g.rect(x - w / 2, y - 11, w, 22, { c: 'back', fill: 1, w: 0, o }); box(g, [x, y], w, 22, s, { c: goal ? 'yellow' : on ? 'green' : 'soft', fill: on || goal ? 0.4 : 0.12, o }); });
  g.node('you', RS, { r: 19, c: 'blue', size: 12, o: at(0) }); words(g, 'resolver', 10, 30, { size: 12, c: 'blue', o: at(0) });
  const trail = (k, t, n) => { if (t <= 0) return; const a = RS, b = [pt(k)[0] - (T[k][2].length * 3.3 + 8), pt(k)[1]]; g.arrow(mix(a, b, 21 / Math.hypot(b[0] - a[0], b[1] - a[1])), b, { c: 'yellow', w: 2.5, upto: t }); g.text(String(n), mix(a, b, 0.72), { size: 13, bold: true, c: 'yellow', dx: 8, dy: -9, o: during(t, 0.5, 1) }); };
  if (at(4) === 0) main.forEach((k, i) => trail(k, at(i + 1), i + 1)); else { const l = ask[q], t = end ? end : at(4); l.forEach((k, i) => trail(k, during(t, i / l.length, (i + 1) / l.length), i + 1)); }
  const say = at(4) > 0 ? `${nm[q]}: ${ask[q].length ? `${ask[q].length} question${ask[q].length > 1 ? 's' : ''}` : 'no questions, it’s remembered'}` : `${nm[0]}: ${Math.ceil(at(1) + at(2) + at(3) - 1e-9)} asked so far`; g.text(say, [200, 272], { size: 14, bold: true, c: 'yellow', o: at(1) }); words(g, 'green: already known', 14, 290, { size: 12, c: 'green', o: Math.max(at(4), end) });
});

lesson(26, 'Why addresses are lent, not given', [
  'Phones wander in and out of a café. Each bar is one visit, and time runs to the right.',
  'Each phone needs an address while it’s here. But a phone doesn’t say goodbye. It just leaves.',
  'So the café lends the address for a fixed time: a lease. When the lease runs out, the address is free again.',
  'Until then it’s tied up, though nobody is using it. Count the addresses taken at each moment.',
  'The pool holds only 16. When every one is lent out, the next phone gets nothing.',
  'Shorten the lease until everyone gets in. Too short, and phones that stay must keep asking to renew.',
], [slide('l', 'lease min', 10, 240, 150, 10)], (g, at, v) => {
  const end = at(5), lease = end ? v.l : 150, r = seeded(19), X = 26, k = 348 / 480, list = upto(44).map((i) => ({ a: i * 9.4 + r() * 6, s: 15 + r() * 50 })), pool = 16, live = []; let refused = 0, asks = 0;
  list.forEach((p) => { const now = live.filter((q) => q.end > p.a).length; if (now >= pool) { p.no = true; refused++; return; } p.end = p.a + lease; let e = p.a + lease / 2; while (e < p.a + p.s) { p.end = e + lease; e += lease / 2; asks++; } live.push(p); });
  const rows = 22, h = 7.2; list.forEach((p, i) => { const y = 18 + (i % rows) * h, o = during(at(0), i / 60, (i + 14) / 60), x = X + p.a * k; if (p.no) { if (at(4) > 0) { cross(g, [x + 3, y + 3], 3, { c: 'red', w: 2, o: at(4) }); return; } } const tail = Math.max(0, (p.no ? p.a + lease : p.end) - p.a - p.s), room = 480 - p.a - p.s; g.rect(x + p.s * k, y, Math.max(0, Math.min(tail, room)) * k * at(2), h - 1.5, { c: 'yellow', fill: 0.3, w: 0, o: at(2) }); g.rect(x, y, p.s * k * o, h - 1.5, { c: 'blue', fill: 0.95, w: 0 }); if (at(1) > 0 && at(2) < 1) g.text('?', [x + p.s * k + 6, y + 3], { size: 11, c: 'red', o: i % 5 === 0 ? at(1) * (1 - at(2)) : 0 }); });
  const base = 270, sc = 3.1, demand = (t) => list.filter((p) => t >= p.a && t < (at(4) > 0.5 ? (p.no ? -1 : p.end) : p.a + lease)).length; const m = at(3); if (m > 0) for (let i = 0; i < 116; i++) { const n = demand(i * 4.14); if (i / 116 < m) g.rect(X + i * 3, base - n * sc, 2.6, n * sc, { c: n > pool ? 'red' : 'yellow', fill: 0.7, w: 0 }); }
  g.line([[X, base], [X + 348, base]], { c: 'soft', w: 1.5, o: Math.max(m, 0) }); g.line([[X, base - pool * sc], [X + 348 * at(4), base - pool * sc]], { c: 'ink', w: 2, dash: true, o: at(4) }); words(g, 'pool: 16 addresses', X + 2, base - pool * sc - 10, { size: 12, o: at(4) }); words(g, 'visits', X, 9, { size: 12, c: 'blue', o: at(0) }); words(g, 'address still tied up', X + 60, 9, { size: 12, c: 'yellow', o: at(2) }); words(g, 'addresses taken', X, 286, { size: 12, c: 'yellow', o: m }); g.text('8 hours', [374, 9], { size: 12, c: 'soft', align: 'right', o: at(0) });
  g.text(`${asks} renewal${asks === 1 ? '' : 's'} asked for`, [374, 192], { size: 13, align: 'right', o: end });
  g.text(`${refused} turned away`, [374, 286], { size: 13, bold: true, align: 'right', c: refused ? 'red' : 'green', o: at(4) });
});

lesson(27, 'What a page spends its time on', [
  'A page needs 1 HTML file and 12 pictures. Each square is one round trip to the server.',
  'The oldest way opens a new connection for every file. Connect, ask. Connect, ask. The first picture can’t start until the HTML is here.',
  'Half of those trips only opened connections. So keep one connection open, and use it again.',
  'Better. But the pictures still queue behind one another, because the connection handles one request at a time.',
  'So browsers open several connections at once, and share the pictures out among them.',
  'Add connections and see the page finish sooner. Notice how little the last few help.',
], [slide('c', 'at once', 1, 10, 6), slide('n', 'pictures', 2, 20, 12)], (g, at, v) => {
  const end = at(5), n = end ? v.n : 12, C = end ? v.c : 6, w = 13.6, X = 22, H = 24, box1 = (x, y, kind, o, wd = w) => g.rect(X + x * w, y, wd - 1.5, H - 6, { c: { con: 'red', html: 'green', pic: 'blue' }[kind], fill: 0.85, w: 0, o });
  const trail = (jobs, y, t) => { const last = Math.max(...jobs.map((j) => j.x + 1)); jobs.forEach((j) => { const o = clamp(t * last - j.x); if (o > 0) box1(j.x, y + (j.row ?? 0) * 13, j.kind, 1, w * o + 0.01 * w); }); return last; };
  const A = []; for (let i = 0; i <= n; i++) A.push({ x: 2 * i, kind: 'con' }, { x: 2 * i + 1, kind: i ? 'pic' : 'html' }); const B = [{ x: 0, kind: 'con' }, { x: 1, kind: 'html' }, ...upto(n).map((i) => ({ x: 2 + i, kind: 'pic' }))];
  const free = [2, ...upto(C - 1).map(() => 3)], used = new Set([0]), D = [{ x: 0, kind: 'con', row: 0 }, { x: 1, kind: 'html', row: 0 }]; for (let i = 0; i < n; i++) { const q = free.indexOf(Math.min(...free)); if (!used.has(q)) { used.add(q); D.push({ x: 2, kind: 'con', row: q }); } D.push({ x: free[q]++, kind: 'pic', row: q }); }
  const fits = (jobs) => Math.max(...jobs.map((j) => j.x + 1)); const squeeze = fits(A) * w > 362 ? 362 / (fits(A) * w) : 1;
  g.panel([0, 0, 400, 300], [X - X / squeeze, X + (400 - X) / squeeze, 300, 0], () => { const t = Math.max(at(1), 0); if (at(1) === 0) { [{ kind: 'html' }, ...upto(n).map(() => ({ kind: 'pic' }))].forEach((j, i) => box1(i * 1.4, 44, j.kind, during(at(0), i / 20, (i + 6) / 20))); } else trail(A, 44, t); if (at(2) > 0) trail(B, 96, at(2)); if (at(4) > 0) D.forEach((j) => { const last = fits(D), o = clamp(at(4) * last - j.x); if (o > 0) g.rect(X + j.x * w, 152 + j.row * 11.5, (w - 1.5) * o, 9.5, { c: { con: 'red', html: 'green', pic: 'blue' }[j.kind], fill: 0.85, w: 0 }); }); });
  words(g, at(1) > 0 ? `a new connection each time: ${fits(A)} trips` : '1 HTML file and 12 pictures', X, 34, { o: at(0) }); words(g, `one connection, kept open: ${fits(B)} trips`, X, 86, { o: at(2) }); words(g, `${C} connection${C > 1 ? 's' : ''} at once: ${fits(D)} trips`, X, 142, { o: at(4), c: 'yellow', bold: true });
  if (at(3) > 0) { const s = X + 2 * w * squeeze, e = X + fits(B) * w * squeeze; g.line([[s, 120], [mix(s, e, at(3)), 120]], { c: 'blue', w: 2, o: (1 - at(4)) * at(3) }); g.text('one behind another', [(s + e) / 2, 131], { size: 12, c: 'blue', o: at(3) * (1 - at(4)) }); }
  g.text(`${dp(fits(A) / fits(D))} times\nas fast`, [386, 200], { size: 15, bold: true, align: 'right', c: 'yellow', o: end });
  [['connect', 'red'], ['HTML', 'green'], ['picture', 'blue']].forEach(([s, c], i) => { g.rect(X + i * 82, 278, 11, 11, { c, fill: 0.85, w: 0, o: at(1) }); words(g, s, X + 16 + i * 82, 284, { size: 12, o: at(1) }); }); g.text('time', [386, 284], { size: 12, c: 'soft', align: 'right', o: at(1) });
});

lesson(28, 'One lost packet, three stuck downloads', [
  'Three files travel at once, sharing one connection. Their packets are mixed together, one after another.',
  'Packet 4 is lost. It will be sent again, but the copy arrives much later.',
  'HTTP/2 runs over TCP, and TCP sees only one stream of bytes. It may not pass on anything that comes after a gap.',
  'So packets for all three files are sitting in the receiver, complete and useless, until the copy arrives.',
  'HTTP/3 runs over QUIC, which knows which file each packet is for. Only the file with the gap has to wait.',
  'Choose which packet to lose, and compare when each file is finished.',
], [slide('l', 'lost', 1, 12, 4), slide('d', 'copy at', 13, 26, 20)], (g, at, v) => {
  const end = at(5), lost = (end ? v.l : 4) - 1, D = end ? v.d : 20, S = [0, 1, 2, 0, 1, 2, 0, 2, 1, 0, 1, 2], cols = ['blue', 'yellow', 'pink'], names = ['A', 'B', 'C'], X = (t) => 26 + (t - 1) * 13.3, w = 12, came = S.map((_, i) => (i === lost ? D : i + 1)), tcp = came.map((_, i) => Math.max(...came.slice(0, i + 1))), quic = came.map((_, i) => Math.max(...came.slice(0, i + 1).filter((_, j) => S[j] === S[i])));
  words(g, 'packets arriving', 14, 18, { size: 12, c: 'soft', o: at(0) }); S.forEach((s, i) => { const o = during(at(0), i / 16, (i + 4) / 16), gone = i === lost && at(1) > 0; g.rect(X(i + 1), 28, w, 26, { c: cols[s], fill: gone ? 0.8 * (1 - at(1)) : 0.85, w: gone ? 1.5 : 0, o }); g.text(names[s], [X(i + 1) + w / 2, 41], { size: 12, bold: true, c: gone ? cols[s] : 'back', o }); if (gone) cross(g, [X(i + 1) + w / 2, 41], 9 * at(1), { c: 'red', w: 2.5 }); }); g.rect(X(D), 28, w, 26, { c: cols[S[lost]], fill: 0.85, w: 0, o: during(at(1), 0.5, 1) }); g.text(names[S[lost]], [X(D) + w / 2, 41], { size: 12, bold: true, c: 'back', o: during(at(1), 0.5, 1) }); g.text('the copy', [X(D) + w / 2, 65], { size: 12, c: 'soft', o: during(at(1), 0.5, 1) });
  const lane = (y, times, t, title, held) => { if (t <= 0) return; words(g, title, 14, y - 12, { size: 12, c: 'soft', o: t }); names.forEach((_, s) => g.line([[26, y + 11 + s * 17], [372, y + 11 + s * 17]], { c: 'faint', w: 1, o: t })); S.forEach((s, i) => { const f = during(t, i / 20, (i + 8) / 20), wait = times[i] - came[i], ty = y + 2 + s * 17, before = S.filter((q, j) => q === s && j < i && times[j] === times[i]).length, at0 = X(came[i]), to = X(times[i]) + before * 4; if (wait > 0) g.line([[at0 + w, ty + 8], [mix(at0 + w, to, f), ty + 8]], { c: cols[s], w: 1.5, dash: true, o: 0.7 * Math.max(held, 0.4) }); g.rect(mix(at0, to, f), ty, before ? 3 : wait > 0 ? 3 : w, 15, { c: cols[s], fill: 0.9, w: 0, o: f }); }); names.forEach((nm, s) => { const fin = Math.max(...times.filter((_, i) => S[i] === s)); g.text(`${nm} at ${fin}`, [388, y + 10 + s * 17], { size: 12, align: 'right', c: cols[s], o: Math.max(during(at(4), 0.5, 1), end) * (fin > 22 ? 0 : 1) }); }); };
  lane(98, tcp, at(2), 'HTTP/2: when each packet reaches the browser', at(3)); lane(184, quic, at(4), 'HTTP/3', 1); if (at(3) > 0) g.text(`${tcp.filter((t, i) => t > came[i]).length} packets wait`, [386, 86], { size: 13, bold: true, align: 'right', c: 'red', o: at(3) }); g.text(`${quic.filter((t, i) => t > came[i]).length} ${quic.filter((t, i) => t > came[i]).length === 1 ? 'waits' : 'wait'}`, [386, 172], { size: 13, bold: true, align: 'right', c: 'green', o: at(4) });
  g.line([[26, 250], [372, 250]], { c: 'soft', w: 1.5, o: at(0) }); [1, 5, 10, 15, 20, 25].forEach((t) => g.text(String(t), [X(t) + w / 2, 262], { size: 11, c: 'soft', o: at(0) })); const sum = (ts) => names.map((_, s) => Math.max(...ts.filter((_, i) => S[i] === s))); g.text(`finished at   HTTP/2: ${sum(tcp).join(', ')}   HTTP/3: ${sum(quic).join(', ')}`, [200, 284], { size: 13, c: 'ink', o: end });
});

lesson(29, 'How two strangers agree a secret in public', [
  'Here are the numbers 1 to 22 round a clock. Start at 1. Each step multiplies by 5, and wraps round when it passes 23.',
  ['Follow the steps: 5, then 2, then 10, then 4. The path leaps about with no pattern you can see.', 4],
  'Alice takes a secret number of steps, 6, and tells everyone where she landed: 8.',
  'Bob takes a secret 9 steps and announces 11. A spy hears both, but nobody knows a quick way to work back to the steps.',
  'Now Alice starts from Bob’s 11 and takes her own 6 jumps, multiplying by 11. Bob does the same from Alice’s 8, 9 times.',
  'Both have really gone 6 × 9 steps from 1, only in a different order. So they land on the same number.',
  'Change the secrets. The two always meet. Real clocks have more numbers than there are atoms in the universe.',
], [slide('a', 'Alice', 1, 21, 6), slide('b', 'Bob', 1, 21, 9)], (g, at, v) => {
  const end = at(6), a = end ? v.a : 6, b = end ? v.b : 9, p = 23, pow = (x, k) => { let y = 1; for (let i = 0; i < k; i++) y = (y * x) % p; return y; }, A = pow(5, a), B = pow(5, b), K = pow(B, a), cx = 150, cy = 150, R = 124, at2 = (x, r = R) => { const t = ((x - 1) / 22) * 2 * Math.PI; return [cx + r * Math.sin(t), cy - r * Math.cos(t)]; };
  const path = (m, k) => upto(k + 1).map((i) => pow(m, i)), draw = (m, k, c, t, o = 1) => { const pts = path(m, k).map((x) => at2(x, R - 15)); if (t > 0) { g.line(pts, { c, w: 2, upto: t, o }); const j = Math.min(k - 1, Math.floor(t * k)); if (k > 0 && t < 1) g.dot(mix(pts[j], pts[j + 1], t * k - j), { c, r: 5, o }); } };
  g.circle([cx, cy], R - 15, { c: 'faint', w: 1.5, o: at(0) }); const secret = Math.max(at(5), end);
  draw(5, 5, 'soft', at(1), 1 - at(2)); draw(5, a, 'blue', at(2), at(4) > 0 ? 0.3 * (1 - at(5)) : 1 - 0.7 * at(3)); draw(5, b, 'yellow', at(3), at(4) > 0 ? 0.3 * (1 - at(5)) : 1); draw(B, a, 'blue', Math.max(at(4), end), 0.9); draw(A, b, 'yellow', Math.max(at(4), end), 0.55);
  for (let x = 1; x < p; x++) { const q = at2(x), isA = x === A && at(2) > 0.9, isB = x === B && at(3) > 0.9, isK = x === K && secret > 0.3, walk = at(1) > 0 && at(2) === 0 && path(5, 5).slice(0, 1 + Math.floor(at(1) * 5 + 1e-6)).includes(x); g.dot(q, { c: isK ? 'green' : isA ? 'blue' : isB ? 'yellow' : 'back', r: 11, o: during(at(0), x / 32, (x + 9) / 32) }); g.text(String(x), q, { size: 12, bold: isA || isB || isK, c: isA || isB || isK ? 'back' : walk ? 'ink' : x === 1 ? 'ink' : 'soft', o: during(at(0), x / 32, (x + 9) / 32) }); }
  const y = [60, 84, 122, 146, 190, 212, 240], line = (s, i, c, o, bold) => words(g, s, 288, y[i], { size: i > 3 && bold ? 16 : 13, c, o, bold }); if (at(2) === 0) line('times 5,\nmod 23', 0, 'ink', at(0) * (1 - at(2)));
  line(`Alice: ${a} steps`, 0, 'blue', at(2)); line(`announces ${A}`, 1, 'blue', during(at(2), 0.7, 1)); line(`Bob: ${b} steps`, 2, 'yellow', at(3)); line(`announces ${B}`, 3, 'yellow', during(at(3), 0.7, 1)); line('shared secret', 4, 'green', secret); line(String(K), 5, 'green', secret, true);
  g.text(`${a} × ${b} = ${a * b}`, [288, 244], { size: 13, align: 'left', c: 'soft', o: secret }); g.tex(`5^{${a * b}} \\bmod 23 = ${K}`, [288, 284], { size: 12, align: 'left', c: 'green', o: end }); g.text('steps in all', [288, 262], { size: 12, align: 'left', c: 'soft', o: secret });
});

lesson(31, 'How much data fits in the wire', [
  'Think of a connection as a pipe. Its length is the round trip in time, and its height is how many bits enter each second.',
  'The first bits have travelled a long way before the last ones even go in. While they travel, they fill the pipe.',
  'So the area is how much can be on its way at once: speed times delay. For 100 Mbps and 80 ms, that’s 1 MB.',
  'A sender may only have one window of data unacknowledged. With a window of 256 kB, this is all the pipe ever holds.',
  'It then has to stop and wait for the first ACK. The rest of the pipe runs empty, on a perfectly good link.',
  'Make the pipe longer or thicker, and the same window fills less of it. Find the window that just fills it.',
], [slide('m', 'Mbps', 10, 160, 100, 10), slide('d', 'trip ms', 10, 160, 80, 10), slide('w', 'window kB', 64, 3200, 256, 64)], (g, at, v) => {
  const end = at(5), M = end ? v.m : 100, d = end ? v.d : 80, W = end ? v.w : 256, X = 42, base = 212, kx = 2.1, ky = 1.02, len = d * kx, h = M * ky, bdp = (M * d) / 8, fill = Math.min(1, W / bdp), clock = at(1) * 0.98;
  const w0 = len * at(0); g.rect(X, base - h, w0, h, { c: 'soft', fill: 0.12, w: 2 }); g.arrow([X, base + 12], [X + w0, base + 12], { c: 'soft', w: 1.5 }); g.text(`${d} ms round trip`, [Math.max(X + len / 2, 92), base + 27], { size: 13, o: at(0) }); g.text(`${M}\nMbps`, [22, base - h / 2 < 60 ? 60 : base - h / 2], { size: 12, o: at(0) });
  const upTo = at(2) > 0 ? 1 : clock, full = at(3); const stripes = 16, sw = len / stripes; for (let i = 0; i < stripes; i++) { const x = i / stripes; if (x >= upTo) continue; const keep = full > 0 ? mix(1, x < fill ? clamp((fill - x) * stripes) : 0, full) : 1; if (keep > 0) g.rect(X + x * len, base - h, Math.max(0, sw * keep - (d > 30 ? 1.5 : 0.5)), h, { c: 'blue', fill: 0.35 + 0.4 * ((i % 2) ? 1 : 0.7), w: 0 }); }
  if (at(4) > 0 && fill < 0.98) { const xa = X + fill * len; if ((1 - fill) * len > 60) g.text('empty', [(xa + X + len) / 2, base - h / 2], { size: 14, c: 'red', bold: true, o: at(4) }); g.line([[xa, base - h - 6], [mix(xa, X + len, at(4)), base - h - 6]], { c: 'red', w: 3, o: at(4) }); }
  words(g, `fits in the pipe: ${bdp >= 1000 ? `${dp(bdp / 1000, 2)} MB` : `${Math.round(bdp)} kB`}`, 210, 22, { size: 13, c: 'ink', o: at(2) }); g.text(fill < 1 ? `${comma(bdp - W)} kB more could travel every trip` : 'the pipe is full', [200, 258], { size: 13, c: fill < 1 ? 'red' : 'green', o: end }); words(g, `window: ${comma(W)} kB`, 42, 22, { size: 13, c: 'blue', o: at(3) }); g.text(`speed reached: ${dp(Math.min(M, (W * 8) / d), 1)} Mbps, ${Math.round(fill * 100)}% of the link`, [200, 278], { size: 14, bold: true, c: fill === 1 ? 'green' : 'yellow', o: at(4) }); g.text('100 Mbps for 0.08 s is 8 Mb, or 1 MB', [200, 258], { size: 12, c: 'soft', o: at(2) * (1 - at(3)) });
});

lesson(32, 'Why a line at 90% feels broken', [
  'A router sends about one packet a millisecond. Packets come at random, half as often as it could cope with. This is its queue.',
  ['Now they come at 80% of what it can send. There’s still room to spare, and yet a queue builds up, again and again.', 4],
  'The trouble is luck. When a few arrive together they have to wait, and only the spare capacity can clear them away.',
  'Less spare capacity means every cluster takes longer to clear. This curve is the average time spent at each load.',
  'From 50% to 80%, the time goes from 2 ms to 5 ms. At 95% it is 20 ms. The last few percent cost the most.',
  'Slide the load towards 100% and watch the queue stop clearing at all.',
], [slide('l', 'load', 0.05, 0.98, 0.8, 0.01, (x) => `${Math.round(x * 100)}%`)], (g, at, v) => {
  const end = at(5), L = end ? v.l : mix(0.5, 0.8, at(1)), T = 160, r = seeded(81), X = 36, W = 340, base = 128, ev = []; let t = 0, free = 0; for (let i = 0; i < 170; i++) { t += -Math.log(r() + 1e-9) / L; const s = -Math.log(r() + 1e-9); if (t > T) break; const go = Math.max(t, free); free = go + s; ev.push([t, 1], [free, -1]); } ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const lim = T * at(0), pts = [[0, 0]]; let n = 0, most = 0; for (const [x, d] of ev) { if (x > lim) break; pts.push([x, n]); n += d; most = Math.max(most, n); pts.push([x, n]); } pts.push([lim, n]); const sy = Math.min(7, 100 / Math.max(most, 1)), px = pts.map(([x, y]) => [X + (x * W) / T, base - y * sy]);
  g.poly([...px, [X + (lim * W) / T, base], [X, base]], { c: 'blue', fill: 0.45, w: 0, o: at(0) }); g.line(px, { c: 'blue', w: 1.5, o: at(0) }); g.line([[X, base], [X + W, base]], { c: 'soft', w: 1.5, o: at(0) }); words(g, 'packets in the router', X, 14, { size: 12, c: 'blue', o: at(0) }); g.text(`load ${Math.round(L * 100)}%`, [376, 14], { size: 14, bold: true, align: 'right', c: 'yellow', o: at(0) }); g.text('time', [376, 139], { size: 12, c: 'soft', align: 'right', o: at(0) }); g.text(`most at once: ${most}`, [X, 139], { size: 12, align: 'left', o: at(1) });
  if (at(2) > 0 && at(3) < 1) { const runs = []; let from = 0; for (let i = 1; i < pts.length; i++) { if (pts[i][1] === 0 && pts[i - 1][1] > 0) runs.push([from, pts[i][0]]); if (pts[i][1] > 0 && pts[i - 1][1] === 0) from = pts[i][0]; } if (pts.at(-1)[1] > 0) runs.push([from, T]); runs.filter(([a, b]) => b - a > 8).forEach(([a, b]) => { const p = X + (a * W) / T, q = X + (b * W) / T; g.line([[p, base + 24], [mix(p, q, at(2)), base + 24]], { c: 'red', w: 4, o: 1 - at(3) }); }); g.text('red: how long each busy spell takes to clear', [200, base + 42], { size: 12, c: 'red', o: at(2) * (1 - at(3)) }); }
  g.panel([X, 158, W, 112], [0, 1, 0, 42], () => { const f = (x) => 1 / (1 - x); g.line([[0, 0], [1, 0]], { c: 'soft', w: 2, o: at(3) }); g.line([[0, 0], [0, 42]], { c: 'soft', w: 2, o: at(3) }); g.plot(f, 0, 0.9765, { c: 'yellow', upto: at(3) }); g.line([[1, 0], [1, 42]], { c: 'red', w: 2, dash: true, o: at(3) }); const m = Math.max(at(4), end); [[0.5, 2], [0.8, 5], [0.95, 20]].forEach(([x, y], i) => { const o = during(at(4), i / 4, (i + 2) / 4) * (1 - end); g.line([[x, 0], [x, y]], { c: 'ink', w: 1.5, dash: true, o }); g.dot([x, y], { c: 'ink', r: 4, o }); g.text(`${y} ms`, [x, y], { size: 13, bold: true, dx: -8, dy: -10, align: 'right', o }); }); if (end) { g.line([[L, 0], [L, Math.min(f(L), 41)]], { c: 'ink', w: 1.5, dash: true, o: end }); g.dot([L, Math.min(f(L), 41)], { c: 'ink', r: 5, o: end }); } });
  words(g, 'average time, ms', X + 8, 166, { size: 12, c: 'yellow', o: at(3) }); g.text('load', [200, 282], { size: 12, c: 'soft', o: at(3) }); g.text('100%', [376, 282], { size: 12, c: 'red', align: 'right', o: at(3) }); g.text('0', [X, 282], { size: 12, c: 'soft', o: at(3) }); g.text(`on average ${dp(1 / (1 - L))} ms`, [X + 8, 188], { size: 15, bold: true, align: 'left', o: end });
});

lesson(33, 'How to limit a rate but forgive a burst', [
  'A customer has paid for a steady rate. But real traffic comes in bursts. Should a short burst be punished?',
  'Give the customer a bucket. Tokens drip in at the agreed rate, and when the bucket is full the extra is lost.',
  'Each packet has to take a token as it passes. A burst runs through on the tokens that were saved up.',
  'If the burst goes on too long, the bucket runs dry. From then on, packets only pass as fast as tokens drip in.',
  'So two numbers describe the deal. The drip rate limits the average, and the size of the bucket limits the burst.',
  'Change each one. Find a bucket just deep enough to let every packet through.',
], [slide('r', 'drip rate', 0.1, 1.5, 0.4, 0.05), slide('b', 'bucket', 1, 16, 6)], (g, at, v) => {
  const end = at(5), R = end ? v.r : 0.4, B = end ? v.b : 6, T = 60, X = 96, k = 288 / T, times = [4, 9, 14, 17, 17.8, 18.6, 19.4, 26, 32, 38, 38.7, 39.4, 40.1, 40.8, 41.5, 42.2, 42.9, 43.6, 44.3, 45, 45.7, 54], base = 196, sy = 6.2, pts = [[0, B]], res = []; let lv = B, t = 0;
  for (const s of times) { const full = (B - lv) / R; if (full < s - t) pts.push([t + full, B]); lv = Math.min(B, lv + (s - t) * R); pts.push([s, lv]); const ok = lv >= 1 - 1e-9; if (ok) { lv -= 1; pts.push([s, lv]); } res.push([s, ok]); t = s; } pts.push([T, Math.min(B, lv + (T - t) * R)]);
  const clock = end ? T : at(1) * 0 + at(2) * 30 + at(3) * 30, show = Math.max(at(1), end); words(g, 'packets', 12, 50, { size: 12, c: 'soft', o: at(0) }); times.forEach((s, i) => { const o = during(at(0), i / 30, (i + 8) / 30), seen = s <= clock, ok = res[i][1]; const c = !seen ? 'soft' : ok ? 'green' : 'red'; g.rect(X + s * k - 1.4, ok || !seen ? 40 : 40, 2.8, 22, { c, fill: 0.95, w: 0, o }); if (seen && !ok) g.line([[X + s * k - 2.5, 70], [X + s * k + 2.5, 76]], { c: 'red', w: 2 }); });
  g.line([[X, 62], [X + T * k, 62]], { c: 'soft', w: 1, o: at(0) }); g.text('time', [X + T * k, 28], { size: 12, c: 'soft', align: 'right', o: at(0) });
  const now = (() => { let y = pts[0][1]; for (let i = 1; i < pts.length; i++) { if (pts[i][0] > clock) { const [a, b] = [pts[i - 1], pts[i]]; return b[0] === a[0] ? b[1] : a[1] + ((b[1] - a[1]) * (clock - a[0])) / (b[0] - a[0]); } y = pts[i][1]; } return y; })(), lvl = clock === 0 ? B * at(1) : now;
  g.line([[20, base - B * sy], [20, base], [66, base], [66, base - B * sy]], { c: 'ink', w: 2.5, o: show }); g.rect(22, base - lvl * sy, 42, lvl * sy, { c: 'yellow', fill: 0.7, w: 0, o: show }); const drop = (at(1) * 3 + at(2) * 4 + at(3) * 4 + end * 3) % 1; g.dot([43, mix(base - B * sy - 22, base - Math.max(lvl, 0.5) * sy, drop)], { c: 'yellow', r: 3.5, o: show }); g.text('tokens', [43, base + 14], { size: 12, c: 'yellow', o: show });
  if (clock > 0) { const cut = pts.filter((p) => p[0] <= clock); cut.push([clock, now]); const px = cut.map(([x, y]) => [X + x * k, base - y * sy]); g.poly([...px, [X + clock * k, base], [X, base]], { c: 'yellow', fill: 0.2, w: 0 }); g.line(px, { c: 'yellow', w: 2 }); g.line([[X, base], [X + T * k, base]], { c: 'soft', w: 1.5 }); } g.line([[X, base - B * sy], [X + T * k * Math.max(at(4), end), base - B * sy]], { c: 'ink', w: 1.5, dash: true, o: at(4) }); words(g, 'dashed line: a full bucket', X, base + 14, { size: 12, o: at(4) });
  const out = res.filter((x) => x[0] <= clock && !x[1]).length, ins = res.filter((x) => x[0] <= clock && x[1]).length; g.text(`${ins} passed`, [X + 40, 244], { size: 16, bold: true, c: 'green', o: at(2) }); g.text(`${out} dropped`, [X + 150, 244], { size: 16, bold: true, c: out ? 'red' : 'soft', o: at(2) }); g.text(`${dp(R, 2)} tokens a second, room for ${B}`, [200, 278], { size: 13, c: 'soft', o: Math.max(at(4), end) }); g.text(out ? '' : 'every packet gets through', [386, 100], { size: 12, c: 'green', align: 'right', o: end * (B < 11 ? 1 : 0) });
});

lesson(34, 'Why a small cache does so much', [
  'Here are 60 files on a website, sorted by how often people ask for them. A few are wanted by nearly everybody.',
  'The origin server is far away: 100 ms. So keep copies of some files in a cache close by, 10 ms away.',
  'A cache can’t hold everything. Give it room for just the top 6 files, a tenth of them.',
  'Slide those bars together with the rest. A tenth of the files answers about half of all the requests.',
  'Making it bigger keeps helping, but by less each time. The files at the far end are hardly ever asked for.',
  'Change how lopsided the demand is. If every file were equally popular, a cache would hardly be worth having.',
], [slide('c', 'cached files', 0, 60, 6), slide('s', 'lopsided', 0, 1.6, 1, 0.1)], (g, at, v) => {
  const end = at(5), s = end ? v.s : 1, C = end ? v.c : Math.round(mix(6, 20, at(4))), N = 60, wt = upto(N).map((i) => (i + 1) ** -s), sum = total(wt), hit = total(wt.slice(0, C)) / sum, X = 24, bw = 5.8, base = 140, H = 112, on = at(2);
  wt.forEach((w, i) => { const o = during(at(0), i / 90, (i + 30) / 90), h = H * w, inC = i < C; g.rect(X + i * bw, base - h * o, bw - 1, h * o, { c: inC && on > 0 ? 'green' : 'blue', fill: inC && on > 0 ? 0.6 + 0.35 * on : 0.6, w: 0, o: o }); }); g.line([[X, base], [X + N * bw, base]], { c: 'soft', w: 1.5, o: at(0) }); words(g, 'requests for each file', X + 90, 24, { size: 12, c: 'blue', o: at(0) }); g.text('most wanted', [X, 153], { size: 12, c: 'soft', align: 'left', o: at(0) }); g.text('least wanted', [X + N * bw, 153], { size: 12, c: 'soft', align: 'right', o: at(0) });
  if (on > 0 && C) { g.line([[X, base + 4], [X + C * bw * on, base + 4]], { c: 'green', w: 4 }); }
  const net = at(1) * (1 - at(3)); g.node('you', [60, 214], { r: 18, c: 'ink', size: 12, o: net }); box(g, [180, 214], 56, 30, 'cache', { c: 'green', o: net }); box(g, [340, 214], 56, 30, 'origin', { c: 'blue', o: net }); g.line([[80, 214], [150, 214]], { c: 'green', w: 3, o: net }); g.line([[210, 214], [310, 214]], { c: 'blue', w: 3, o: net }); g.text('10 ms', [115, 202], { size: 12, c: 'green', o: net }); g.text('100 ms more', [260, 202], { size: 12, c: 'blue', o: net });
  const j = at(3); if (j > 0) { const y = 188, W = 348; let x = X; wt.forEach((w, i) => { const wd = (W * w) / sum, h = H * w; g.rect(mix(X + i * bw, x, j), mix(base - h, y, j), mix(bw - 1, wd, j), mix(h, 30, j), { c: i < C ? 'green' : 'blue', fill: 0.85 * j, w: 0 }); x += wd; }); g.line([[X + W * hit, y - 5], [X + W * hit, y + 35]], { c: 'ink', w: 2.5, o: j }); words(g, 'all the requests, side by side', X, 178, { size: 12, c: 'soft', o: j }); g.text(`${Math.round(hit * 100)}% answered nearby`, [X, 236], { size: 15, bold: true, align: 'left', c: 'green', o: j }); g.text(`${C} of 60 files kept`, [372, 236], { size: 13, align: 'right', c: 'soft', o: j }); }
  g.text('with no cache: 110 ms', [200, 288], { size: 13, c: 'soft', o: end }); g.text(`average wait ${Math.round(10 + (1 - hit) * 100)} ms`, [200, 268], { size: 16, bold: true, c: 'yellow', o: at(4) });
});

lesson(35, 'How to add a server without moving everything', [
  'Sixty items are shared among 4 servers by a simple rule: number each item, and take the remainder after dividing by 4.',
  'Now add a fifth server, so divide by 5. Look how many items change colour. Every one that does has to be moved.',
  'Start again. Put the servers on the ring as well. Each item belongs to the first server clockwise from it.',
  'Add the fifth server to the ring. It takes only the items just before it. Nobody else notices.',
  'But the shares are uneven, because one position each is a matter of luck. So give every server many positions.',
  'Raise the number of positions and see the shares level out. Take servers away or add them, and see how little moves.',
], [slide('m', 'positions', 1, 40, 12), slide('n', 'servers', 2, 6, 5)], (g, at, v) => {
  const end = at(5), K = 60, cols = ['blue', 'yellow', 'pink', 'green', 'red', 'ink'], names = 'ABCDEF', r = seeded(3), keys = upto(K).map((i) => ({ a: (i + 0.15 + r() * 0.7) / K, id: Math.floor(r() * 9973) })), spot = (s, j) => { let h = (s * 7919 + j * 104729 + 12) >>> 0; h = Math.imul(h ^ (h >>> 13), 1540483477) >>> 0; h = Math.imul(h ^ (h >>> 15), 2654435761) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32; }, first = [0.1, 0.44, 0.63, 0.93, 0.31];
  const ring = (n, m) => upto(n).flatMap((s) => upto(m).map((j) => ({ s, a: m === 1 && s < 5 ? first[s] : spot(s, j) }))).sort((a, b) => a.a - b.a), owner = (a, R) => (R.find((q) => q.a >= a) ?? R[0]).s; const cx = 146, cy = 152, P = (a, rad) => [cx + rad * Math.sin(2 * Math.PI * a), cy - rad * Math.cos(2 * Math.PI * a)];
  const M = end ? v.m : at(4) > 0.4 ? 12 : 1, n = end ? v.n : at(3) > 0.4 ? 5 : 4, onRing = at(2) > 0, R = ring(n, M), was = onRing ? (at(3) > 0 && at(4) === 0 ? ring(4, 1) : end ? ring(n - 1, M) : null) : null; let moved = 0; const share = upto(6).map(() => 0);
  g.circle([cx, cy], 116, { c: 'soft', w: 1.5, o: Math.max(at(0) * 0.4, at(2)) }); keys.forEach((k, i) => { let s, o = during(at(0), i / 80, (i + 20) / 80), mv = false; if (!onRing) { const a = k.id % 4, b = k.id % 5; s = at(1) > i / K ? b : a; mv = at(1) > i / K && a !== b; } else { s = owner(k.a, R); if (was) mv = owner(k.a, was) !== s; } moved += mv; share[s]++; const p = P(k.a, 100); g.dot(p, { c: cols[s], r: 5, o }); if (mv) g.dot(p, { c: 'ink', r: 8, ring: true, w: 1.5, o }); });
  if (onRing) R.forEach((q, i) => { const p = P(q.a, 116), o = during(at(2), 0, 0.6) * (q.s === 4 && !end && at(4) === 0 ? during(at(3), 0.3, 0.8) : 1); if (M < 5) g.node(names[q.s], p, { r: 12, c: cols[q.s], o, size: 13 }); else g.line([P(q.a, 110), P(q.a, 123)], { c: cols[q.s], w: 4, o }); }); if (at(2) > 0 && at(3) === 0) { const k = keys[8], to = R.find((q) => q.a >= k.a); g.circle([cx, cy], 86, { c: 'ink', w: 2, from: 360 * k.a - 90, to: mix(360 * k.a - 90, 360 * to.a - 90, during(at(2), 0.5, 1)), o: during(at(2), 0.5, 0.7) }); }
  const cnt = !onRing ? (at(1) > 0 ? 5 : 4) : n; words(g, 'items on each', 290, 40, { size: 12, c: 'soft', o: at(0) }); upto(cnt).forEach((s) => { const y = 54 + s * 24, o = at(0); words(g, names[s], 290, y + 9, { bold: true, c: cols[s], o }); g.rect(306, y, share[s] * 2.6, 17, { c: cols[s], fill: 0.8, w: 0, o }); g.text(String(share[s]), [312 + share[s] * 2.6, y + 9], { size: 12, align: 'left', o }); });
  g.text(`${moved} moved`, [290, 226], { size: 18, bold: true, align: 'left', c: moved > 20 ? 'red' : 'green', o: onRing ? (end ? end : at(3) * (1 - at(4))) : at(1) }); g.text(end ? `when ${names[n - 1]} joined` : '(ringed in white)', [290, 246], { size: 12, align: 'left', c: 'soft', o: onRing ? (end ? end : at(3) * (1 - at(4))) : at(1) }); g.text(`${M} positions each`, [cx, cy], { size: 13, c: 'soft', o: Math.max(at(4), end) });
});

lesson(36, 'How a network can be stolen', [
  'Network O owns a block of addresses and announces it. The news spreads from neighbour to neighbour, and traffic flows back.',
  'Now X announces the very same block. Nothing in BGP itself asks for proof.',
  'Each network simply takes the shorter path. Those nearer to X now send O’s traffic to X.',
  'X can do worse, by announcing half of the block. Routers prefer the more specific prefix, however far away it is.',
  'So for that half, everyone is fooled. This has really happened, usually by mistake.',
  'Signed records say who may announce what. A network that checks them ignores X, and doesn’t pass the lie on. Add checkers.',
], [slide('k', 'checkers', 0, 9, 0), slide('h', 'X claims', 0, 2, 2, 1, (x) => ['nothing', 'same', 'half'][x])], (g, at, v) => {
  const end = at(5), P = [[34, 150], [92, 82], [92, 218], [158, 150], [168, 52], [168, 248], [236, 104], [236, 200], [300, 150], [366, 150], [306, 60]], E = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 3], [2, 5], [3, 6], [3, 7], [4, 6], [5, 7], [6, 8], [7, 8], [8, 9], [6, 10], [8, 10]], O = 0, X = 9, order = [8, 6, 3, 7, 1, 2, 4, 5, 10], ck = new Set(end ? order.slice(0, v.k) : []), kind = end ? v.h : at(3) > 0 ? 2 : at(1) > 0 ? 1 : 0, near = (x) => E.filter((e) => e.includes(x)).map((e) => (e[0] === x ? e[1] : e[0]));
  const flood = (src, block) => { const d = P.map(() => 99), q = [src]; d[src] = 0; for (const x of q) for (const y of near(x)) if (d[y] === 99 && !block.has(y) && y !== (src === O ? X : O)) { d[y] = d[x] + 1; q.push(y); } return d; }; const dO = flood(O, new Set()), dX = flood(X, ck);
  const fool = P.map((_, i) => i !== O && i !== X && kind > 0 && dX[i] < 99 && (kind === 2 || dX[i] < dO[i])), wave = end ? 20 * end : kind === 2 ? at(3) * 1.2 + at(4) * 6 : kind === 1 ? at(2) * 7 : 0, t0 = at(0) * 7;
  E.forEach(([a, b]) => { g.line([P[a], P[b]], { c: 'soft', w: 1.5, o: 0.6 * at(0) }); }); P.forEach((p, i) => { if (i === O || i === X) return; const bad = fool[i] && wave >= dX[i], d = bad ? dX : dO, up = near(i).find((y) => d[y] === d[i] - 1); const lit = bad || t0 >= dO[i]; if (up !== undefined && lit) { const L = Math.hypot(P[up][0] - p[0], P[up][1] - p[1]); g.arrow(mix(p, P[up], 15 / L), mix(p, P[up], 0.5), { c: bad ? 'red' : 'blue', w: 3 }); } });
  if (at(1) > 0) g.circle(P[X], 17 + 12 * during(at(1), 0, 1), { c: 'red', w: 2, o: at(2) > 0 ? 0 : 1 }); P.forEach((p, i) => { const bad = fool[i] && wave >= dX[i], lit = t0 >= dO[i]; g.node(i === O ? 'O' : i === X ? 'X' : '', p, { r: i === O || i === X ? 16 : 13, c: i === X ? (at(1) > 0 ? 'red' : 'soft') : i === O ? 'blue' : bad ? 'red' : lit ? 'blue' : 'soft', o: at(0) }); if (bad) g.text('X', p, { size: 13, bold: true, c: 'back' }); else if (i !== O && i !== X && lit) g.text('O', p, { size: 13, bold: true, c: 'back' }); if (ck.has(i)) g.dot(p, { c: 'green', r: 18, ring: true, w: 3, o: end }); });
  g.text('owns 203.0.113.0/24', [14, 20], { size: 13, c: 'blue', align: 'left', o: at(0) }); g.text(kind === 2 ? 'claims 203.0.113.0/25' : 'claims 203.0.113.0/24', [386, 20], { size: 13, c: 'red', align: 'right', o: kind ? Math.max(at(1), end) : 0 }); const n = fool.filter((b, i) => b && wave >= dX[i]).length; g.text(`${n} of 9 send ${kind === 2 ? 'that half' : 'it'} to X`, [200, 284], { size: 15, bold: true, c: n ? 'red' : 'green', o: at(1) }); g.text('green ring: checks records', [386, 244], { size: 12, c: 'green', align: 'right', o: end });
});

lesson(37, 'Why the shortest path isn’t always the best', [
  'Traffic from A to B can go two ways: a short path, and a long one round the south. Each link can carry 100.',
  'Ordinary routing sends everything the shortest way. With 80 units of traffic, that works well.',
  'Traffic grows to 140. The short path is overloaded and drops what it can’t carry, while the long one lies empty.',
  'Raising the cost of the short path doesn’t help. All the traffic just jumps across, and now the other one overflows.',
  'What’s needed is a split. A labelled tunnel can be given its own route, so some traffic is steered round the long way.',
  'Set the traffic and the split. What is the most that can get through, and which splits allow it?',
], [slide('d', 'traffic', 20, 240, 140, 10), slide('s', 'long way', 0, 1, 0.4, 0.05, (x) => `${Math.round(x * 100)}%`)], (g, at, v) => {
  const end = at(5), d = end ? v.d : mix(80, 140, at(2)), s = end ? v.s : at(4) > 0 ? mix(1, 0.4, at(4)) : at(3), up = d * (1 - s), lo = d * s, A = [40, 118], B = [360, 118], top = [A, [120, 60], [280, 60], B], bot = [A, [100, 186], [200, 216], [300, 186], B], w = (x) => (Math.min(x, 100) * 22) / 100;
  const tube = (pts, x, o) => { g.line(pts, { c: 'faint', w: 24, o }); if (x > 0.5) g.line(pts, { c: x > 100.5 ? 'red' : 'blue', w: Math.max(1.5, w(x)), o: o * 0.85, upto: at(1) }); }; tube(top, up, at(0)); tube(bot, lo, at(0)); [...top.slice(1, 3), ...bot.slice(1, 4)].forEach((p) => g.dot(p, { c: 'soft', r: 9, o: at(0) }));
  const flow = (pts, x, seed) => { if (x < 1 || at(1) === 0) return; const phase = (at(1) + at(2) + at(3) + at(4) + end) * 1.7; upto(5).forEach((i) => g.dot(along(pts, (i / 5 + phase + seed) % 1), { c: 'back', r: 2.5, o: 0.9 })); }; flow(top, up, 0); flow(bot, lo, 0.1); g.node('A', A, { r: 17, c: 'green', o: at(0) }); g.node('B', B, { r: 17, c: 'green', o: at(0) });
  const lab = (x, p, o) => g.text(`${Math.round(x)} of 100`, p, { size: 15, bold: true, c: x > 100.5 ? 'red' : 'ink', o }); lab(up, [200, 32], at(1)); lab(lo, [200, 246], at(1)); g.text('short', [200, 86], { size: 12, c: 'soft', o: at(0) }); g.text('long', [200, 190], { size: 12, c: 'soft', o: at(0) });
  const lost = Math.max(0, up - 100) + Math.max(0, lo - 100); g.text(`${Math.round(d)} sent`, [200, 128], { size: 15, bold: true, c: 'yellow', o: at(1) }); g.text(lost > 0.5 ? `${Math.round(lost)} lost` : 'nothing lost', [200, 150], { size: 15, bold: true, c: lost > 0.5 ? 'red' : 'green', o: at(1) }); g.text(d > 200 ? 'more than both paths together can carry' : s === 0 || s === 1 ? 'only one path in use' : 'both paths in use', [200, 280], { size: 13, c: 'soft', o: end });
});

lesson(38, 'How a network learns to handle a flow', [
  'Here the switches hold no plan of their own. One controller sees the whole network and decides for all of them.',
  'The first packet of a conversation reaches switch 1. No rule matches it, so the switch asks the controller.',
  'The controller works out the path, and writes a rule into both switches. Then the packet goes on.',
  'The next packets match the rule, so they go straight through at full speed. The controller never sees them.',
  'A rule that goes unused is dropped after a while, to save room. The next packet then has to ask all over again.',
  'Change the time between packets and how long a rule lasts. When does the controller get flooded with questions?',
], [slide('g', 'gap s', 1, 30, 4), slide('t', 'rule lasts s', 1, 30, 10)], (g, at, v) => {
  const end = at(5), gap = end ? v.g : 4, keep = end ? v.t : 10, A = [30, 150], S1 = [130, 150], S2 = [270, 150], B = [370, 150], C = [200, 40], rule = Math.max(during(at(2), 0.3, 0.7), end);
  [[A, S1], [S1, S2], [S2, B]].forEach((l) => g.line(l, { c: 'soft', w: 2.5, o: at(0) })); [[C, S1], [C, S2]].forEach((l) => g.line(l, { c: 'soft', w: 1.5, dash: true, o: at(0) * 0.8 })); g.node('A', A, { c: 'blue', o: at(0) }); g.node('B', B, { c: 'blue', o: at(0) }); const solid = (p, w, s, c) => { g.rect(p[0] - w / 2, p[1] - 14, w, 28, { c: 'back', fill: 1, w: 0, o: at(0) }); box(g, p, w, 28, s, { c, o: at(0), size: 13 }); }; solid(S1, 62, 'switch 1', 'green'); solid(S2, 62, 'switch 2', 'green'); solid(C, 82, 'controller', 'yellow');
  const gone = at(4) * (1 - end); [S1, S2].forEach((p) => box(g, [p[0], p[1] + 28], 84, 20, 'to B: next', { c: 'yellow', o: rule * (1 - gone * 0.8), size: 12, fill: 0.15 }));
  if (at(1) > 0 && at(2) === 0) { fly(g, [A, S1], during(at(1), 0, 0.45), '1', { w: 18 }); if (at(1) > 0.45) fly(g, [S1, C], 0.12 + 0.6 * during(at(1), 0.45, 1), 'where?', { w: 48 }); } if (at(2) > 0 && at(3) === 0) { const t = at(2); [S1, S2].forEach((p) => fly(g, [C, p], during(t, 0, 0.45), 'rule', { w: 34 })); fly(g, [S1, S2, B], 0.9 * during(t, 0.5, 1), '1', { w: 18, c: 'blue' }); } if (at(3) > 0 && at(4) === 0) upto(4).forEach((i) => fly(g, [A, B], clamp(at(3) * 1.6 - i * 0.24 - 0.05), String(i + 2), { w: 18, c: 'blue' })); if (at(4) > 0 && !end) { fly(g, [A, S1], during(at(4), 0.4, 0.65), '6', { w: 18 }); if (at(4) > 0.65) fly(g, [S1, C], 0.12 + 0.6 * during(at(4), 0.65, 1), 'where?', { w: 48 }); }
  const X = 26, k = 348 / 90, n = Math.min(24, Math.floor(88 / gap) + 1); let asks = 0; if (end) { let until = -1; upto(n).forEach((i) => { const t = i * gap, ask = t >= until; asks += ask; g.rect(X + t * k, 226, Math.min(keep, 90 - t) * k * end, 9, { c: 'green', fill: 0.35, w: 0 }); until = t + keep; }); upto(n).forEach((i) => { const t = i * gap, ask = i === 0 || gap >= keep; g.rect(X + t * k, 212, 3, 23, { c: ask ? 'red' : 'blue', fill: 1, w: 0, o: end }); }); } g.line([[X, 236], [X + 348, 236]], { c: 'soft', w: 1.5, o: end }); words(g, 'packets over 90 s. Green: rule in place. Red: had to ask', X, 249, { size: 12, c: 'soft', o: end }); g.text(`${asks} of ${n} packets asked the controller`, [200, 278], { size: 15, bold: true, c: asks > 1 ? 'red' : 'green', o: end });
  g.text('rule dropped', [200, 200], { size: 13, c: 'red', o: during(at(4), 0, 0.4) * (1 - end) });
});

lesson(39, 'One copy per link is enough', [
  'A live match is sent from S. Eight viewers sit at the edge of the network, joined to it by a tree of links.',
  'The simple way sends each viewer a private copy. A line’s thickness shows how many copies of the match it carries.',
  'Look at the first link. All eight copies cross it, and they’re all the same.',
  'Multicast sends one copy down each link. A router makes more copies only where the paths divide.',
  'Now no link ever carries the match twice. The source sends it once, however many people are watching.',
  'Add and remove viewers. Compare how much the links carry. Branches with nobody watching are cut off.',
], [slide('n', 'viewers', 0, 8, 8)], (g, at, v) => {
  const end = at(5), n = end ? v.n : 8, join = [0, 7, 3, 5, 1, 6, 2, 4], on = new Set(join.slice(0, n)), S = [200, 26], R = [200, 80], mid = [[110, 136], [290, 136]], low = [[64, 192], [156, 192], [244, 192], [336, 192]], V = upto(8).map((i) => [40 + i * 45.7, 246]), cnt = (from, len) => upto(len).filter((i) => on.has(from + i)).length, m = Math.max(at(3), end);
  const links = [[S, R, cnt(0, 8)], ...mid.map((p, i) => [R, p, cnt(i * 4, 4)]), ...low.map((p, i) => [mid[i >> 1], p, cnt(i * 2, 2)]), ...V.map((p, i) => [low[i >> 1], p, cnt(i, 1)])]; let uni = 0, multi = 0;
  links.forEach(([a, b, c], i) => { uni += c; multi += c > 0; const lay = i === 0 ? 0 : i < 3 ? 1 : i < 7 ? 2 : 3, u = during(at(1), lay / 5, (lay + 2) / 5), copies = mix(c, c > 0 ? 1 : 0, m); g.line([a, b], { c: 'soft', w: 1.5, o: 0.6 * during(at(0), lay / 6, 0.5 + lay / 6) }); if (copies > 0) g.line([a, b], { c: m > 0.5 ? 'green' : 'yellow', w: 2.6 * copies, upto: u, o: 0.85 }); if (at(1) > 0 && m < 1 && lay < 3) { const p = mix(a, b, 0.5); g.text(`×${c}`, p, { size: 13, bold: true, dx: lay === 0 ? 40 : b[0] < a[0] ? -18 : 18, dy: lay === 0 ? 0 : -9, o: at(1) * (1 - m) }); } });
  if (at(2) > 0 && at(3) < 1) g.circle([200, 53], 25 * at(2), { c: 'red', w: 2.5, o: 1 - at(3) }); const w = at(4); if (w > 0 && !end) links.forEach(([a, b], i) => { const lay = i === 0 ? 0 : i < 3 ? 1 : i < 7 ? 2 : 3; fly(g, [a, b], w * 4 - lay, '', { c: 'yellow', w: 12, t: 9 }); });
  g.node('S', S, { r: 15, c: 'blue', o: at(0) }); [R, ...mid, ...low].forEach((p) => g.dot(p, { c: 'soft', r: 8, o: at(0) })); V.forEach((p, i) => g.node(on.has(i) ? '▶' : '', p, { r: 11, c: on.has(i) ? 'blue' : 'faint', size: 11, o: during(at(0), 0.5, 1) }));
  g.text(uni ? `${Math.round(100 - (100 * multi) / uni)}% less\nto carry` : 'nobody is\nwatching', [330, 48], { size: 15, bold: true, c: 'green', o: end });
  const o = Math.max(at(1), end); g.text(`a copy each: ${uni} link loads`, [18, 282], { size: 14, bold: true, align: 'left', c: 'yellow', o }); g.text(`multicast: ${multi}`, [382, 282], { size: 14, bold: true, align: 'right', c: 'green', o: m });
});

lesson(40, 'Why a packet no longer fits through a tunnel', [
  'Your laptop makes packets of up to 1,500 bytes, because that’s exactly what each link will take.',
  'A tunnel seals the whole packet, addresses and all, inside a new one. Nobody on the way can see where it’s really going.',
  'But the wrapping takes room: a new IP header, a UDP header and WireGuard’s own 32 bytes. That adds 60.',
  'A full packet now needs 1,560 bytes. It doesn’t fit, so it’s cut up or thrown away.',
  'So the laptop is told to make smaller packets: at most 1,440 bytes. Wrapped up, they just fit.',
  'Put a tunnel inside a tunnel, and there’s less room again. Find the largest packet that fits each time.',
], [slide('p', 'packet', 1200, 1500, 1440, 10), slide('t', 'tunnels', 0, 3, 1)], (g, at, v) => {
  const end = at(5), p = end ? v.p : mix(1500, 1440, at(4)), n = end ? v.t : at(1), X = 34, k = 0.2, gate = X + 1500 * k, y = 128, all = p + 60 * n, fits = all <= 1500.5;
  const slideIn = mix(-40, 0, at(0)); g.line([[gate, 72], [gate, 206]], { c: 'ink', w: 3, o: at(0) }); g.text('1,500 bytes', [gate, 58], { size: 13, bold: true, o: at(0) }); g.text('link limit', [gate, 40], { size: 12, c: 'soft', o: at(0) });
  let x = X; const layers = Math.ceil(n); for (let i = 0; i < layers; i++) { const f = clamp(n - i), parts = [[20, 'green', 'IP'], [8, 'pink', 'UDP'], [32, 'yellow', 'WG']]; for (const [b, c] of parts) { g.rect(x, y - 30 * 1, Math.max(0.5, b * k * f - 0.7), 60, { c, fill: 0.95, w: 0, o: f }); x += b * k * f; } }
  g.rect(x, y - 24, 20 * k, 48, { c: 'green', fill: 0.95, w: 0, o: at(0) }); g.rect(x + 20 * k, y - 24, (p - 20) * k + slideIn, 48, { c: 'blue', fill: 0.55, w: 0, o: at(0) }); g.text(`your packet: ${comma(p)} bytes`, [x + (p * k) / 2, y - 7], { size: 14, bold: true, o: during(at(0), 0.5, 1) }); g.text('to the office, 10.0.0.9', [x + (p * k) / 2, y + 11], { size: 12, o: during(at(0), 0.5, 1) });
  const seal = during(at(1), 0.3, 1) * (1 - end); if (seal > 0) g.rect(x - 1.5, y - 30, p * k + 3, 60, { c: 'yellow', fill: 0.12 + 0.2 * seal, w: 2.5, o: seal }); g.text('sealed: seen from outside, it only goes to the VPN server', [200, 226], { size: 12, c: 'yellow', o: at(1) * (1 - at(2)) });
  const lg = at(2) * (1 - end), z = [40, 100, 160]; if (lg > 0) { [[20, 'green', 'IP 20'], [8, 'pink', 'UDP 8'], [32, 'yellow', 'WireGuard 32']].reduce((q, [b, c, s]) => { const w = b * 3.2; g.rect(q, 222, w, 20, { c, fill: 0.9, w: 0, o: lg }); g.line([[X, y + 32], [40, 220]], { c: 'faint', w: 1, o: lg }); g.text(s, [q + (c === 'yellow' ? w / 2 : w / 2 - (c === 'pink' ? 0 : 6)), 254], { size: 12, c, o: lg }); return q + w + 14; }, 40); g.text('the 60 bytes of wrapping, enlarged', [40, 278], { size: 12, c: 'soft', align: 'left', o: lg }); }
  const over = at(3); if (!fits) { g.rect(gate, y - 34, (all - 1500) * k, 68, { c: 'red', fill: 0.55, w: 2, o: Math.max(over, end) }); } if (over > 0 || end) g.text(`${comma(p)} + ${Math.round(60 * n)} = ${comma(all)}: ${fits ? 'it fits' : 'too big'}`, [200, 196], { size: 15, bold: true, c: fits ? 'green' : 'red', o: Math.max(over, end) }); g.text(`with ${v.t} tunnel${v.t === 1 ? '' : 's'}, ${Math.round(60 * n)} bytes go on wrapping`, [200, 262], { size: 13, c: 'soft', o: end });
});

lesson(41, 'How to build a network with no top', [
  'Racks of servers, each with its own switch, all joined at the top by one big switch. Everyone’s traffic meets there.',
  'When racks talk to each other, that one switch and its links are the squeeze. And if it fails, everything stops.',
  ['So replace it with several ordinary switches, side by side. Join every rack to every one of them.', 3.4],
  'Now any two racks are always two steps apart, and there are as many paths between them as there are top switches.',
  'Each conversation is sent over one of the paths, picked by a hash. The load spreads out.',
  'Need more speed? Add another top switch. Losing one only costs a share. Balance what comes in from servers with what goes up.',
], [slide('s', 'top switches', 1, 6, 4), slide('f', 'failed', 0, 6, 0), slide('n', 'servers a rack', 4, 48, 16, 4)], (g, at, v) => {
  const end = at(5), s = end ? v.s : 4, dead = end ? Math.min(v.f, s) : 0, n = end ? v.n : 16, many = at(2), leaves = upto(5).map((i) => [50 + i * 75, 158]), top = (i) => [mix(200, 200 + (i - (s - 1) / 2) * Math.min(80, 340 / s), many), 60];
  for (let i = 0; i < s; i++) { const o = i === 0 && many < 1 ? 1 : many, off = i >= s - dead; if (many === 0 && i) continue; leaves.forEach((l) => g.line([top(i), l], { c: off ? 'faint' : 'soft', w: mix(3.5, 1.6, many), dash: off, o: o * at(0) * 0.85 })); }
  if (at(1) > 0 && many < 1) leaves.forEach((l) => g.line([l, top(0)], { c: 'red', w: 6, upto: at(1), o: 1 - many }));
  const pathO = at(3) * (1 - at(4)); if (pathO > 0) upto(s).forEach((i) => { const t = during(at(3), i / 6, (i + 3) / 6); g.line([leaves[0], top(i), leaves[4]], { c: 'green', w: 3.5, upto: t, o: 1 - at(4) }); }); const load = at(4) * (1 - end), pal = ['blue', 'yellow', 'pink', 'green'], picks = [[0, 3, 1], [1, 4, 3], [2, 0, 0], [3, 2, 2]]; if (load > 0) picks.forEach(([a, b, t], i) => { g.line([leaves[a], top(t), leaves[b]], { c: pal[i], w: 4, upto: at(4), o: 1 - end }); });
  for (let i = 0; i < s; i++) { if (many === 0 && i) continue; const off = i >= s - dead, p = top(i), w = mix(96, Math.min(56, 300 / s), many); g.rect(p[0] - w / 2, p[1] - 13, w, 26, { c: 'back', fill: 1, w: 0, o: at(0) }); box(g, p, w, 26, '', { c: off ? 'red' : 'yellow', o: at(0) * (i ? many : 1), fill: 0.35 }); if (off) cross(g, p, 8, { c: 'red', w: 3, o: end }); }
  g.text('one big switch', [200, 32], { size: 13, c: 'yellow', o: at(0) * (1 - many) }); g.text(`${s} ordinary switches`, [200, 32], { size: 13, c: 'yellow', o: many * (1 - end) }); leaves.forEach((l, i) => { g.rect(l[0] - 27, l[1] - 13, 54, 26, { c: 'back', fill: 1, w: 0, o: at(0) }); box(g, l, 54, 26, `rack ${i + 1}`, { c: 'blue', o: at(0), size: 12 }); upto(6).forEach((j) => g.dot([l[0] - 22 + j * 8.8, 184], { c: 'blue', r: 2.5, o: at(0) * (1 - end * 0) })); });
  const up = (s - dead) * 100, dn = n * 25, o = end, big = Math.max(up, dn, 1), W = 190; words(g, 'from the servers', 14, 212, { size: 12, c: 'blue', o }); g.rect(116, 205, (W * dn) / big, 14, { c: 'blue', fill: 0.85, w: 0, o }); words(g, `${comma(dn)} Gbps`, 122 + (W * dn) / big, 212, { size: 12, o }); words(g, 'up to the top', 14, 234, { size: 12, c: 'yellow', o }); g.rect(116, 227, (W * up) / big, 14, { c: 'yellow', fill: 0.85, w: 0, o }); words(g, `${comma(up)} Gbps`, 122 + (W * up) / big, 234, { size: 12, o });
  g.text(up === 0 ? 'cut off' : dn <= up ? 'no squeeze at the top' : `oversubscribed ${dp(dn / up, 2)} to 1`, [200, 270], { size: 15, bold: true, c: up && dn <= up ? 'green' : 'red', o }); g.text('25 Gbps to each server, 100 Gbps on each link up', [200, 289], { size: 12, c: 'soft', o }); g.text(at(4) > 0 ? '4 conversations, 4 different routes' : `${s} equal paths from rack 1 to rack 5`, [200, 236], { size: 14, c: at(4) > 0 ? 'ink' : 'green', o: at(3) * (1 - end) }); g.text('every path runs through here', [200, 236], { size: 14, c: 'red', o: at(1) * (1 - many) });
});

lesson(42, 'How to jam a server with empty promises', [
  'To open a TCP connection, a client says hello. The server answers, and saves a place for it while it waits to hear back.',
  'Honest clients reply at once, so places are soon free again. This server has 128.',
  ['An attacker sends hello after hello, with false return addresses. The replies never come, and the places fill up.', 4],
  'Now an honest client arrives, and there’s no place left. The server isn’t broken or even busy. It’s only waiting.',
  'The cure is to save nothing. The server hides a signed note in the number it sends, and an honest client sends it back.',
  'Places needed is the rate times the wait. See how few false hellos a second it takes. Then turn the signed notes on.',
], [slide('r', 'false a second', 0, 60, 10), slide('w', 'wait s', 2, 60, 30), slide('c', 'signed notes', 0, 1, 0, 1, (x) => (x ? 'on' : 'off'))], (g, at, v) => {
  const end = at(5), N = 128, cookie = end ? v.c : at(4), need = end ? v.r * v.w : 300, held = cookie === 1 ? 0 : Math.min(N, need), X = 132, Y = 62, c = 15.4, bad = end ? held : Math.round(N * at(2) * (1 - at(4))), good = at(1) > 0 && at(2) === 0 ? 3 : 0;
  box(g, [X + 8 * c, Y + 4 * c], 16 * c + 14, 8 * c + 14, '', { c: 'green', fill: 0.05, o: at(0) }); words(g, 'the server’s waiting places', X - 4, 42, { size: 13, c: 'green', o: at(0) }); for (let i = 0; i < N; i++) { const x = X + (i % 16) * c, y = Y + Math.floor(i / 16) * c, isBad = i < bad; g.rect(x + 1, y + 1, c - 3, c - 3, { c: isBad ? 'red' : 'soft', fill: isBad ? 0.85 : 0.1, w: 0.8, o: during(at(0), i / 260, 0.5 + i / 260) }); }
  if (at(0) > 0 && at(1) === 0) { g.rect(X + 1, Y + 1, c - 3, c - 3, { c: 'blue', fill: 0.9, w: 0, o: during(at(0), 0.7, 1) }); fly(g, [[36, 92], [122, 92]], at(0) * 0.85, 'hello', { c: 'blue', w: 38 }); } if (good) { const t = at(1); upto(5).forEach((i) => { const a = i / 7, on = t > a && t < a + 0.35; if (on) g.rect(X + i * c + 1, Y + 1, c - 3, c - 3, { c: 'blue', fill: 0.9, w: 0 }); fly(g, [[36, 92], [122, 92]], (t - a) * 5, 'hello', { c: 'blue', w: 38 }); fly(g, [[36, 112], [122, 112]], (t - a - 0.2) * 5, 'here', { c: 'blue', w: 38 }); }); g.text('5 clients served, 0 places still held', [X + 8 * c, 210], { size: 13, c: 'blue', o: during(t, 0.7, 1) }); }
  g.node('C', [30, 92], { r: 15, c: 'blue', o: at(0) }); g.node('X', [30, 160], { r: 15, c: 'red', o: at(2) }); g.text('honest', [30, 66], { size: 12, c: 'blue', o: at(0) }); g.text('attacker', [34, 186], { size: 12, c: 'red', o: at(2) }); if (at(2) > 0 && at(3) === 0) upto(3).forEach((i) => fly(g, [[46, 160], [122, 160]], (at(2) * 5 + i / 3) % 1, 'hello', { c: 'red', w: 36, o: at(2) < 1 ? 1 : 0 }));
  const full = held >= N; if (at(3) > 0 && at(4) === 0) { fly(g, [[46, 92], [122, 92]], 0.8 * at(3) + 0.01, 'hello', { c: 'blue', w: 38 }); g.text('no room', [84, 116], { size: 13, bold: true, c: 'red', o: during(at(3), 0.6, 1) }); } if (at(4) > 0 && !end) { const t = at(4); fly(g, [[122, 92], [46, 92]], during(t, 0, 0.45), 'note', { c: 'yellow', w: 36 }); fly(g, [[46, 92], [122, 92]], 0.85 * during(t, 0.5, 1), 'note', { c: 'yellow', w: 36 }); g.text('nothing is stored until the note comes back', [200, 214], { size: 13, c: 'yellow', o: during(t, 0.4, 1) }); }
  g.text(`${bad} of 128 taken`, [X + 8 * c, end ? 206 : 212], { size: 14, bold: true, c: bad >= N ? 'red' : 'ink', o: end ? end : at(2) * (1 - at(4)) }); g.text(cookie ? 'signed notes: no places needed' : `${v.r} a second × ${v.w} s = ${comma(need)} places needed`, [200, 236], { size: 14, c: 'yellow', o: end }); g.text(full ? 'honest clients are shut out' : 'honest clients get in', [200, 264], { size: 16, bold: true, c: full ? 'red' : 'green', o: end });
});

export default L;
