// Chapters 24 to 27: ideas that questions asked for and no lesson showed.
import { C, Phi, clamp, fix, knob, memo, mix, pct, pool, range, stage, total } from './draw.js';

const step = (d, P) => P[0].map((_, j) => total(d.map((x, i) => x * P[i][j])));
const run = memo((seed, a, b, n) => { const u = pool(seed); let s = 0; const out = [0]; for (let i = 1; i <= n; i++) { s = s ? (u[i] < b ? 0 : 1) : u[i] < a ? 1 : 0; out.push(s); } return out; });
const lgam = memo((n) => { let s = 0; for (let i = 2; i < n; i++) s += Math.log(i); return s; }, 400);
const pois = (l, k) => Math.exp(-l + k * Math.log(l || 1e-9) - lgam(k + 1));
/** A curved arrow between two discs that stops at their rims. */
const link = (s, a, b, c, o, bend = 0, r = 22) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), p = range(0, 24).map((i) => { const t = i / 24, q = 4 * t * (1 - t) * bend; return [a[0] + dx * t - (dy / L) * q, a[1] + dy * t + (dx / L) * q]; }).filter(([x, y]) => Math.hypot(x - a[0], y - a[1]) > r + 2 && Math.hypot(x - b[0], y - b[1]) > r + 5); if (p.length < 3) return; s.line(p.slice(0, -1), c, o, 2); const e = p.at(-3), f = p.at(-1); s.arrow(e, f, c, o, 2); };
const node = (s, [x, y], t, c, o, r = 22) => { s.circle(x, y, r, c, o, 0.35); s.say(t, x, y, o, 'ink', 14, 'center', true); };

export default {
  '24.4': {
    title: 'Rare states are long awaited',
    beats: [
      { say: 'A machine works or is broken. In the long run it is broken $\\frac16$ of the time: $\\pi = \\frac16$. How long from one broken hour to the next?' },
      { say: 'Here’s one long run. Mark every broken hour, and cut the time there. Two broken hours in a row are 1 hour apart.' },
      { say: 'In $n$ hours there are about $n\\pi$ broken ones. They cut the time into as many pieces. So one piece is $\\frac{n}{n\\pi} = \\frac1\\pi$ long, on average 6 hours.' },
      { say: 'This is the rule for every chain that can get everywhere: the mean return time to state $i$ is $\\frac{1}{\\pi_i}$. From one new breakdown to the next takes longer: $\\frac{1}{0.1} + \\frac{1}{0.5} = 12$ hours.' },
      { say: 'Notice the two readings of $\\pi$. A share of time along one run: that holds always. The chance to be there at one late moment: that needs a chain without a beat.' },
      { say: 'Move the two chances and compare counted pieces with $\\frac1\\pi$.' },
    ],
    controls: [{ id: 'a', label: 'breaks with', min: 0.05, max: 0.5, step: 0.05, value: 0.1 }, { id: 'b', label: 'is mended with', min: 0.1, max: 1, step: 0.05, value: 0.5 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), a = end > 0 ? v.a : 0.1, b = end > 0 ? v.b : 0.5, pi = a / (a + b), R = run(244, a, b, 2000), hits = range(1, 119).filter((i) => R[i]), full = total(R), W = 45, lit = Math.max(at(1), end), shown = end > 0 ? 40 + 80 * end : at(0) * 120;
      node(s, [110, 46], 'works', 'green', 1, 26); node(s, [290, 46], 'broken', 'red', 1, 26); link(s, [110, 46], [290, 46], 'red', 1, -14, 26); link(s, [290, 46], [110, 46], 'green', 1, -14, 26); s.say(fix(a), 200, 18, 1, 'red', 13, 'center'); s.say(fix(b), 200, 76, 1, 'green', 13, 'center');
      range(0, 119).forEach((i) => { if (i > shown) return; const x = 24 + (i % 40) * 8.8, y = 104 + Math.floor(i / 40) * 28; s.bar(x, y + 18, 7.6, 18, R[i] ? 'red' : 'green', 1, R[i] ? 0.9 : 0.3); }); if (lit > 0) hits.forEach((h) => { const x = 24 + (h % 40) * 8.8, y = 104 + Math.floor(h / 40) * 28; s.line([[x + 3.8, y - 4], [x + 3.8, y + 22]], 'yellow', lit, 1.5); });
      const p = Math.max(at(2), end); s.say(`${full} broken hours in 2000`, 24, 206, p, 'red', 14); s.say(`one piece: ${fix(2000 / full, 2)} hours`, 24, 230, p, 'yellow', 15, 'left', true); s.say(`1/π = ${fix(1 / pi, 2)}`, 250, 230, Math.max(at(3), end), 'ink', 15, 'left', true); s.say(`share of time ${fix(full / 2000, 3)}, π = ${fix(pi, 3)}`, 24, 264, Math.max(at(4), end), 'soft', 14);
    },
  },
  '24.5': {
    title: 'What flows out must flow in',
    beats: [
      { say: 'Three states, with a chance on every arrow. Find $\\pi$ by hand. The idea: once shares stay the same, each state loses as much as it gains.' },
      { say: 'Look at $C$. It is left with chance 1, and entered only from $B$ with $\\frac14$: $\\pi_C = \\frac14\\pi_B$.' },
      { say: 'Now $A$. It’s left with chance $\\frac12$. It is entered from $B$ with $\\frac14$ and from $C$ with 1: $\\frac12\\pi_A = \\frac14\\pi_B + \\pi_C$.' },
      { say: 'Set $\\pi_B = 4$ for the moment. Then $\\pi_C = 1$ and $\\pi_A = 4$. The third equation would tell nothing new: it follows from the other two.' },
      { say: 'Last, the sum must be 1: divide by 9. $\\pi = \\left(\\frac49, \\frac49, \\frac19\\right)$. The rule “sum is 1” replaces the equation you left out.' },
      { say: 'Move the chance from $A$ to $B$. The more easily $A$ is left, the less time it gets.' },
    ],
    controls: [{ id: 'q', label: '$A$ to $B$', min: 0.1, max: 1, step: 0.1, value: 0.5 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), q = end > 0 ? knob(end, v.q, 0.1, 0.5) : 0.5, A = [90, 60], B = [250, 60], D = [170, 170], raw = [(0.25 * 4 + 1) / q, 4, 1], T = total(raw), foc = at(1) > 0 && at(2) === 0 ? 'C' : at(2) > 0 && at(3) === 0 ? 'A' : '';
      link(s, A, B, foc === 'A' ? 'red' : 'soft', at(0), -14); link(s, B, A, foc === 'A' ? 'green' : 'soft', at(0), -14); link(s, B, D, foc === 'C' ? 'green' : 'soft', at(0), 0); link(s, D, A, foc === 'C' ? 'red' : foc === 'A' ? 'green' : 'soft', at(0), 0); s.say(fix(q), 170, 32, at(0), 'ink', 13, 'center'); s.say('0.25', 170, 88, at(0), 'ink', 13, 'center'); s.say('0.25', 226, 124, at(0), 'ink', 13); s.say('1', 112, 124, at(0), 'ink', 13, 'right');
      const big = (i) => 20 + 26 * Math.sqrt(raw[i] / T) * Math.max(at(4), end) * 0.6; node(s, A, 'A', foc === 'A' ? 'yellow' : 'blue', at(0), big(0)); node(s, B, 'B', 'blue', at(0), big(1)); node(s, D, 'C', foc === 'C' ? 'yellow' : 'blue', at(0), big(2));
      const L = [[1, 'c = ¼b'], [2, `${q === 0.5 ? '½' : fix(q)}a = ¼b + c`], [3, 'try b = 4'], [3, `c = 1, a = ${fix(raw[0], q === 0.5 ? 0 : 1)}`]]; L.forEach(([b, t], i) => s.say(t, 298, 112 + i * 26, Math.max(at(b), end), i < 2 ? 'ink' : 'yellow', 13)); range(0, 2).forEach((i) => { const y = 218 + i * 24, o = Math.max(at(4), end), p = raw[i] / T; s.say('ABC'[i], 40, y + 9, o, 'ink', 14); s.bar(58, y + 18, 220 * p, 18, 'green', o); s.say(end > 0 && q !== 0.5 ? fix(p, 3) : ['4/9', '4/9', '1/9'][i], 66 + 220 * p, y + 9, o, 'ink', 13); });
    },
  },
  '24.6': {
    title: 'Two walkers, and the moment they meet',
    beats: [
      { say: 'Why does a chain forget its start? Let two copies walk: one from a fixed state, the other already spread like $\\pi$.' },
      { say: 'They walk independently. If every state can be reached and there is no beat, then sooner or later they stand on the same state.' },
      { say: 'From then on let them walk together. That changes nothing for either: from the same state, the same rules hold.' },
      { say: 'So after the meeting the first is spread just like the second, that is like $\\pi$. The difference at time $n$ is at most $P(\\text{not met by } n)$.' },
      { say: 'And that chance shrinks to 0, by a fixed factor every few steps. With a beat of 2 they might miss each other for ever, and the proof breaks down there.' },
      { say: 'Move the number of steps. How many pairs of 400 are still apart?' },
    ],
    controls: [{ id: 'n', label: 'steps', min: 0, max: 30, step: 1, value: 8 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), M = MEET(), one = 1 - Math.max(at(3), end), Y = (k) => 60 + k * 34, X = (i) => 40 + i * 17; range(0, 4).forEach((k) => { s.line([[40, Y(k)], [380, Y(k)]], 'soft', one, 0.6); s.say(String(k + 1), 28, Y(k), one, 'soft', 13, 'right'); });
      if (one > 0) { const { a, b, t } = M.show, upto = at(1) > 0 ? mix(t, 20, at(2)) : 3 * at(0), clip = (p) => { const k = Math.min(19, Math.floor(upto)), r = Math.min(1, upto - k); return [...p.slice(0, k + 1).map((z, i) => [X(i), Y(z)]), [X(k + r), Y(mix(p[k], p[k + 1], r))]]; }; s.line(clip(b), 'green', one, 3); s.line(clip(a.map((k, i) => (i >= t ? b[i] : k))).map(([x, y], i) => [x, y + (i >= t ? 5 : 0)]), 'pink', one, 3); s.dot(X(t), Y(b[t]), 'yellow', one * at(1), 9, true); s.say('they meet', X(t), Y(4) + 34, one * at(1), 'yellow', 14, 'center'); s.say('pink: started in state 1', 40, 24, one, 'pink', 13); s.say('green: spread like π', 380, 24, one, 'green', 13, 'right'); s.say('from here on together', 380, 270, one * at(2), 'ink', 13, 'right'); }
      const o = Math.max(at(3), end); if (o > 0) { const U = (n) => 50 + n * 11, V = (y) => 236 - y * 180, n = end > 0 ? Math.round(knob(end, v.n, 25, 8)) : 8; s.axis(50, 384, 236, [0, 10, 20, 30].map((k) => [U(k), String(k)]), o); s.up(50, 236, 50, [[V(0), '0'], [V(1), '1']], o); s.line(M.apart.map((y, k) => [U(k), V(y)]), 'yellow', o, 2.5); s.line(M.gap.map((y, k) => [U(k), V(y)]), 'red', o, 2.5); s.say('not met yet', 384, 40, o, 'yellow', 14, 'right'); s.say('true difference from π', 384, 62, o, 'red', 14, 'right'); s.say('shrinks by a fixed factor', 384, 96, at(4) * (1 - end), 'green', 14, 'right'); s.say('steps', 384, 264, o, 'soft', 12, 'right'); s.dot(U(n), V(M.apart[n]), 'yellow', end, 6); s.say(`after ${n}: ${Math.round(400 * M.apart[n])} of 400 still apart`, 200, 284, end, 'yellow', 14, 'center', true); }
    },
  },
  '24.7': {
    title: 'Busy crossings, and tables that share evenly',
    beats: [
      { say: 'A walker on a map picks at each place one of its roads, all alike. Where is he most often?' },
      { say: 'Guess: in proportion to the number of roads, the degree $d_i$. Check it by flow: from $i$ along one road goes $d_i \\cdot \\frac{1}{d_i} = 1$.' },
      { say: 'So through each road the same amount flows in both directions. All is balanced, and $\\pi_i = \\frac{d_i}{2m}$ with $m$ roads: every road has two ends.' },
      { say: 'Only the number of roads counts, not where they lead. The middle of the map gets no extra.' },
      { say: 'A second quick case: if the columns of the table add up to 1 as well as the rows, the uniform law stays put. Each state receives $\\frac1n \\cdot 1$.' },
      { say: 'Build up to two more roads, in yellow, and see the shares change.' },
    ],
    controls: [{ id: 'e', label: 'extra roads', min: 0, max: 2, step: 1, value: 0 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), k = end > 0 ? v.e : 0, P = { A: [60, 60], B: [170, 40], C: [170, 150], D: [60, 180], E: [270, 100] }, E = [['A', 'B'], ['A', 'C'], ['B', 'C'], ['C', 'D'], ['C', 'E'], ...[['D', 'A'], ['B', 'E']].slice(0, k)], deg = (n) => E.filter((e) => e.includes(n)).length, tab = at(4) * (1 - end), o = 1 - tab, m = E.length, fl = at(1) * (1 - end);
      if (o > 0) { E.forEach(([a, b], i) => { s.line([P[a], P[b]], i > 4 ? 'yellow' : 'soft', o * clamp(at(0) * 7 - i), 2.5); if (fl > 0) { const t = 0.15 + 0.7 * fl; s.dot(mix(P[a][0], P[b][0], t), mix(P[a][1], P[b][1], t), 'green', o * fl * (1 - at(2)), 4); s.dot(mix(P[b][0], P[a][0], t), mix(P[b][1], P[a][1], t), 'pink', o * fl * (1 - at(2)), 4); } }); Object.entries(P).forEach(([n, p]) => { node(s, p, n, 'blue', o * at(0), 16 + 0 + Math.max(at(2), end) * deg(n) * 2.4); }); Object.keys(P).forEach((n, i) => { const y = 34 + i * 34, q = Math.max(at(1), end), r = Math.max(at(2), end); s.say(`${n}: ${deg(n)} road${deg(n) > 1 ? 's' : ''}`, 306, y, o * q, 'ink', 13); s.say(`${deg(n)}/${2 * m}`, 306, y + 15, o * r, 'green', 13, 'left', true); }); s.say(`${m} roads, ${2 * m} ends`, 160, 236, o * Math.max(at(2), end), 'yellow', 15, 'center', true); s.say('only the count matters', 160, 262, o * at(3) * (1 - end), 'pink', 14, 'center'); }
      if (tab > 0) { const T = [[0.5, 0.2, 0.3], [0.1, 0.6, 0.3], [0.4, 0.2, 0.4]]; s.grid(3, 3, 60, 60, 60, 44, (i, j) => ({ t: fix(T[i][j], 1), c: 'blue', fill: 0.2 }), tab); range(0, 2).forEach((i) => { s.say('= 1', 250, 82 + i * 44, tab, 'soft', 14); s.say('= 1', 90 + i * 60, 206, clamp(tab * 4 - 1 - i), 'green', 14, 'center', true); }); s.say('rows', 250, 46, tab, 'soft', 13); s.say('columns too', 46, 232, tab, 'green', 14); s.say('so ⅓, ⅓, ⅓ stays put', 200, 270, tab, 'yellow', 16, 'center', true); }
    },
  },
  '24.8': {
    title: 'How far from mixed?',
    beats: [
      { say: 'Two laws on the same states. How different are they? Take the bars’ gaps, add the sizes, and halve: the total variation distance.' },
      { say: 'No event’s chance differs by more between the two laws. The largest gap belongs to the event “where blue is higher”.' },
      { say: 'Now shuffle: 40 coins lie in a row, all heads. In each step one of them, picked at random, is tossed afresh. For long the row is plainly not mixed.' },
      { say: 'Then the distance falls, around $\\frac12 n\\ln n = 74$ steps. The mixing time is the first step with distance below $\\frac14$. (A pack of 52 cards gets there with 8 riffle shuffles.)' },
      { say: 'With 40 coins the fall is still gentle. But measure time in units of $\\frac12 n\\ln n$ and take more coins: the fall gets steeper and steeper. This is called a cut-off.' },
      { say: 'Move the number of coins. Compared with the wait before it, the fall gets shorter, though slowly.' },
    ],
    controls: [{ id: 'n', label: 'coins', min: 0, max: 4, step: 1, value: 1, format: (k) => ['10', '40', '100', '1,000', '1 million'][k] }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), two = (1 - at(2)) * (1 - end), tv = Math.max(at(2), end);
      if (two > 0) { const p = [0.1, 0.35, 0.3, 0.15, 0.1], q = [0.25, 0.2, 0.15, 0.2, 0.2], B = 200; s.axis(40, 360, B, range(0, 4).map((k) => [76 + k * 62, 'ABCDE'[k]]), two); p.forEach((x, k) => { const X0 = 52 + k * 62, a = x > q[k]; s.bar(X0, B, 22, x * 340 * at(0), 'blue', two); s.bar(X0 + 24, B, 22, q[k] * 340 * at(0), 'pink', two); s.box(a ? X0 : X0 + 24, B - Math.max(x, q[k]) * 340, 22, Math.abs(x - q[k]) * 340, a ? 'yellow' : 'soft', two * at(0) * (at(1) > 0 && !a ? 0.3 : 1), a && at(1) > 0 ? 0.7 : 0.05, 2); s.say(fix(Math.abs(x - q[k])), X0 + 23, 30, two * clamp(at(0) * 7 - k), a ? 'yellow' : 'soft', 13, 'center'); }); s.say('½ (0.15 + 0.15 + 0.15 + 0.05 + 0.10) = 0.30', 200, 246, two * at(0), 'yellow', 14, 'center', true); s.say('event “B or C”: 0.65 against 0.35', 200, 274, two * at(1), 'blue', 14, 'center'); }
      if (tv > 0) { const n = end > 0 ? [10, 40, 100, 1000, 1e6][Math.round(v.n)] : 40, name = n === 1e6 ? '1 million' : n.toLocaleString('en-GB'), X = (t) => 50 + t * 150, Y = (y) => 226 - y * 170, unit = 0.5 * n * Math.log(n), P = FALL(n), more = at(4) * (1 - end), path = (m) => FALL(m).map(([t, y]) => [X(t), Y(y)]), tm = P.find((p) => p[1] < 0.25)[0], seen = Math.max(at(3), end); s.axis(50, 384, 226, [[X(0), '0'], [X(1), '½ n ln n'], [X(2), 'n ln n']], tv); s.up(50, 226, 44, [[Y(0), '0'], [Y(1), '1']], tv); s.line(path(n), 'blue', tv, 3, { upto: end > 0 ? 1 : mix(0.3 * at(2), 1, at(3)) }); s.line(path(1000), 'pink', more, 2.5); s.line(path(1e6), 'yellow', more, 2.5); s.say('1,000', X(1.62), 170, more, 'pink', 14); s.say('1 million', X(1.62), 150, more, 'yellow', 14); s.dash([[X(1), 226], [X(1), 44]], 'soft', seen, 1.5); s.dash([[50, Y(0.25)], [384, Y(0.25)]], 'green', seen * (1 - more), 1.2); s.say('¼', 388, Y(0.25), seen * (1 - more), 'green', 14); const mixT = n < 81 ? COINS(n).findIndex((x) => x < 0.25) : Math.round(tm * unit); s.say(`mixing time ${n < 81 ? mixT : `about ${Number(mixT.toPrecision(3)).toLocaleString('en-GB')}`} steps`, 384, 284, seen * (1 - more), 'green', 14, 'right'); s.say(`${name} coins: distance from mixed`, 384, 26, tv, 'blue', 14, 'right'); s.say('steps', 384, 260, tv, 'soft', 12, 'right'); }
    },
  },
  '24.9': {
    title: 'When the proposals are lopsided',
    beats: [
      { say: 'A sampler proposes a jump, then accepts or rejects it, so that the time spent at $x$ is in proportion to $\\pi(x)$. Say $\\pi$ is 1 at $A$ and 2 at $B$.' },
      { say: 'If both propose each other equally often, accept every step up, and a step down with $\\frac12$. Flow one way equals flow back.' },
      { say: 'But suppose $A$ proposes $B$ with 0.8, while $B$ proposes $A$ with only 0.2. With the old rule the flow from $A$ is too large.' },
      { say: 'Hastings: correct with the ratio of the proposals. Accept with $\\min\\left(1, \\frac{\\pi(y)\\,q(y, x)}{\\pi(x)\\,q(x, y)}\\right)$. From $A$ to $B$: $\\frac{2 \\cdot 0.2}{1 \\cdot 0.8} = \\frac12$.' },
      { say: 'From $B$ to $A$ the ratio is 2, so always accept. Flows: $1 \\cdot 0.8 \\cdot \\frac12 = 0.4$ and $2 \\cdot 0.2 \\cdot 1 = 0.4$. Balanced.' },
      { say: 'Move how often $A$ proposes $B$. The correction follows, and the flows stay equal.' },
    ],
    controls: [{ id: 'q', label: '$A$ proposes $B$', min: 0.1, max: 1, step: 0.1, value: 0.8 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), even = at(2) === 0 && end === 0, qa = end > 0 ? knob(end, v.q, 0.1, 0.8) : even ? 0.5 : mix(0.5, 0.8, at(2)), qb = even ? 0.5 : end > 0 ? 0.2 : mix(0.5, 0.2, at(2)), fixd = at(3) > 0 || end > 0, naive = [1, 0.5], hast = [Math.min(1, (2 * qb) / qa), Math.min(1, qa / (2 * qb))], acc = fixd ? hast : naive, F = [qa * acc[0], 2 * qb * acc[1]], A = [70, 110], B = [330, 110], show = Math.max(at(1), end);
      s.bar(50, 176 + 0, 40, 34, 'blue', at(0)); s.bar(310, 176, 40, 68, 'blue', at(0)); s.say('A', 70, 194, at(0), 'ink', 16, 'center', true); s.say('B', 330, 194, at(0), 'ink', 16, 'center', true); s.say('π = 1', 70, 214, at(0), 'soft', 13, 'center'); s.say('π = 2', 330, 214, at(0), 'soft', 13, 'center');
      [[0, 92, 1, 'yellow', 'A to B', qa, 1], [1, 150, -1, 'pink', 'B to A', qb, 2]].forEach(([i, y, d, c, t, q, w]) => { const w0 = 3 + 22 * w * q, w1 = 3 + 22 * F[i], x0 = d > 0 ? 100 : 300, x1 = 200, x2 = d > 0 ? 296 : 104; g.line([[x0, y], [x1, y]], { c, w: w0, o: show * 0.45 }); g.line([[x1, y], [x2, y]], { c, w: w1, o: show }); s.say(`${t}: ${w} · ${fix(q, 1)} · ${fix(acc[i])}`, 200, i ? 184 : 58, show, c, 14, 'center'); }); s.box(192, 74, 16, 94, 'soft', show, 0.5); [0, 1, 2].forEach((k) => { const u = (at(4) * 2 + k / 3) % 1, o = at(4) > 0 && at(4) < 1 ? 1 : 0; s.dot(210 + 84 * u, 92, 'ink', o, 3); s.dot(190 - 84 * u, 150, 'ink', o, 3); }); s.say('accept?', 200, 40, show, 'soft', 12, 'center'); const ok = Math.abs(F[0] - F[1]) < 0.005; s.say(`flows ${fix(F[0])} and ${fix(F[1])}: ${ok ? 'balanced' : 'not balanced'}`, 200, 248, show, ok ? 'green' : 'red', 16, 'center', true); s.say('with Hastings’ correction', 200, 276, Math.max(at(3), end), 'green', 13, 'center');
    },
  },
  '25.4': {
    title: 'Two streams poured into one',
    beats: [
      { say: 'Emails arrive at rate 3 an hour, messages at rate 2, independently. Look only at “something has arrived”.' },
      { say: 'Pour both rows into one. Is that again a Poisson process? Check a short moment: something comes with chance $3\\,dt + 2\\,dt = 5\\,dt$, two at once as good as never.' },
      { say: 'And separate stretches stay independent, since they were so in both rows. So the joint stream is a Poisson process with rate $3 + 2 = 5$.' },
      { say: 'Which kind is the next one? An email with chance $\\frac35$. And that has nothing to do with when it comes.' },
      { say: 'So the types are like tosses of a loaded coin along the joint stream. Splitting and pouring together are the same picture, read in two directions.' },
      { say: 'Move both rates. Count the shares.' },
    ],
    controls: [{ id: 'a', label: 'emails an hour', min: 1, max: 6, step: 1, value: 3 }, { id: 'b', label: 'messages an hour', min: 1, max: 6, step: 1, value: 2 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), ra = end > 0 ? Math.round(knob(end, v.a, 6, 3)) : 3, rb = end > 0 ? v.b : 2, u = pool(254), times = (off, r) => { const out = []; let t = 0, i = off; while (t < 4) { t += -Math.log(u[i++]) / r; if (t < 4) out.push(t); } return out; }, a = times(0, ra), b = times(500, rb), X = (t) => 40 + t * 84, pour = Math.max(at(1), end), Y3 = 176;
      [[a, 'blue', 50, `emails, ${ra} an hour`], [b, 'pink', 100, `messages, ${rb} an hour`]].forEach(([ts, c, y, t], j) => { s.line([[40, y], [380, y]], 'soft', 1, 1.2); s.say(t, 40, y - 18, 1, c, 13); ts.forEach((x) => { s.dot(X(x), y, c, clamp((at(0) * 4.4 - x) * 4) * (1 - 0.65 * pour), 5); if (pour > 0) s.dot(X(x), mix(y, Y3, pour), at(3) > 0 || end > 0 ? c : 'yellow', pour, 5.5); }); void j; }); s.line([[40, Y3], [380, Y3]], 'soft', pour, 1.5); s.say(`together: ${ra + rb} an hour`, 40, Y3 + 22, Math.max(at(2), end), 'yellow', 15, 'left', true); const dt = at(1) * (1 - at(2)) * (1 - end); s.box(X(1.6), 36, 8, 152, 'green', dt, 0.4, 1); s.say('dt', X(1.6) + 14, 134, dt, 'green', 14); range(0, 4).forEach((k) => s.say(`${k} h`, X(k), Y3 + 44, 1, 'soft', 12, 'center'));
      const p = ra / (ra + rb), o = Math.max(at(3), end); s.bar(40, 266, 340 * p, 18, 'blue', o); s.bar(40 + 340 * p, 266, 340 * (1 - p), 18, 'pink', o); s.say(`next is an email: ${fix(p)}`, 46, 257, o, 'ink', 13); s.say(`${a.length} of ${a.length + b.length} here`, 200, 284, Math.max(at(4), end), 'soft', 13, 'center');
    },
  },
  '25.5': {
    title: 'Claims that come at random, of random size',
    beats: [
      { say: 'Claims reach an insurer as a Poisson process, here $\\lambda = 5$ a month. Each has a random size $X$. What is the spread of the month’s total $S$?' },
      { say: 'The mean is plain: number times size, $\\lambda E[X]$.' },
      { say: 'For the variance, sort the claims by size. All claims of size 2 form a stream of their own, with a Poisson number $N_2$, and all streams are independent.' },
      { say: 'The stream of size $x$ pays $xN_x$, with variance $x^2 \\cdot \\lambda P(X = x)$. Add up the streams: $\\mathrm{Var}(S) = \\lambda E[X^2]$.' },
      { say: 'Not $\\lambda\\mathrm{Var}(X)$. Even if all claims had one size $x$, the total would vary, because their number does: $\\lambda x^2$.' },
      { say: 'Move the share of large claims. A few of them make most of the variance.' },
    ],
    controls: [{ id: 'q', label: 'share of size 5', min: 0, max: 0.6, step: 0.1, value: 0.2 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), q = end > 0 ? knob(end, v.q, 0.6, 0.2) : 0.2, sizes = [1, 2, 5], pr = [(1 - q) * 0.625, (1 - q) * 0.375, q], l = 5, col = ['blue', 'green', 'red'], u = pool(255), ev = range(0, 11).map((i) => ({ x: 40 + 320 * u[i], k: u[40 + i] < pr[0] ? 0 : u[40 + i] < pr[0] + pr[1] ? 1 : 2 })), sort = Math.max(at(2), end);
      ev.forEach((e, i) => { const y = mix(110, [70, 104, 154][e.k], sort), h = sizes[e.k] * 7; s.bar(e.x, y, 9, h, sort > 0 ? col[e.k] : 'yellow', clamp(at(0) * 13 - i)); }); if (sort === 0) s.line([[34, 110], [380, 110]], 'soft', 1, 1.2); else [70, 104, 154].forEach((y, k) => { s.line([[34, y], [380, y]], 'soft', sort, 1); s.say(String(sizes[k]), 26, y - 6, sort, col[k], 14, 'right', true); }); s.say('one bar for each claim', 34, 28, at(0) * (1 - sort), 'soft', 13);
      const m = total(sizes.map((x, i) => x * pr[i])), m2 = total(sizes.map((x, i) => x * x * pr[i])); s.say(`mean 5 · ${fix(m)} = ${fix(l * m, 1)}`, 34, 178, Math.max(at(1), end), 'ink', 14); const o = Math.max(at(3), end); let x = 34; const unit = 340 / Math.max(l * m2, 40); sizes.forEach((z, i) => { const w = l * z * z * pr[i] * unit; s.bar(x, 226, w, 24, col[i], o); if (w > 30) s.say(fix(l * z * z * pr[i], 1), x + w / 2, 214, o, 'ink', 13, 'center'); x += w; }); s.say(`variance 5 · E[X²] = 5 · ${fix(m2)} = ${fix(l * m2, 1)}`, 34, 246, o, 'yellow', 15, 'left', true); s.say(`not 5 · Var(X) = ${fix(l * (m2 - m * m), 1)}`, 34, 274, Math.max(at(4), end), 'red', 14);
    },
  },
  '25.6': {
    title: 'Stretch the clock, and the rate is steady',
    beats: [
      { say: 'Guests come at a rate that changes: few in the afternoon, many at eight. How many come between 6 and 9?' },
      { say: 'The area under the rate curve is the expected number. Call it $\\Lambda(t)$ up to time $t$. The count between two times is Poisson with the area between them.' },
      { say: 'Now change the clock: let it show $\\Lambda(t)$ instead of $t$. Busy hours are stretched, quiet ones squeezed. On this clock guests come at the steady rate 1.' },
      { say: 'So one plain process is enough: throw points on the new clock at rate 1, and read them back through the curve.' },
      { say: 'It also counts who’s there when nobody has to queue. A guest is in at time $t$ if he came at $s$ and stayed longer than $t - s$: keep each point with that chance. The number present is Poisson.' },
      { say: 'Move the height of the evening rush.' },
    ],
    controls: [{ id: 'h', label: 'rush', min: 0, max: 8, step: 1, value: 5 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), h = end > 0 ? knob(end, v.h, 8, 5) : 5, f = (t) => 1.2 + h * Math.exp(-((t - 5) ** 2) / 1.6), n = 120, dt = 8 / n, Ls = [0]; for (let i = 0; i < n; i++) Ls.push(Ls[i] + f((i + 0.5) * dt) * dt); const L = (t) => { const k = clamp(t / 8) * n, i = Math.min(n - 1, Math.floor(k)); return Ls[i] + (Ls[i + 1] - Ls[i]) * (k - i); }, inv = (y) => { let i = 0; while (i < n - 1 && Ls[i + 1] < y) i++; return (i + (y - Ls[i]) / (Ls[i + 1] - Ls[i])) * dt; }, X = (t) => 50 + t * 38, first = 1 - Math.max(at(2), end), serve = at(4) * (1 - end), clock = Math.max(at(2), end) * (1 - serve), u = pool(256), pts = []; let y = 0, i = 0; while (true) { y += -Math.log(u[i++]); if (y > Ls[n]) break; pts.push(y); }
      const hrs = [0, 2, 4, 6, 8].map((t) => [X(t), String(t + 3)]);
      if (first > 0) { const Y = (z) => 200 - z * 22; s.under(f, 3, 6, X, Y, 200, 'green', first * at(1), 0.45); s.curve(f, 0, 8, X, Y, 'blue', at(0), 3, { o: first }); s.axis(50, 360, 200, hrs, first); pts.forEach((p) => s.dot(X(inv(p)), 236, 'yellow', first * clamp(at(0) * 3 - 1), 4)); s.say('guests', 50, 260, first * at(0), 'yellow', 13); s.say(`area ${fix(L(6) - L(3), 1)}`, X(4.5), 170, first * at(1), 'ink', 15, 'center', true); s.say('o’clock', 384, 226, first, 'soft', 12, 'right'); }
      if (clock > 0) { const M = Math.max(Ls[n], 18), Y = (z) => 236 - (z / M) * 196; s.axis(50, 360, 236, hrs, clock); s.up(50, 236, 36, [], clock); s.say('Λ', 34, 40, clock, 'green', 16); s.curve(L, 0, 8, X, Y, 'green', clock, 3); pts.forEach((p) => { const t = inv(p), o = Math.max(at(3), end); s.dot(50, Y(p), 'pink', clock, 4); s.line([[50, Y(p)], [X(t), Y(p)], [X(t), 236]], 'soft', clock * o * 0.5, 0.8); s.dot(X(t), 250 + 12, 'yellow', clock * o, 4); }); s.say('steady', 60, 24, clock, 'pink', 13); s.say('crowded at eight', 384, 284, clock * Math.max(at(3), end), 'yellow', 13, 'right'); s.say(`${pts.length} guests, expected ${fix(Ls[n], 1)}`, 384, 24, end, 'ink', 14, 'right'); }
      if (serve > 0) { const T = 5.5; s.axis(50, 360, 236, hrs, serve); let k = 0; pts.forEach((p, j) => { const t = inv(p), d = -Math.log(u[300 + j]) * 1.3, y0 = 222 - (j % 18) * 10.5, here = t <= T && t + d > T; if (here) k++; s.line([[X(t), y0], [Math.min(X(t + d), 384), y0]], here ? 'green' : 'soft', serve, here ? 4 : 2.5); s.dot(X(t), y0, here ? 'green' : 'soft', serve, 3.5); }); s.line([[X(T), 236], [X(T), 26]], 'yellow', serve, 2); s.say(`${k} present`, X(T) + 8, 22, serve, 'yellow', 15, 'left', true); }
    },
  },
  '26.4': {
    title: 'Sure to come back, but don’t wait for it',
    beats: [
      { say: 'A fair walk on the line comes back to 0 for certain. How long does it take?' },
      { say: 'Half of all walks are back after 2 steps, and most of them soon. The chance to need longer than $2n$ steps is $\\binom{2n}{n}\\frac{1}{4^n}$, about $\\frac{1}{\\sqrt{\\pi n}}$.' },
      { say: 'That falls to 0. So the return is certain. But it falls slowly: even after 1000 steps, 1 walk in 40 has never been back.' },
      { say: 'The mean time is the sum of these tails. And $\\sum \\frac{1}{\\sqrt n}$ grows beyond all bounds. So the mean return time is infinite.' },
      { say: 'Certain, and yet infinitely long on average: such a state is null recurrent. There’s no stationary law either, since $\\frac1\\pi$ would have to be infinite.' },
      { say: 'Move the horizon. The chance of being back creeps to 1, the average counted so far goes on growing.' },
    ],
    controls: [{ id: 'k', label: 'steps, power of 2', min: 1, max: 14, step: 1, value: 6 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), tail = (n) => Math.exp(lgam(2 * n + 1) - 2 * lgam(n + 1) - n * Math.log(4)), big = (n) => (n < 150 ? tail(n) : 1 / Math.sqrt(Math.PI * n) * (1 - 1 / (8 * n))), walk = (1 - at(1)) * (1 - end);
      if (walk > 0) { const u = pool(280, 2000); range(0, 7).forEach((j) => { let p = 0, back = 0; const pts = [[30, 150]]; for (let i = 1; i <= 80; i++) { if (!back) { p += u[j * 200 + i] < 0.5 ? 1 : -1; pts.push([30 + i * 4.3, 150 - p * 8]); if (p === 0) back = i; } } s.line(pts, back ? 'green' : 'red', walk, 2, { upto: at(0) }); if (back) s.dot(30 + back * 4.3, 150, 'green', walk * clamp(at(0) * 90 - back), 4.5); }); s.line([[30, 150], [380, 150]], 'soft', walk, 1); s.say('green: back. Red: still away', 30, 274, walk, 'ink', 13); }
      const o = Math.max(at(1), end); if (o > 0) { const lim = end > 0 ? 2 ** Math.round(v.k) : at(2) > 0 ? 1024 : 40, X = (n) => 50 + (n / lim) * 330, Y = (y) => 220 - y * 160, N = 60; s.axis(50, 384, 220, [[X(0), '0'], [X(lim), String(lim)]], o); s.up(50, 220, 50, [[Y(0), '0'], [Y(1), '1']], o); s.line(range(0, N).map((i) => { const st = (i / N) ** 2 * lim; return [X(st), Y(big(Math.max(0, Math.floor(st / 2))))]; }), 'yellow', o, 3, { upto: Math.max(at(1), end) }); if (at(3) > 0 || end > 0) g.poly([[X(0), 220], ...range(0, N).map((i) => { const st = (i / N) ** 2 * lim; return [X(st), Y(big(Math.max(0, Math.floor(st / 2))))]; }), [X(lim), 220]], { c: 'red', w: 0, fill: 0.35, o: Math.max(at(3), end) }); const t = big(lim / 2); s.say('chance of not being back yet', 384, 34, o, 'yellow', 13, 'right'); s.say(`after ${lim} steps: ${fix(t, 3)}`, 384, 56, Math.max(at(2), end), 'yellow', 15, 'right', true); let sum = 0; const M = Math.min(lim, 400); for (let i = 0; i < M; i++) sum += big(Math.floor(i / 2)); if (lim > 400) sum += 2 * (Math.sqrt((2 * lim) / Math.PI) - Math.sqrt(800 / Math.PI)) * 1; s.say(`area so far ${fix(sum, 0)}, no end`, 384, 82, Math.max(at(3), end), 'red', 14, 'right'); s.say('certain, but infinite mean', 200, 276, at(4) * (1 - end), 'green', 15, 'center', true); }
    },
  },
  '26.5': {
    title: 'Ruin, solved on paper',
    beats: [
      { say: 'You have $i$ pounds, and play for 1 pound until you own $N$ or nothing. Let $h_i$ be the chance of reaching $N$.' },
      { say: 'In a fair game $h_i$ is the average of its neighbours, with $h_0 = 0$ and $h_N = 1$. So it’s a straight line: $h_i = \\frac iN$.' },
      { say: 'With win chance $p$ and $q = 1 - p$: $h_i = p h_{i+1} + q h_{i-1}$. The steps between neighbours shrink or grow by the factor $\\frac qp$ each time.' },
      { say: 'A geometric sum gives $h_i = \\frac{1 - (q/p)^i}{1 - (q/p)^N}$. With $p = 0.45$ and 5 of 10 pounds that is only 0.27.' },
      { say: 'How long does it last? $t_i$ is 1 plus the average of its neighbours. In the fair game the solution is $t_i = i(N - i)$: a bow, 25 games from the middle of 10.' },
      { say: 'Move $p$ and $N$. Doubling all stakes means halving $N$: better in an unfair game.' },
    ],
    controls: [{ id: 'p', label: 'win chance', min: 0.35, max: 0.65, step: 0.01, value: 0.45 }, { id: 'N', label: 'goal $N$', min: 4, max: 20, step: 2, value: 10 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), N = end > 0 ? v.N : 10, p = end > 0 ? v.p : at(2) > 0 ? mix(0.5, 0.45, at(2)) : 0.5, r = (1 - p) / p, h = (i) => (Math.abs(r - 1) < 1e-6 ? i / N : (1 - r ** i) / (1 - r ** N)), X = (i) => 46 + (i * 330) / N, Y = (y) => 236 - y * 170, bow = at(4) * (1 - end), o = 1 - bow, w = end > 0 ? 0.5 + 0.5 * end : 1, st = Math.max(at(2), end) * o;
      s.axis(40, 384, 236, range(0, N).filter((i) => N < 12 || i % 2 === 0).map((i) => [X(i), String(i)])); s.up(46, 236, 50, [[Y(1), '1']], o); s.dot(X(0), Y(0), 'yellow', o * at(0), 6); s.dot(X(N), Y(1), 'yellow', o * at(0), 6); s.say('pounds now', 384, 268, 1, 'soft', 12, 'right'); s.dash([[X(0), Y(0)], [X(N), Y(1)]], 'soft', o * at(1), 1.5); range(1, N - 1).forEach((i) => s.dot(X(i), Y(h(i)), 'green', o * clamp(Math.max(at(1), end) * (N + 1) - i) * w, 5)); range(1, N).forEach((i) => s.line([[X(i), Y(h(i - 1))], [X(i), Y(h(i))]], 'pink', st, 4)); const hi = p > 0.5, tx = hi ? 376 : 60, ty = hi ? 160 : 40, al = hi ? 'right' : 'left'; s.say(`p = ${fix(p)}`, tx, ty, o * at(1), 'ink', 15, al); s.say(`from the middle: ${fix(h(N / 2))}`, tx, ty + 24, o * Math.max(at(3), end), 'green', 15, al, true); s.say(`pink steps: each × ${fix(r)}`, tx, ty + 48, st * (Math.abs(r - 1) > 0.004 ? 1 : 0), 'pink', 13, al);
      if (bow > 0) { const V = (t) => 236 - t * 6.4; range(0, N).forEach((i) => { s.bar(X(i) - 9, 236, 18, 6.4 * i * (N - i) * bow, 'blue', bow); s.say(String(i * (N - i)), X(i), V(i * (N - i) * bow) - 10, bow, 'ink', 13, 'center'); }); s.say('games until the end: i(N − i)', 200, 30, bow, 'blue', 15, 'center'); }
    },
  },
  '27.5': {
    title: 'From rates to chances',
    beats: [
      { say: 'A lamp fails at rate 1 a year, and is replaced at rate 4. It works now. What is the chance $p(t)$ that it works at time $t$?' },
      { say: 'Ask how $p$ changes in a moment. It loses $1 \\cdot p$ and gains $4 \\cdot (1 - p)$: $p\' = -p + 4(1 - p)$. That is Kolmogorov’s equation: flow in minus flow out.' },
      { say: 'At $p = \\frac45$ the two flows are equal, and nothing changes. That’s the long-run share.' },
      { say: 'The distance from it dies away at the sum of the rates: $p(t) = \\frac45 + \\frac15e^{-5t}$. Large rates forget quickly.' },
      { say: 'For many states write it as one line: $P\'(t) = P(t)\\,Q$, with the table $Q$ of the rates. The solution is $P(t) = e^{tQ} = I + tQ + \\frac{t^2Q^2}{2} + \\cdots$' },
      { say: 'Move both rates. Where does it settle, and how fast?' },
    ],
    controls: [{ id: 'a', label: 'fails at rate', min: 0.5, max: 4, step: 0.5, value: 1, format: (x) => fix(x, 1) }, { id: 'b', label: 'replaced at rate', min: 0.5, max: 6, step: 0.5, value: 4, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), a = end > 0 ? v.a : 1, b = end > 0 ? v.b : 4, L = b / (a + b), p = (t) => L + (1 - L) * Math.exp(-(a + b) * t), X = (t) => 44 + t * 190, Y = (y) => 220 - y * 170, t0 = end > 0 ? 0.7 * end : at(3) > 0 ? 0.9 * at(3) : at(2) > 0 ? 0.9 : 0.12 + 0.12 * at(1), hold = Math.max(at(1), end);
      s.axis(44, 260, 220, [[X(0), '0'], [X(1), '1 year']]); s.up(44, 220, 44, [[Y(0), '0'], [Y(1), '1']]); s.dot(X(0), Y(1), 'yellow', 1, 6); s.curve(p, 0, 1.12, X, Y, 'blue', end > 0 ? 1 : at(3) > 0 ? 1 : Math.max(0.12 * at(0), 0.2 * at(1)), 3); s.dash([[44, Y(L)], [256, Y(L)]], 'green', Math.max(at(2), end), 1.5); s.say(`${fix(L)}`, 258, Y(L), Math.max(at(2), end), 'green', 14); const q = at(2) > 0 && at(3) === 0 && !end ? L : p(t0); s.dot(X(t0), Y(q), 'yellow', hold, 7);
      s.say(`p = ${fix(q)}`, 300, 60, hold, 'yellow', 15, 'left', true); const lo = a * q, ga = b * (1 - q), U = 34; g.arrow([330, 150], [330, 150 + 10 + U * Math.min(lo, 2.4)], { c: 'red', w: 7, o: hold }); g.arrow([366, 150], [366, 150 - 10 - U * Math.min(ga, 1.8)], { c: 'green', w: 7, o: hold }); s.say(`out ${fix(lo)}`, 316, 254, hold, 'red', 13, 'center'); s.say(`in ${fix(ga)}`, 372, 254, hold, 'green', 13, 'center'); s.say('P′ = P Q,  so  P(t) = exp(tQ)', 150, 270, at(4) * (1 - end), 'pink', 14, 'center'); s.say(`forgets at rate ${fix(a + b, 1)}`, 150, 270, end, 'blue', 14, 'center'); s.say(`${fix(L)} + ${fix(1 - L)} · exp(−${fix(a + b, 1)}t)`, 150, 26, Math.max(at(3), end), 'blue', 14, 'center');
    },
  },
  '27.6': {
    title: 'How long until it is empty?',
    beats: [
      { say: 'Three customers in a shop. New ones enter at rate 2 an hour, and are served one by one at rate 3. How long until the shop is empty for the first time?' },
      { say: 'Let $t_n$ be the mean time from $n$ customers. In each state wait first: something happens at rate $2 + 3 = 5$, so after $\\frac15$ of an hour on average.' },
      { say: 'Then it goes down with $\\frac35$ or up with $\\frac25$. So $t_n = \\frac15 + \\frac35t_{n-1} + \\frac25t_{n+1}$.' },
      { say: 'A shortcut: from 3 to 2 takes as long as from 2 to 1, and from 1 to 0. Call that time $m$. Then $t_n = nm$.' },
      { say: 'For $m$: wait $\\frac15$, and with $\\frac25$ you are two steps away: $m = \\frac15 + \\frac25 \\cdot 2m$. So $m = 1$: in general $m = \\frac{1}{\\mu - \\lambda}$.' },
      { say: 'Move the arrivals towards the service rate 3, and see the time run away.' },
    ],
    controls: [{ id: 'l', label: 'arrivals an hour', min: 0, max: 2.75, step: 0.25, value: 2, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), l = end > 0 ? knob(end, v.l, 0.5, 2) : 2, m = 1 / (3 - l), P = range(0, 4).map((i) => [50 + i * 74, 62]); P.forEach((p, i) => { node(s, p, String(i), i === 0 ? 'yellow' : i === 3 ? 'green' : 'blue', 1, 20); if (i < 4 && i > 0) link(s, p, P[i + 1], 'red', at(0), -14, 20); if (i > 0) link(s, p, P[i - 1], 'green', at(0), -14, 20); }); s.say(fix(l, l % 1 ? 2 : 0), 161, 24, at(0), 'red', 14, 'center'); s.say('3', 161, 100, at(0), 'green', 14, 'center'); s.say('…', 376, 62, 1, 'soft', 16, 'center');
      const f = 1 - end; s.say('wait 1/5 hour', 40, 130, at(1) * f, 'ink', 14); s.say('then down with 3/5, up with 2/5', 160, 130, at(2) * f, 'ink', 14); s.say('t = 1/5 + 3/5 · (one less) + 2/5 · (one more)', 40, 152, at(2) * (1 - at(3)) * f, 'pink', 13); s.say('m = 1/5 + 2/5 · 2m,  m = 1', 40, 152, at(4) * f, 'yellow', 15, 'left', true);
      const o = Math.max(at(3), end), unit = Math.min(100, 330 / (3 * m)); range(0, 2).forEach((i) => { s.bar(40 + i * unit * m, 214, unit * m - 3, 26, ['green', 'blue', 'pink'][i], o); s.say(`${3 - i} to ${2 - i}`, 40 + (i + 0.5) * unit * m, 201, o * (unit * m > 34 ? 1 : 0), 'ink', 13, 'center'); }); s.say(`${fix(3 * m, 1)} hours from three customers`, 40, 238, o, 'ink', 14); s.say(`m = 1/(3 − ${fix(l, 2)}) = ${fix(m)}`, 40, 266, end, 'yellow', 15, 'left', true);
    },
  },
  '27.7': {
    title: 'One bridge at a time',
    beats: [
      { say: 'Numbers in a queue go up and down by one. In the long run, how often is the state $n$? Look at one bridge: between $n$ and $n + 1$.' },
      { say: 'The number can’t cross to the right twice without coming back in between. So in the long run both directions are used equally: $\\pi_n\\lambda = \\pi_{n+1}\\mu$.' },
      { say: 'So each state is $\\frac\\lambda\\mu = \\rho$ times the one before, and $\\pi_n = \\pi_0\\,\\rho\\,\\rho\\cdots = \\pi_0\\rho^n$. If the rates differ from bridge to bridge, multiply their quotients one by one.' },
      { say: 'The total must be 1: $\\pi_0 = 1 - \\rho$. The mean number is $L = \\frac{\\rho}{1 - \\rho}$. For $\\rho = 0.6$: 1.5 customers.' },
      { say: 'And the time in the shop by Little’s law $L = \\lambda W$: $W = \\frac{\\rho}{\\lambda(1 - \\rho)} = \\frac{1}{\\mu - \\lambda}$. What counts is the gap between the two rates.' },
      { say: 'Move $\\lambda$, with $\\mu = 5$ served an hour.' },
    ],
    controls: [{ id: 'l', label: '$\\lambda$', min: 0.5, max: 4.75, step: 0.25, value: 3, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), l = end > 0 ? knob(end, v.l, 4.5, 3) : 3, r = l / 5, X = (n) => 46 + n * 42, B = 210, bridge = at(1) * (1 - at(2)) * (1 - end), bars = Math.max(at(2), end); range(0, 7).forEach((n) => { node(s, [X(n), 46], String(n), 'blue', at(0), 14); if (n < 7) { s.arrow([X(n) + 16, 40], [X(n) + 27, 40], 'red', at(0), 1.8); s.arrow([X(n) + 27, 52], [X(n) + 16, 52], 'green', at(0), 1.8); } });
      s.dash([[X(2) + 21, 20], [X(2) + 21, 96]], 'yellow', Math.max(at(0) * (1 - bars), bridge), 2); s.say('as often right as left', X(2) + 30, 100, bridge, 'yellow', 14); s.bar(X(2) - 14, B, 28, 90, 'blue', bridge); s.bar(X(3) - 14, B, 28, 54, 'blue', bridge); s.say('· 3', X(2), B + 14, bridge, 'red', 14, 'center'); s.say('· 5', X(3), B + 14, bridge, 'green', 14, 'center'); s.say('the same flow', X(3) + 24, 180, bridge, 'ink', 13);
      s.axis(30, 370, B, [], bars); range(0, 7).forEach((n) => { const p = (1 - r) * r ** n; s.bar(X(n) - 15, B, 30, p * 150, 'blue', bars * clamp(bars * 9 - n)); s.say(p > 0.005 ? fix(p) : '', X(n), B - p * 150 - 9, bars, 'ink', 12, 'center'); }); s.say(`each bar × ${fix(r)}`, 370, 100, bars, 'pink', 14, 'right'); s.say(`mean number ${fix(r / (1 - r), 1)}`, 40, 244, Math.max(at(3), end), 'yellow', 15, 'left', true); s.say(`time in the shop 1/(5 − ${fix(l, l % 1 ? 2 : 0)}) = ${fix(1 / (5 - l))} h`, 40, 270, Math.max(at(4), end), 'green', 14);
    },
  },
  '27.8': {
    title: 'What an arriving guest sees',
    beats: [
      { say: 'A counter is busy 60% of the time. So does an arriving guest find it busy with chance 0.6? Not always. It depends on how he comes.' },
      { say: 'Say each service takes 6 minutes and one guest comes every 10 minutes, on the dot. Busy 60% of the time, and yet nobody ever finds it busy.' },
      { say: 'But if guests come as a Poisson process, they come at moments that know nothing about the counter: a fair spot check of the clock.' },
      { say: 'Then the share of guests who find it busy is the share of time that it is busy. In short: Poisson arrivals see time averages, PASTA.' },
      { say: 'So in the simple queue an arriving guest finds $n$ others with chance $\\pi_n$, and waits behind $\\frac{\\rho}{1 - \\rho}$ of them on average.' },
      { say: 'Move the length of a service. Poisson checks follow the share of time, punctual ones don’t.' },
    ],
    controls: [{ id: 'd', label: 'service, minutes', min: 1, max: 9, step: 1, value: 6 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), d = end > 0 ? knob(end, v.d, 9, 6) : 6, X = (t) => 40 + t * 5.6, u = pool(278), busy = (t) => t % 10 < d, arr = []; let t = 0, i = 0; while (true) { t += -Math.log(u[i++]) * 2.4; if (t > 60) break; arr.push(t); } const pas = Math.max(at(2), end), hit = arr.filter(busy).length, many = 4000; let c = 0; for (let k = 0; k < many; k++) if (busy(u[k + 50] * 600)) c++;
      s.say('the counter', 40, 40, 1, 'soft', 13); range(0, 5).forEach((k) => { s.box(X(k * 10), 54, 56, 26, 'soft', at(0), 0.05, 1); s.bar(X(k * 10), 80, d * 5.6 * at(0), 26, 'red', at(0), 0.6); }); s.say(`busy ${fix(10 * d, 0)}% of the time`, 376, 40, at(0), 'red', 14, 'right');
      const pu = Math.max(at(1), end); range(0, 5).forEach((k) => s.arrow([X(k * 10) + 0.5, 122], [X(k * 10) + 0.5, 84], 'yellow', pu, 2)); s.say('on the dot: each finds it free', 40, 138, pu, 'yellow', 14); arr.forEach((a) => s.arrow([X(a), 206], [X(a), 168], busy(a) ? 'red' : 'green', pas, 2)); s.box(40, 154, 336, 8, 'soft', pas, 0.05, 0.5); range(0, 5).forEach((k) => s.bar(X(k * 10), 162, d * 5.6, 8, 'red', pas, 0.6)); s.say(`Poisson: ${hit} of ${arr.length} find it busy`, 40, 224, pas, 'ink', 14); s.say(`of 4000 such guests: ${pct(c / many, 1)}`, 40, 252, Math.max(at(3), end), 'green', 15, 'left', true); s.say('chance to find n others: πₙ', 40, 278, at(4) * (1 - end), 'pink', 14);
    },
  },
  '27.9': {
    title: 'A network as if every queue were alone',
    beats: [
      { say: 'Guests go first to the till, then half of them to the coffee bar, and a fifth of those come back to the till. Two queues that feed each other. How long are they?' },
      { say: 'First only the flows. What comes to the till: 4 an hour from outside and what returns from the bar. Set up what comes in for each: $a = 4 + \\frac15b$ and $b = \\frac12a$.' },
      { say: 'Solve: $a = \\frac{4}{1 - 0.1} = 4.44$ and $b = 2.22$. These are the true arrival rates, loops included.' },
      { say: 'Jackson’s theorem: in the long run each queue looks like a simple queue with its own load $\\rho = \\frac a\\mu$, and the two numbers are independent.' },
      { say: 'So multiply: $P(m \\text{ at the till}, n \\text{ at the bar}) = (1 - \\rho_1)\\rho_1^m\\,(1 - \\rho_2)\\rho_2^n$. It needs Poisson arrivals, exponential service and fixed chances for the way.' },
      { say: 'Move the arrivals. Which queue gives way first?' },
    ],
    controls: [{ id: 'g', label: 'from outside, an hour', min: 1, max: 5, step: 0.5, value: 4, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), ext = end > 0 ? knob(end, v.g, 1.5, 4) : 4, a = ext / 0.9, b = a / 2, r = [a / 6, b / 4], T = [120, 60], K = [280, 60], sol = Math.max(at(2), end); s.box(80, 36, 80, 48, 'blue', at(0), 0.3); s.box(240, 36, 80, 48, 'pink', at(0), 0.3); s.say('till', 120, 52, at(0), 'ink', 14, 'center', true); s.say('coffee', 280, 52, at(0), 'ink', 14, 'center', true); s.say('6 an hour', 120, 70, at(0), 'soft', 12, 'center'); s.say('4 an hour', 280, 70, at(0), 'soft', 12, 'center');
      s.arrow([20, 60], [76, 60], 'green', at(0), 3); s.say(fix(ext, 1), 44, 44, at(0), 'green', 14, 'center'); s.arrow([162, 60], [236, 60], 'yellow', at(0), 3); s.say('½', 200, 46, at(0), 'yellow', 14, 'center'); s.line([[280, 86], [280, 108], [120, 108]], 'red', at(0), 2.5); s.arrow([120, 108], [120, 88], 'red', at(0), 2.5); s.say('⅕ come back', 200, 122, at(0), 'red', 13, 'center'); const eq = Math.max(at(1), end); s.say(`a = ${fix(ext, 1)} + b/5`, 24, 150, eq * (1 - end * 0), 'blue', 14); s.say('b = a/2', 24, 172, eq, 'pink', 14); s.say(`a = ${fix(a)}`, 150, 150, sol, 'blue', 15, 'left', true); s.say(`b = ${fix(b)}`, 150, 172, sol, 'pink', 15, 'left', true); const j = Math.max(at(3), end); s.say(`load ${fix(a)}/6 = ${fix(r[0])}`, 240, 150, j, 'blue', 13); s.say(`load ${fix(b)}/4 = ${fix(r[1])}`, 240, 172, j, 'pink', 13);
      const p = r.map((x) => range(0, 6).map((n) => (1 - x) * x ** n)), m = Math.max(at(4), end); [[0, 'blue', 30], [1, 'pink', 140]].forEach(([k, c, x0]) => { s.axis(x0, x0 + 96, 276, [], j); p[k].forEach((q, n) => s.bar(x0 + 2 + n * 13.4, 276, 11, Math.min(q * 110, 84), c, j)); }); s.grid(6, 6, 266, 196, 14, 14, (i, q) => ({ c: 'yellow', fill: Math.min(1, p[0][i] * p[1][q] * 5), size: 1 }), m); s.say('both', 356, 240, m, 'yellow', 13);
    },
  },
};

/** Two copies of a small walk on five states, one from state 1 and one spread like pi: one pair to show, the share of 400 pairs still apart, and the true distance. */
const MEET = memo(() => {
  const P = [[0.5, 0.5, 0, 0, 0], [0.4, 0.2, 0.4, 0, 0], [0, 0.4, 0.2, 0.4, 0], [0, 0, 0.4, 0.2, 0.4], [0, 0, 0, 0.5, 0.5]], u = pool(246); let k = 0; const go = (i) => { let x = u[k++ % 20000]; for (let j = 0; j < 5; j++) { x -= P[i][j]; if (x < 0) return j; } return i; };
  let pi = [0.2, 0.2, 0.2, 0.2, 0.2]; for (let i = 0; i < 300; i++) pi = step(pi, P); const draw = () => { let x = u[k++ % 20000]; for (let j = 0; j < 5; j++) { x -= pi[j]; if (x < 0) return j; } return 4; }, apart = Array(31).fill(0); let show = null;
  for (let r = 0; r < 400; r++) { let a = 0, b = draw(), t = a === b ? 0 : -1; const A = [a], B = [b]; for (let n = 1; n <= 30; n++) { if (t < 0) { apart[n - 1]++; a = go(a); b = go(b); if (a === b) t = n; } else { a = go(a); b = a; } A.push(a); B.push(b); } if (t < 0) apart[30]++; if (!show && t >= 7 && t <= 10) show = { a: A, b: B, t }; }
  let d = [1, 0, 0, 0, 0]; const gap = []; for (let n = 0; n <= 30; n++) { gap.push(total(d.map((x, i) => Math.abs(x - pi[i]))) / 2); d = step(d, P); } return { show, apart: apart.map((x) => x / 400), gap };
});
/** Distance from mixed when one of n coins is tossed afresh at every step, started from all heads: the number of heads carries it all. */
/** The distance from mixed against time in units of ½ n ln n. Few coins: exactly. Many: each coin is still untouched with chance 1/n^(t/2), and the count of heads is close to normal. */
const FALL = memo((n) => { const T = n < 81 ? COINS(n) : null, unit = 0.5 * n * Math.log(n); return range(0, 176).map((i) => { const t = i / 80; return [t, T ? mix(T[Math.min(T.length - 1, Math.floor(t * unit))], T[Math.min(T.length - 1, Math.floor(t * unit) + 1)], (t * unit) % 1) : 2 * Phi(Math.min(8, n ** ((1 - t) / 2) / 2)) - 1]; }); });
const COINS = memo((n) => { let d = Array(n + 1).fill(0); d[n] = 1; const w = range(0, n).map((k) => C(n, k) / 2 ** n), out = [], T = Math.ceil(n * Math.log(n) * 1.1) + 1; for (let t = 0; t <= T; t++) { let s = 0; for (let k = 0; k <= n; k++) s += Math.abs(d[k] - w[k]); out.push(s / 2); const e = Array(n + 1).fill(0); for (let k = 0; k <= n; k++) { const x = d[k]; if (!x) continue; if (k) e[k - 1] += (x * k) / (2 * n); if (k < n) e[k + 1] += (x * (n - k)) / (2 * n); e[k] += x / 2; } d = e; } return out; });
