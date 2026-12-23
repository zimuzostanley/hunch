// Problems you do rather than type: matrix cards, aiming, bets. No page in here.
import { fmt as f, int, pick, until } from './easy.js';

// ---------- Matrices. [a, b, c, d] has rows (a b) and (c d).
export const apply = ([a, b, c, d], [x, y]) => [a * x + b * y, c * x + d * y];
export const times = (p, q) => [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3]];
export const det = ([a, b, c, d]) => a * d - b * c;
export const pt = ([x, y]) => `(${f(x)}, ${f(y)})`;
export const same = (p, q) => p.every((x, i) => Math.abs(x - q[i]) < 1e-6);
export const mtx = (m) => `[${f(m[0])} ${f(m[1])}; ${f(m[2])} ${f(m[3])}]`;
const SIMPLE = [[0, -1, 1, 0], [0, 1, -1, 0], [2, 0, 0, 1], [1, 0, 0, 2], [-1, 0, 0, 1], [1, 0, 0, -1], [0, 1, 1, 0], [1, 1, 0, 1], [1, 0, 1, 1]];
const MORE = [...SIMPLE, [1, -1, 0, 1], [1, 0, -1, 1], [2, 1, 1, 1], [1, 1, 1, 0], [1, 2, 0, 1], [1, -1, 1, 0], [0, 1, 1, 1], [1, 0, 2, 1], [1, 1, -1, 1]];
const LIM = 8, fits = (p) => Math.max(...p.map(Math.abs)) <= LIM;
export const run = (cards, order, starts) => order.reduce((ps, i) => ps.map((p) => apply(cards[i], p)), starts);
/** Every order of `k` different cards. */
export function orders(n, k) { if (!k) return [[]]; return orders(n, k - 1).flatMap((o) => Array.from({ length: n }, (_, i) => i).filter((i) => !o.includes(i)).map((i) => [...o, i])); }
export const solutions = (q) => orders(q.cards.length, q.k).filter((o) => run(q.cards, o, q.starts).every((p, i) => same(p, q.goals[i])));

/** k cards of n, in order, carrying `pts` points home. Never solvable with fewer. */
function cards(r, { k, n, pts, from }) {
  for (;;) {
    const deck = []; while (deck.length < n) { const m = pick(r, from); if (!deck.some((d) => same(d, m))) deck.push(m); }
    const starts = pts === 1 ? [[int(r, -3, 3), int(r, -3, 3)]] : [[int(r, -2, 3), int(r, -2, 3)], [int(r, -3, 2), int(r, -2, 3)]];
    if (starts.some((p) => !p[0] || !p[1]) || (pts === 2 && !det([starts[0][0], starts[1][0], starts[0][1], starts[1][1]]))) continue;
    const order = pick(r, orders(n, k)); let at = starts, ok = true;
    for (const i of order) { at = at.map((p) => apply(deck[i], p)); if (!at.every(fits)) { ok = false; break; } }
    if (!ok || at.some((p, i) => same(p, starts[i]))) continue;
    const q = { cards: deck, starts, goals: at, k };
    if (solutions(q).length > (k > 2 ? 2 : 1)) continue;
    if (Array.from({ length: k - 1 }, (_, j) => j + 1).some((j) => solutions({ ...q, k: j }).length)) continue;
    return q;
  }
}
const cardSteps = (q) => { const o = solutions(q)[0]; let at = q.starts; return [...o.map((i) => { const next = at.map((p) => apply(q.cards[i], p)), s = `${mtx(q.cards[i])} takes ${at.map(pt).join(' and ')} to ${next.map(pt).join(' and ')}`; at = next; return s; }), 'Each new point is x times the first column plus y times the second.']; };
/** Write the one matrix that carries both points home. */
function forge(r, l) {
  const m = until(() => Array.from({ length: 4 }, () => int(r, -3, 3)), (x) => det(x) && x.filter((v) => !v).length < 2);
  const S = l === 1 ? [[1, 0], [0, 1]] : l === 2 ? pick(r, [[[2, 0], [0, -1]], [[1, 0], [1, 1]], [[1, 1], [0, 1]], [[-1, 0], [0, 2]]]) : pick(r, [[[1, 1], [1, -1]], [[2, 1], [1, 1]], [[1, 2], [1, 1]], [[2, 1], [1, -1]], [[3, 1], [1, 1]]]);
  const goals = S.map((p) => apply(m, p)); if (!goals.every(fits)) return forge(r, l);
  const [p, q] = S, D = p[0] * q[1] - p[1] * q[0], e1 = [q[1] / D, -p[1] / D], c1 = [m[0], m[2]], c2 = [m[1], m[3]];
  const comb = (a, b) => `${f(a)} × ${pt(p)} + ${f(b)} × ${pt(q)}`;
  return { starts: S, goals, m, steps: l === 1 ? [`The first column is where (1, 0) lands: ${pt(c1)}.`, `The second is where (0, 1) lands: ${pt(c2)}.`] : [`The columns are where (1, 0) and (0, 1) land, so build those from the points you have.`, `(1, 0) = ${comb(...e1)}, so it lands on ${pt(c1)}.`, `(0, 1) = ${comb(-q[0] / D, p[0] / D)}, so it lands on ${pt(c2)}.`] };
}
function undo(r) {
  const m = until(() => Array.from({ length: 4 }, () => int(r, -3, 4)), (x) => Math.abs(det(x)) === 1 && x.filter((v) => !v).length < 2), D = det(m), inv = [m[3] / D, -m[1] / D, -m[2] / D, m[0] / D].map((x) => x || 0);
  const goals = [[1, 0], [0, 1]], starts = goals.map((p) => apply(m, p));
  return { starts, goals, m: inv, was: m, steps: [`The matrix ${mtx(m)} moved the points here. Its determinant is ${f(D)}.`, 'To undo it, swap the top left with the bottom right, flip the sign of the other two, and divide by the determinant.', `That gives ${mtx(inv)}`] };
}
function eigenAim(r) {
  const D = [[1, 0], [0, 1], [1, 1], [1, -1], [2, 1], [1, 2], [-1, 2], [2, -1]];
  for (;;) {
    const u = pick(r, D), w = pick(r, D), d = u[0] * w[1] - u[1] * w[0], k = int(r, 2, 4), l = pick(r, [-1, 1, -2, 0]); if (!d) continue;
    const m = [(k * u[0] * w[1] - l * w[0] * u[1]) / d, ((l - k) * u[0] * w[0]) / d, ((k - l) * u[1] * w[1]) / d, (l * u[0] * w[1] - k * w[0] * u[1]) / d].map((x) => x || 0);
    if (!m.every((x) => Number.isInteger(x) && Math.abs(x) < 7) || (!m[1] && !m[2])) continue;
    const a = [u, w].map(bearing);
    return { m, answers: a.flatMap((x) => [x, norm(x + 180)]), tol: 4, bearingOnly: true, lines: [{ v: u, l: k }, { v: w, l }], steps: [`The eigenvalues add to ${f(m[0] + m[3])} and multiply to ${f(det(m))}, so they’re ${f(k)} and ${f(l)}.`, `${pt(u)} goes to ${pt(apply(m, u))}, which is ${f(k)} times itself. That’s ${Math.round(a[0])}°.`, `${pt(w)} goes to ${pt(apply(m, w))}, which is ${f(l)} times itself. That’s ${Math.round(a[1])}°.`] };
  }
}

// ---------- Aiming. Angles run anticlockwise from the right, in degrees.
export const norm = (d) => ((d % 360) + 360) % 360;
export const bearing = ([x, y]) => norm((Math.atan2(y, x) * 180) / Math.PI);
export const gap = (a, b) => { const d = Math.abs(norm(a) - norm(b)); return Math.min(d, 360 - d); };
const polar = (d, n) => [n * Math.cos((d * Math.PI) / 180), n * Math.sin((d * Math.PI) / 180)];
const TRI = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [1, 1, Math.SQRT2], [1, 2, Math.sqrt(5)], [2, 1, Math.sqrt(5)], [2, 3, Math.sqrt(13)], [3, 2, Math.sqrt(13)], [1, 3, Math.sqrt(10)], [3, 1, Math.sqrt(10)], [7, 24, 25], [24, 7, 25], [20, 21, 29], [21, 20, 29]];
const ways = ([x, y]) => `${f(Math.abs(x))} ${x < 0 ? 'left' : 'right'} and ${f(Math.abs(y))} ${y < 0 ? 'down' : 'up'}`;
const toPolar = ([x, y]) => { const a = bearing([x, y]), small = (Math.atan2(Math.abs(y), Math.abs(x)) * 180) / Math.PI, d = Math.hypot(x, y); return [`Distance: √(${f(Math.abs(x))}² + ${f(Math.abs(y))}²) = ${Math.round(d)}`, `tan is ${f(Math.abs(y))} ÷ ${f(Math.abs(x))} = ${f(Math.abs(y / x))}, which is about ${Math.round(small)}°.`, ...(Math.round(a) !== Math.round(small) ? [`It points ${x < 0 ? 'left' : 'right'} and ${y < 0 ? 'down' : 'up'}, so from the right that’s ${Math.round(a)}°.`] : [])]; };
const spot = (r) => { const [x, y, h] = pick(r, TRI), k = until(() => (h > 20 ? 1 : 5) * int(r, 1, 60), (n) => n * h >= 90 && n * h <= 300); return [x * k * pick(r, [1, -1]), y * k * pick(r, [1, -1])]; };
const reach = (t, more) => ({ target: t, answers: [bearing(t)], range: Math.hypot(...t), tol: 4, ...more });
const aims = {
  vector: (r, l) => { const t = l === 1 ? spot(r).map(Math.abs) : spot(r); return reach(t, { ask: `The target is ${ways(t)}. Set the angle and the distance.`, steps: toPolar(t) }); },
  relay: (r) => { for (;;) { const b = [40 * int(r, -4, 4), 40 * int(r, -4, 4)], d = pick(r, [30, 45, 60, 120, 135, 150, 210, 240, 300, 330]), n = 20 * int(r, 4, 9), v = polar(d, n), t = [b[0] + v[0], b[1] + v[1]]; if (!b[0] || !b[1] || Math.hypot(...t) > 300 || Math.hypot(...t) < 80 || Math.min(...t.map(Math.abs)) < 25) continue; const R = t.map(Math.round); return reach(t, { beacon: b, ask: `A beacon is ${ways(b)}. From the beacon, the target is ${n} away at ${d}°. Set your own angle and distance.`, steps: [`From the beacon: across ${n} × cos ${d}° = ${Math.round(v[0])}, up ${n} × sin ${d}° = ${Math.round(v[1])}.`.replace(/-/g, '−'), `Add the beacon: the target is ${ways(R)}.`, ...toPolar(R)] }); } },
  lead: (r) => { for (;;) { const p = [20 * int(r, -10, 10), 20 * int(r, -10, 10)], v = [2 * int(r, -4, 4), 2 * int(r, -4, 4)], s = 10 * int(r, 1, 2), t = [p[0] + s * v[0], p[1] + s * v[1]]; if (!p[0] || !p[1] || !t[0] || !t[1] || Math.hypot(...v) < 5 || gap(bearing(p), bearing(t)) < 12 || Math.hypot(...t) < 80 || Math.hypot(...t) > 300) continue; const say = [v[0] && `${Math.abs(v[0])} ${v[0] < 0 ? 'left' : 'right'}`, v[1] && `${Math.abs(v[1])} ${v[1] < 0 ? 'down' : 'up'}`].filter(Boolean).join(' and '); return reach(t, { from: p, ask: `The target is ${ways(p)}, moving ${say} every second. Your shot lands in ${s} seconds. Aim where it will be.`, steps: [`In ${s} seconds it moves ${s} times that, so it will be ${ways(t)}.`, ...toPolar(t)] }); } },
  bounce: (r, l) => { for (;;) { const W = 20 * int(r, 4, 9), t = [20 * int(r, -5, 7), 20 * int(r, -8, 8)], H = l === 2 ? 20 * int(r, 4, 9) : null; if (t[0] > W - 40 || Math.abs(t[1]) < 40) continue; if (H && t[1] > H - 40) continue; const im = [2 * W - t[0], H ? 2 * H - t[1] : t[1]]; if (Math.hypot(...im) > 420) continue; const y = (W * im[1]) / im[0]; if (H && Math.abs(y - H) < 14) continue; return { target: t, image: im, wall: W, roof: H, answers: [bearing(im)], tol: 3, bearingOnly: true, ask: `Hit the target off the ${H ? 'right wall and the ceiling, one bounce each' : 'right wall, one bounce'}. The wall is ${W} to the right${H ? ` and the ceiling ${H} up` : ''}. The target is ${ways(t)}. Set the angle.`, steps: [`A bounce looks like a straight line in a mirror, so aim at the reflection.`, `The reflection is ${im[0]} right${H ? '' : ` (2 × ${W} ${t[0] < 0 ? '+' : '−'} ${Math.abs(t[0])})`} and ${Math.abs(im[1])} ${im[1] < 0 ? 'down' : 'up'}.`, `tan is ${Math.abs(im[1])} ÷ ${im[0]} = ${f(Math.abs(im[1]) / im[0])}, so ${Math.round(bearing(im))}°.`] }; } },
  value: (r) => { const [fn, d, v] = pick(r, [['sin', 30, '½'], ['sin', 45, '√2/2'], ['sin', 60, '√3/2'], ['cos', 60, '½'], ['cos', 45, '√2/2'], ['cos', 30, '√3/2']]), n = r() < 0.7, s = fn === 'sin', two = s ? (n ? [180 + d, 360 - d] : [d, 180 - d]) : n ? [180 - d, 180 + d] : [d, 360 - d], i = int(r, 0, 1), real = (s ? Math.cos : Math.sin)((two[i] * Math.PI) / 180) > 0 ? 'positive' : 'negative'; return { answers: [two[i]], tol: 4, bearingOnly: true, circle: true, ask: `Point to the angle where ${fn} is ${n ? '−' : ''}${v} and ${s ? 'cos' : 'sin'} is ${real}.`, steps: [`${fn} is how far ${s ? 'up' : 'right'} the tip is. It’s ${n ? '−' : ''}${v} at ${two[0]}° and ${two[1]}°.`, `Only ${two[i]}° has a ${real} ${s ? 'cos' : 'sin'}.`] }; },
  radians: (r) => { const [n, k] = pick(r, [[5, 6], [7, 6], [3, 4], [5, 4], [7, 4], [2, 3], [4, 3], [5, 3], [11, 6], [-2, 3], [-3, 4], [-5, 6], [13, 6], [11, 4], [17, 6], [-7, 6]]), a = (180 * n) / k; return { answers: [norm(a)], tol: 4, bearingOnly: true, circle: true, ask: `Point to ${n < 0 ? '−' : ''}${Math.abs(n)}π/${k} radians.`, steps: [`π is 180°, so π/${k} is ${180 / k}°, and ${f(n)} of those is ${f(a)}°.`, ...(norm(a) !== a ? [`Whole turns don’t change where you point, so that’s ${norm(a)}°.`] : [])] }; },
};

// ---------- Bets. p is exact; play(r) deals it once and says what came up.
const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; };
const die = (r) => int(r, 1, 6), roll = (r, n) => Array.from({ length: n }, () => die(r));
export const pc = (p) => `${f(Math.round(p * 1000) / 10)}%`;
export const bets = {
  six: { rating: 1100, of: [2, 3, 4, 5, 6], ask: (n) => `At least one six in ${n} rolls`, p: (n) => 1 - (5 / 6) ** n, play: (r, n) => { const x = roll(r, n); return [x.includes(6), x.join(', ')]; }, why: (n) => [`Work out missing every time: 5/6 multiplied ${n} times is ${pc((5 / 6) ** n)}.`] },
  total: { rating: 1150, of: [5, 6, 7, 8, 9, 10], ask: (n) => `Two dice add to ${n} or more`, p: (n) => { let k = 0; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) if (a + b >= n) k++; return k / 36; }, play: (r, n) => { const x = roll(r, 2); return [x[0] + x[1] >= n, x.join(' + ')]; }, why: (n) => { const w = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((s) => s >= n).map((s) => 6 - Math.abs(s - 7)); return [`Out of 36 rolls, count the ways for each total from ${n} to 12: ${w.join(' + ')} = ${w.reduce((a, b) => a + b)}.`]; } },
  high: { rating: 1250, of: [4, 5, 6], ask: (n) => `The higher of two dice is ${n === 6 ? 'a 6' : `${n} or more`}`, p: (n) => 1 - ((n - 1) / 6) ** 2, play: (r, n) => { const x = roll(r, 2); return [Math.max(...x) >= n, x.join(' and ')]; }, why: (n) => [`It fails only when both are under ${n}: ${n - 1}/6 × ${n - 1}/6 = ${(n - 1) ** 2}/36.`] },
  colour: { rating: 1300, of: [1, 2], ask: (n) => (n === 1 ? 'Two cards from a full deck are the same suit' : 'Two cards from a full deck are the same colour'), p: (n) => (n === 1 ? 12 / 51 : 25 / 51), play: (r, n) => { const a = int(r, 0, 51), b = until(() => int(r, 0, 51), (x) => x !== a), s = (x) => Math.floor(x / 13), S = ['♠', '♥', '♦', '♣'], red = (x) => [1, 2].includes(s(x)); return [n === 1 ? s(a) === s(b) : red(a) === red(b), `${S[s(a)]} ${S[s(b)]}`]; }, why: (n) => [`Whatever the first card is, ${n === 1 ? 12 : 25} of the 51 left match it.`] },
  exact: { rating: 1350, of: [4, 6, 8, 10], ask: (n) => `Exactly ${n / 2} heads in ${n} flips`, p: (n) => choose(n, n / 2) / 2 ** n, play: (r, n) => { let h = 0; for (let i = 0; i < n; i++) h += r() < 0.5; return [h === n / 2, `${h} heads`]; }, why: (n) => [`${n} choose ${n / 2} = ${choose(n, n / 2)} ways, out of ${f(2 ** n)}.`, 'Half is the likeliest count, but its neighbours take most of the chance.'] },
  door: { rating: 1400, of: [3, 4, 5], ask: (n) => `${n} doors, one prize. You pick one. The host, who knows, opens ${n === 3 ? 'an empty one' : `${n - 2} empty ones`}. You switch and win`, p: (n) => (n - 1) / n, play: (r, n) => { const x = int(r, 1, n) !== int(r, 1, n); return [x, x ? 'prize behind the other door' : 'your first door had it']; }, why: (n) => [`Your first pick is right 1 time in ${n}. The host never changes that.`, `So the only other shut door has it ${n - 1} times in ${n}.`] },
  kids: { rating: 1500, of: [2, 3], ask: (n) => `A family with ${n} children has at least one girl. All ${n} are girls`, p: (n) => 1 / (2 ** n - 1), play: (r, n) => { const x = until(() => Array.from({ length: n }, () => (r() < 0.5 ? 'girl' : 'boy')), (k) => k.includes('girl')); return [!x.includes('boy'), x.join(', ')]; }, why: (n) => [`There are ${2 ** n} equally likely families, and “at least one girl” only rules out all boys.`, `One of the ${2 ** n - 1} left is all girls.`] },
  bag: { rating: 1450, of: [[3, 3], [4, 2], [5, 3], [6, 2], [5, 5], [7, 3]], ask: ([a, b]) => `A bag has ${a} red and ${b} blue. You take two, and they match`, p: ([a, b]) => (a * (a - 1) + b * (b - 1)) / ((a + b) * (a + b - 1)), play: (r, [a, b]) => { const n = a + b, x = int(r, 0, n - 1), y = until(() => int(r, 0, n - 1), (k) => k !== x), c = (k) => (k < a ? 'red' : 'blue'); return [c(x) === c(y), `${c(x)}, ${c(y)}`]; }, why: ([a, b]) => [`Both red: ${a} × ${a - 1}. Both blue: ${b} × ${b - 1}. That’s ${a * (a - 1) + b * (b - 1)} of ${a + b} × ${a + b - 1} = ${(a + b) * (a + b - 1)}.`] },
  birthday: { rating: 1550, of: [12, 16, 20, 23, 27, 32, 38], ask: (n) => `In a room of ${n} people, two share a birthday`, p: (n) => { let q = 1; for (let i = 0; i < n; i++) q *= (365 - i) / 365; return 1 - q; }, play: (r, n) => { const d = Array.from({ length: n }, () => int(r, 1, 365)), k = n - new Set(d).size; return [k > 0, k ? 'a shared birthday' : 'all different']; }, why: (n) => [`${n} people make ${f((n * (n - 1)) / 2)} pairs, and any pair will do.`, `Each pair misses 364 times in 365, so roughly 0.9973 multiplied ${f((n * (n - 1)) / 2)} times is the chance of none.`] },
  race: { rating: 1650, of: [1, 2], ask: (n) => `You and I take turns to roll a die until someone gets a six. You go ${n === 1 ? 'first' : 'second'}, and win`, p: (n) => (n === 1 ? 6 / 11 : 5 / 11), play: (r, n) => { let i = 1; while (die(r) !== 6) i++; return [i % 2 === n % 2, `six on roll ${i}`]; }, why: (n) => ['Let x be the first player’s chance. They win at once 1/6 of the time. Otherwise the roles swap: x = 1/6 + 5/6 × (1 − x).', `So x = 6/11${n === 1 ? '' : ', and going second leaves 5/11'}.`] },
  hats: { rating: 1750, of: [4, 5, 6, 8], ask: (n) => `${n} people’s hats are handed back at random, and at least one person gets their own`, p: (n) => { let q = 0, k = 1; for (let i = 0; i <= n; i++) { q += (i % 2 ? -1 : 1) / k; k *= i + 1; } return 1 - q; }, play: (r, n) => { const h = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = int(r, 0, i); [h[i], h[j]] = [h[j], h[i]]; } const k = h.filter((x, i) => x === i).length; return [k > 0, `${k || 'nobody'} got their own`]; }, why: () => ['On average exactly one person gets their own, but sometimes that’s two or three people at once.', 'Adding and subtracting the overlaps gives 1 − ½ + ⅙ − …, which settles very quickly near 63%.'] },
  coin: { rating: 1800, of: [[10, 3], [10, 4], [20, 4], [20, 5], [50, 5], [100, 6]], ask: ([n, k]) => `${n} coins, and one of them has two heads. You take one at random and it lands heads ${k} times running. It’s the two-headed one`, p: ([n, k]) => 2 ** k / (2 ** k + n - 1), play: (r, [n, k]) => { for (;;) { const odd = int(r, 1, n) === 1; let ok = true; for (let i = 0; i < k && ok; i++) ok = odd || r() < 0.5; if (ok) return [odd, odd ? 'two heads' : 'an ordinary coin']; } }, why: ([n, k]) => [`An ordinary coin does this 1 time in ${2 ** k}. The odd one always does.`, `So weigh them: the odd coin counts ${2 ** k}, and the ${n - 1} others count 1 each. ${2 ** k} out of ${2 ** k + n - 1}.`] },
  test: { rating: 1850, of: [[10, 90, 10], [50, 90, 5], [20, 80, 10], [100, 99, 1], [25, 95, 5]], ask: ([n, s, w]) => `1 in ${n} has a disease. A test catches ${s}% of them and wrongly flags ${w}% of healthy people. You test positive, and you have it`, p: ([n, s, w]) => s / (s + (n - 1) * w), play: (r, [n, s, w]) => { for (;;) { const ill = r() < 1 / n; if (r() < (ill ? s : w) / 100) return [ill, ill ? 'ill' : 'healthy, a false alarm']; } }, why: ([n, s, w]) => [`Picture ${f(100 * n)} people. 100 are ill and ${s} of them test positive.`, `Of the ${f(100 * (n - 1))} healthy, ${f((n - 1) * w)} test positive too. So ${s} out of ${f(s + (n - 1) * w)}.`] },
  streak: { rating: 1900, of: [20, 30, 50, 75, 100], ask: (n) => `Somewhere in ${n} coin flips, 5 or more in a row are the same`, p: (n) => { let q = [0, 1, 0, 0, 0], done = 0; for (let i = 1; i < n; i++) { const z = [0, 0, 0, 0, 0]; for (let j = 1; j < 5; j++) { z[1] += q[j] / 2; if (j === 4) done += q[j] / 2; else z[j + 1] += q[j] / 2; } q = z; } return done; }, play: (r, n) => { let b = 0, k = 0, last; for (let i = 0; i < n; i++) { const x = r() < 0.5; k = x === last ? k + 1 : 1; last = x; b = Math.max(b, k); } return [b >= 5, `longest run ${b}`]; }, why: (n) => [`A given group of 5 matches only 1 time in 16, but there are ${n - 4} places to start.`, 'Runs overlap, so it isn’t simple multiplying, but real luck is far streakier than it feels.'] },
};
/** Long-run growth of your money, staking share s at chance p for b times the stake. */
export const growth = (p, b, s) => p * Math.log(1 + b * s) + (1 - p) * Math.log(1 - s);
export const best = (p, b) => Math.max(0, p - (1 - p) / b);
export const betRight = (q, s) => (q.edge > 0 ? s > 0 && growth(q.p, q.pays, s) > 0 : s === 0);
function bet(r, id) {
  const x = bets[id];
  for (;;) {
    const of = pick(r, x.of), p = x.p(of), fair = (1 - p) / p, raw = fair * (r() < 0.55 ? 1.2 + r() * 0.45 : 0.58 + r() * 0.25), pays = raw >= 1 ? Math.round(raw * 10) / 10 : Math.round(raw * 20) / 20;
    const edge = p * pays - (1 - p); if (Math.abs(edge) < 0.06 || pays < 0.05) continue;
    const k = best(p, pays), win = Math.round(pays * 100);
    return { id, of, p, pays, edge, ask: x.ask(of), steps: [...x.why(of), `So it happens ${pc(p)} of the time.`, `Staking £100, on average you win ${f(p * 100)}% × £${win} and lose ${f((1 - p) * 100)}% × £100: ${edge > 0 ? 'up' : 'down'} £${f(Math.round(Math.abs(edge) * 100))} a go.`, edge > 0 ? `The stake that grows your money fastest is edge ÷ odds, ${pc(k)} of it. Stake more than about twice that and even a good bet shrinks your money over time.` : 'No stake size fixes a losing bet, so pass.'] };
  }
}

const card = (o) => (r) => { const q = cards(r, o); return { kind: 'cards', ...q, steps: cardSteps(q) }; };
const S = SIMPLE, M = MORE;
export const linear = {
  cards: ['Compose transformations', [[1150, 45, card({ k: 2, n: 3, pts: 1, from: S })], [1400, 70, card({ k: 2, n: 4, pts: 1, from: M })], [1650, 110, card({ k: 3, n: 4, pts: 1, from: M })]]],
  pair: ['Move two points at once', [[1500, 90, card({ k: 2, n: 4, pts: 2, from: M })], [1850, 150, card({ k: 3, n: 5, pts: 2, from: M })], [2150, 240, card({ k: 4, n: 5, pts: 2, from: M })]]],
  forge: ['Write the matrix yourself', [1, 2, 3].map((l) => [[1100, 1350, 1700][l - 1], [30, 50, 90][l - 1], (r) => ({ kind: 'forge', ...forge(r, l) })])],
  undo: ['Undo a matrix', [[1550, 60, (r) => ({ kind: 'forge', ...undo(r) })]]],
  steady: ['Eigenvectors by eye', [[1750, 80, (r) => ({ kind: 'aim', eigen: true, ask: 'Point in a direction this matrix doesn’t turn.', ...eigenAim(r) })]]],
};
const aim = (id, rating, secs, l) => [rating, secs, (r) => ({ kind: 'aim', ...aims[id](r, l) })];
export const trig = {
  value: ['Sine and cosine on the circle', [aim('value', 1250, 20)]],
  radians: ['Radians', [aim('radians', 1200, 15)]],
  vector: ['Angle and distance from coordinates', [aim('vector', 1150, 40, 1), aim('vector', 1350, 45, 2)]],
  relay: ['Add two vectors', [aim('relay', 1650, 90)]],
  lead: ['Lead a moving target', [aim('lead', 1550, 75)]],
  bounce: ['Bounce off a wall', [aim('bounce', 1600, 70, 1), aim('bounce', 1950, 110, 2)]],
};
const NAMES = { six: 'At least one', total: 'Dice totals', high: 'The higher of two', colour: 'Drawing cards', exact: 'Exactly half', door: 'The host opens a door', kids: 'What you’re told matters', bag: 'Drawing without putting back', birthday: 'Shared birthdays', race: 'Taking turns', hats: 'Nobody gets their own', coin: 'Update on evidence', test: 'False alarms', streak: 'Streaks' };
export const chance = Object.fromEntries(Object.entries(bets).map(([id, x]) => [id, [NAMES[id], [[x.rating, 60, (r) => ({ kind: 'bet', ...bet(r, id), id: undefined, bet: id })]]]]));
