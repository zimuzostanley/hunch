// All the maths in Hunch, with no page in it. A question is plain data
// ({skill, ...numbers}); everything shown about it is worked out from that.
import { circle, fmt, int, pick, proofs, until, words } from './more.js';
export { fmt };

// ---------- Arithmetic: a and b in, the sum, the quick route and a picture out.
// Figures: {bar:[{v,label,off}]} is a length cut up; {area:{cols,rows,off}} is a rectangle.
const sums = {
  onepct: {
    name: '7% through 1%', secs: 6,
    make: (r, l) => ({ a: pick(r, l === 1 ? [2, 3, 4, 6] : l === 2 ? [6, 7, 8, 9, 11, 12] : [6, 7, 8, 9]), b: 100 * (l === 3 ? int(r, 13, 48) : int(r, 3, 12)) }),
    solve: (a, b) => ({
      ask: `${a}% of ${fmt(b)}`, answer: (a * b) / 100,
      steps: [`1% of ${fmt(b)} is ${fmt(b / 100)}`, `${a} × ${fmt(b / 100)} = ${fmt((a * b) / 100)}`],
      fig: { bar: Array.from({ length: a }, () => ({ v: 1, label: fmt(b / 100) })), each: '1%' },
    }),
  },
  buildpct: {
    name: '15% and 35% from 10% and 5%', secs: 9,
    make: (r, l) => ({ a: l === 1 ? 15 : pick(r, [15, 35, 45, 65].slice(l - 1)), b: 20 * int(r, 3, l === 3 ? 48 : 20) }),
    solve: (a, b) => {
      const tens = (a - 5) / 10, ten = b / 10;
      return {
        ask: `${a}% of ${fmt(b)}`, answer: (a * b) / 100,
        steps: [`10% of ${fmt(b)} is ${fmt(ten)}, so 5% is ${fmt(ten / 2)}`, ...(tens > 1 ? [`${tens * 10}% is ${tens} × ${fmt(ten)} = ${fmt(tens * ten)}`] : []), `${fmt(tens * ten)} + ${fmt(ten / 2)} = ${fmt((a * b) / 100)}`],
        fig: { bar: [...Array.from({ length: tens }, () => ({ v: 2, label: fmt(ten), top: '10%' })), { v: 1, label: fmt(ten / 2), top: '5%' }] },
      };
    },
  },
  swappct: {
    name: 'Swap the percentage', secs: 6,
    make: (r, l) => { const b = pick(r, l === 1 ? [50, 25] : [25, 50, 20]); return { b, a: b === 25 ? pick(r, [12, 16, 24, 28, 32, 36, 44, 48, 64, 84]) : b === 50 ? 2 * int(r, 6, 44) : pick(r, [15, 35, 45, 55, 65, 85]) }; },
    solve: (a, b) => {
      const of = 100 / b, word = { 4: 'a quarter', 2: 'half', 5: 'a fifth' }[of];
      return {
        ask: `${a}% of ${b}`, answer: (a * b) / 100,
        steps: [`${a}% of ${b} is the same as ${b}% of ${a}`, `${b}% is ${word}: ${a} ÷ ${of} = ${fmt(a / of)}`],
        fig: { bar: Array.from({ length: of }, (_, i) => ({ v: 1, label: fmt(a / of), off: i > 0 })), each: `${b}%` },
      };
    },
  },
  pctoff: {
    name: 'Percent off a price', secs: 8,
    make: (r, l) => ({ a: pick(r, l === 1 ? [10, 20] : [20, 25, 30, 40]), b: 20 * int(r, 3, l === 3 ? 48 : 16) }),
    solve: (a, b) => {
      const cut = (a * b) / 100, n = a === 25 ? 4 : 10, gone = a === 25 ? 1 : a / 10;
      return {
        ask: `${fmt(b)} with ${a}% off`, answer: b - cut,
        steps: [a === 25 ? `25% is a quarter: ${fmt(b)} ÷ 4 = ${fmt(cut)}` : a === 10 ? `10% of ${fmt(b)} is ${fmt(cut)}` : `10% of ${fmt(b)} is ${fmt(b / 10)}, so ${a}% is ${fmt(cut)}`, `${fmt(b)} − ${fmt(cut)} = ${fmt(b - cut)}`],
        fig: { bar: Array.from({ length: n }, (_, i) => ({ v: 1, label: fmt(b / n), off: i >= n - gone })) },
      };
    },
  },
  times5: {
    name: '×5 is half of ×10', secs: 6,
    make: (r, l) => ({ a: until(() => (l === 3 ? int(r, 112, 688) : int(r, 14, 98)), (x) => x % 10 && (l > 1 || x % 2 === 0)), b: 5 }),
    solve: (a) => ({
      ask: `${a} × 5`, answer: a * 5,
      steps: [`${a} × 10 = ${fmt(a * 10)}`, `Half of ${fmt(a * 10)} is ${fmt(a * 5)}`],
      fig: { area: { cols: [a], rows: [5, 5], off: [1] } },
    }),
  },
  times15: {
    name: '×15 is ten and half again', secs: 8,
    make: (r, l) => ({ a: 2 * int(r, ...[[6, 14], [12, 34], [34, 78]][l - 1]), b: 15 }),
    solve: (a) => ({
      ask: `${a} × 15`, answer: a * 15,
      steps: [`${a} × 10 = ${fmt(a * 10)}`, `Half of that is ${fmt(a * 5)}`, `${fmt(a * 10)} + ${fmt(a * 5)} = ${fmt(a * 15)}`],
      fig: { area: { cols: [a], rows: [10, 5] } },
    }),
  },
  times9: {
    name: '×9 is ×10, less one', secs: 7,
    make: (r, l) => ({ a: until(() => int(r, ...[[13, 39], [36, 98], [112, 456]][l - 1]), (x) => x % 10), b: 9 }),
    solve: (a) => ({
      ask: `${a} × 9`, answer: a * 9,
      steps: [`${a} × 10 = ${fmt(a * 10)}`, `Take one ${a} away: ${fmt(a * 10)} − ${a} = ${fmt(a * 9)}`],
      fig: { area: { cols: [a], rows: [9, 1], off: [1] } },
    }),
  },
  times11: {
    name: '×11 is ×10 and one more', secs: 6,
    make: (r, l) => ({ a: until(() => int(r, ...[[13, 54], [46, 98], [112, 678]][l - 1]), (x) => x % 10), b: 11 }),
    solve: (a) => ({
      ask: `${a} × 11`, answer: a * 11,
      steps: [`${a} × 10 = ${fmt(a * 10)}`, `One more ${a}: ${fmt(a * 10)} + ${a} = ${fmt(a * 11)}`],
      fig: { area: { cols: [a], rows: [10, 1] } },
    }),
  },
  split: {
    name: 'Split into tens and ones', secs: 8,
    make: (r, l) => ({ a: int(r, ...[[3, 5], [6, 8], [6, 9]][l - 1]), b: until(() => (l === 3 ? int(r, 123, 489) : int(r, 23, 98)), (x) => x % 10) }),
    solve: (a, b) => {
      const o = b % 10, t = b - o;
      return {
        ask: `${a} × ${b}`, answer: a * b,
        steps: [`${a} × ${t} = ${fmt(a * t)}`, `${a} × ${o} = ${a * o}`, `${fmt(a * t)} + ${a * o} = ${fmt(a * b)}`],
        fig: { area: { cols: [t, o], rows: [a] } },
      };
    },
  },
  square5: {
    name: 'Squares ending in 5', secs: 6,
    make: (r, l) => ({ a: 10 * int(r, ...[[1, 5], [4, 9], [9, 12]][l - 1]) + 5, b: 0 }),
    solve: (a) => {
      const t = (a - 5) / 10;
      return {
        ask: `${a}²`, answer: a * a,
        steps: [`${t} × ${t + 1} = ${t * (t + 1)}. Those are the hundreds`, `Put 25 on the end: ${fmt(a * a)}`],
        fig: { area: { cols: [a - 5, 10], rows: [a - 5], extra: 25 } },
      };
    },
  },
  diffsq: {
    name: 'Either side of a round number', secs: 8,
    make: (r, l) => ({ a: 10 * int(r, ...[[2, 4], [4, 9], [6, 12]][l - 1]), b: int(r, 1, l + 1) }),
    solve: (m, k) => ({
      ask: `${m - k} × ${m + k}`, answer: m * m - k * k,
      steps: [`Both are ${k} away from ${m}, and ${m}² = ${fmt(m * m)}`, `Take off ${k}² = ${k * k}: ${fmt(m * m - k * k)}`],
      fig: { square: { m, k } },
    }),
  },
  div8: {
    name: '÷8 is half, three times', secs: 8,
    make: (r, l) => ({ a: 8 * until(() => int(r, ...[[12, 30], [31, 78], [112, 245]][l - 1]), (x) => x % 10), b: 8 }),
    solve: (a) => ({
      ask: `${fmt(a)} ÷ 8`, answer: a / 8,
      steps: [`Half of ${fmt(a)} is ${fmt(a / 2)}`, `Half again is ${fmt(a / 4)}`, `And again: ${fmt(a / 8)}`],
      fig: { bar: [{ v: 4, label: fmt(a / 2), off: true }, { v: 2, label: fmt(a / 4), off: true }, { v: 1, label: fmt(a / 8), off: true }, { v: 1, label: fmt(a / 8) }] },
    }),
  },
};

// ---------- Matrices. m = [a, b, c, d] is the matrix with rows (a b) and (c d).
export const apply = ([a, b, c, d], [x, y]) => [a * x + b * y, c * x + d * y];
export const times = (p, q) => [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3]];
export const det = ([a, b, c, d]) => a * d - b * c;
export const inverse = (m) => { const D = det(m), [a, b, c, d] = m; return [d / D, -b / D, -c / D, a / D]; };
export const I = [1, 0, 0, 1];
export const towards = (m, t) => I.map((v, i) => v + (m[i] - v) * t);
export const pt = ([x, y]) => `(${fmt(x)}, ${fmt(y)})`;
// Level 1 has no minus signs in the matrix; level 3 brings in halves.
const mat = (r, l) => Array.from({ length: 4 }, () => (l === 1 ? int(r, 0, 2) : l === 2 ? int(r, -2, 2) : int(r, -4, 4) / 2));
const vec = (r, n) => until(() => [int(r, -n, n), int(r, -n, n)], ([x, y]) => x && y);
const inside = (v, n = 5) => Math.max(...v.map(Math.abs)) <= n;
const same = (v, w) => v[0] === w[0] && v[1] === w[1];
export const moves = {
  left: { say: 'turn a quarter turn left', m: [0, -1, 1, 0], turn: 90 },
  right: { say: 'turn a quarter turn right', m: [0, 1, -1, 0], turn: -90 },
  wide: { say: 'double the width', m: [2, 0, 0, 1] },
  tall: { say: 'double the height', m: [1, 0, 0, 2] },
  mirror: { say: 'flip left to right', m: [-1, 0, 0, 1] },
  lean: { say: 'slide each point right by its height', m: [1, 1, 0, 1] },
};
/** The matrix part-way through a move; turns turn instead of collapsing. */
export const during = (id, t) => {
  const { m, turn } = moves[id];
  if (!turn) return towards(m, t);
  const a = (turn * t * Math.PI) / 180;
  return [Math.cos(a), -Math.sin(a), Math.sin(a), Math.cos(a)];
};
/** Both directions a matrix leaves alone, with their stretch; null unless it has two real ones. */
export function still(m) {
  const T = m[0] + m[3], D = det(m), disc = T * T - 4 * D;
  if (disc <= 0) return null;
  return [1, -1].map((s) => {
    const l = (T + s * Math.sqrt(disc)) / 2;
    const v = m[1] ? [m[1], l - m[0]] : m[2] ? [l - m[3], m[2]] : Math.abs(l - m[0]) < 1e-9 ? [1, 0] : [0, 1];
    const n = Math.hypot(...v);
    return { l, v: v.map((x) => x / n) };
  });
}
// Built from its answer, so the directions are always easy ones.
const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1], [2, 1], [1, 2]];
const col = (m, v) => `${fmt(v[0])} × ${pt([m[0], m[2]])} + ${fmt(v[1])} × ${pt([m[1], m[3]])}`;

const pictures = {
  land: {
    name: 'Where an arrow lands',
    levels: 3,
    make: (r, l) => until(() => ({ m: mat(r, l), v: vec(r, 3) }), ({ m, v }) => { const w = apply(m, v); return det(m) && inside(w) && !same(w, v) && m.filter((x) => !x).length < 2 && (l < 3 || m.some((x) => x % 1)); }),
    solve: ({ m, v }) => ({
      ask: 'Where does this matrix send the arrow?', target: apply(m, v),
      hint: 'The first column is where (1, 0) lands, the second is where (0, 1) lands. They’re on the grid now.',
      steps: [`(1, 0) lands on ${pt([m[0], m[2]])} and (0, 1) lands on ${pt([m[1], m[3]])}. Those are the columns.`, `The arrow is ${pt(v)}, so take ${fmt(v[0])} of the first and ${fmt(v[1])} of the second.`, `${col(m, v)} = ${pt(apply(m, v))}`],
      more: 'Drag the white arrow to see where others land.',
    }),
  },
  back: {
    name: 'Run a matrix backwards',
    levels: 3,
    make: (r, l) => until(() => ({ m: mat(r, l), v: vec(r, 3) }), ({ m, v }) => { const w = apply(m, v); return det(m) && inside(w) && !same(w, v) && (w[0] || w[1]) && m.filter((x) => !x).length < 2 && (l < 3 || m.some((x) => x % 1)); }),
    solve: ({ m, v }) => ({
      ask: 'The matrix sent an arrow here. Where did it start?', target: v,
      hint: 'You need some of each column that add up to the white arrow. Both columns are on the grid now.',
      steps: [`Find x and y so that x × ${pt([m[0], m[2]])} + y × ${pt([m[1], m[3]])} = ${pt(apply(m, v))}.`, `x = ${fmt(v[0])} and y = ${fmt(v[1])} do it, so it started at ${pt(v)}.`, 'Solving two equations and undoing a matrix are the same job.'],
      more: 'Drag the green arrow to see what other starts give.',
    }),
  },
  twice: {
    name: 'Two moves in a row',
    levels: 2,
    make: (r, l) => until(() => ({ p: pick(r, Object.keys(moves).slice(0, l === 1 ? 5 : 6)), q: pick(r, Object.keys(moves).slice(l === 1 ? 0 : 2)), v: vec(r, 3) }), ({ p, q, v }) => {
      const P = moves[p].m, Q = moves[q].m, w = apply(Q, apply(P, v)), o = apply(P, apply(Q, v));
      return p !== q && inside(w) && inside(apply(P, v)) && inside(o) && !same(w, o) && !same(w, v);
    }),
    solve: ({ p, q, v }) => {
      const P = moves[p], Q = moves[q], mid = apply(P.m, v), end = apply(Q.m, mid);
      return {
        ask: `First ${P.say}, then ${Q.say}. Where does the arrow end up?`, target: end,
        hint: `After the first move it’s at ${pt(mid)}.`,
        steps: [`First: ${pt(v)} goes to ${pt(mid)}.`, `Then: ${pt(mid)} goes to ${pt(end)}.`, `The other way round it ends at ${pt(apply(P.m, apply(Q.m, v)))}. Order matters.`],
        more: 'Drag the white arrow to see where others land.',
      };
    },
  },
  eigen: {
    name: 'The direction that doesn’t turn',
    levels: 2,
    make: (r, l0) => until(() => {
      const from = l0 === 1 ? DIRS.slice(0, 4) : DIRS, u = pick(r, from), w = pick(r, from), D = u[0] * w[1] - u[1] * w[0], k = int(r, 2, 3), l = pick(r, [-1, 1, 0.5]);
      if (!D) return { m: null };
      const S = [u[0], w[0], u[1], w[1]];
      return { m: times(times(S, [k, 0, 0, l]), inverse(S)).map((x) => Math.round(x * 1000) / 1000) };
    }, ({ m }) => m && (m[1] || m[2]) && m.every((x) => Number.isInteger(x * 2) && Math.abs(x) <= 4)),
    solve: ({ m }) => {
      const e = still(m);
      const nice = (v) => { const s = Math.min(...v.filter((x) => Math.abs(x) > 1e-6).map(Math.abs)) * (v[0] < -1e-6 || (Math.abs(v[0]) < 1e-6 && v[1] < 0) ? -1 : 1); return v.map((x) => Math.round((x / s) * 1000) / 1000 || 0); };
      const line = ({ l, v }) => { const n = nice(v); return `${pt(n)} goes to ${pt(apply(m, n))}: ${l === 1 ? 'exactly where it was' : l < 0 ? 'same line, pointing the other way' : `same line, ${l === 2 ? 'twice' : l === 0.5 ? 'half' : `${fmt(l)} times`} as long`}.`; };
      const near = e.map((x) => ({ ...x, l: Math.round(x.l * 1000) / 1000 }));
      return {
        ask: 'Point the arrow in a direction this matrix doesn’t turn.', lines: near,
        hint: 'The columns, where (1, 0) and (0, 1) land, are on the grid now. Which way would an arrow have to point to land on its own line?',
        steps: [line(near[0]), line(near[1]), 'Every other direction gets turned. These two are the eigenvectors, and the stretch is the eigenvalue.'],
        more: 'Drag the white arrow round and watch the green one line up.',
      };
    },
  },
  area: {
    name: 'How much area grows',
    levels: 2,
    make: (r, l) => until(() => ({ m: l === 1 ? [int(r, 1, 3), int(r, 0, 2), int(r, 0, 1), int(r, 1, 3)] : [int(r, -1, 3), int(r, -2, 3), int(r, -2, 3), int(r, -1, 3)] }), ({ m }) => Math.abs(det(m)) <= 9 && Math.abs(det(m)) !== 1 && m.filter((x) => !x).length < 2),
    solve: ({ m }) => {
      const D = det(m), [a, b, c, d] = m;
      return {
        ask: 'This square has area\u00a01. What’s its area after the matrix?', target: Math.abs(D),
        hint: 'The square’s sides land on the two columns. They’re on the grid now.',
        steps: [`Multiply corner to corner, then subtract: ${fmt(a)} × ${fmt(d)} − ${fmt(b)} × ${fmt(c)} = ${fmt(D)}.`, D === 0 ? 'Zero: both sides land on one line, so the square is squashed flat and nothing can undo it.' : D < 0 ? `The area is ${fmt(-D)}. The minus says the square was turned over like a page.` : `So every shape on the grid gets ${fmt(D)} times bigger.`, 'That number is the determinant.'],
      };
    },
  },
};

// ---------- Chance. `n` is an index into `list`; run() plays one round.
const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; };
/** Chance of k or more the same in a row somewhere in n fair flips. */
export function streak(n, k) {
  let p = Array(k).fill(0); p[1] = 1; let done = 0;
  for (let i = 1; i < n; i++) {
    const q = Array(k).fill(0);
    for (let j = 1; j < k; j++) { q[1] += p[j] / 2; if (j + 1 === k) done += p[j] / 2; else q[j + 1] += p[j] / 2; }
    p = q;
  }
  return done;
}
const pc = (p) => (p > 0.995 && p < 1 ? 'over 99%' : p < 0.005 && p > 0 ? 'under 1%' : `${Math.round(p * 100)}%`);
export { pc };
const chances = {
  birthday: {
    name: 'Shared birthdays', list: [5, 10, 15, 20, 23, 30, 40, 50, 60], start: [1, 2, 3, 4, 5, 6], knob: 'People', dot: 'a room',
    solve: (n) => {
      let none = 1; for (let i = 0; i < n; i++) none *= (365 - i) / 365;
      const pairs = (n * (n - 1)) / 2;
      return { ask: `${n} people are in a room. What’s the chance two share a birthday?`, p: 1 - none, steps: [`It isn’t about your birthday. ${n} people make ${fmt(pairs)} pairs, and any pair will do.`, `Going one by one, the chance that everyone’s is different falls to ${pc(none)}.`] };
    },
    run: (n, r) => { const s = new Set(); for (let i = 0; i < n; i++) s.add(Math.floor(r() * 365)); return s.size < n; },
  },
  once: {
    name: 'At least once', list: [10, 25, 50, 70, 100, 150, 200, 300], start: [1, 2, 3, 4, 5, 6, 7], knob: 'Tries', dot: 'someone trying',
    solve: (n) => { const none = 0.99 ** n; return { ask: `You try something with a 1 in 100 chance, ${n} times. What’s the chance it works at least once?`, p: 1 - none, steps: [`Work out the opposite: missing every time. Each try misses 99% of the time.`, `Missing ${n} in a row is 0.99 multiplied by itself ${n} times, which is ${pc(none)}.`, `So it works at least once ${pc(1 - none)} of the time.`] }; },
    run: (n, r) => { for (let i = 0; i < n; i++) if (r() < 0.01) return true; return false; },
  },
  test: {
    name: 'A positive test', list: [2, 5, 10, 20, 50, 100, 200, 500, 1000], start: [2, 3, 4, 5, 6, 7], knob: '1 person in', dot: 'someone who tested positive',
    solve: (n) => {
      const ill = 10000 / n, hit = ill * 0.9, wrong = (10000 - ill) * 0.09;
      return { ask: `1 person in ${fmt(n)} has an illness. The test catches 90% of them, but is also positive for 9% of healthy people. You test positive. What’s the chance you have it?`, p: hit / (hit + wrong), steps: [`Picture 10,000 people. ${fmt(Math.round(ill))} have it, and about ${fmt(Math.round(hit))} of them test positive.`, `Of the ${fmt(Math.round(10000 - ill))} who don’t, about ${fmt(Math.round(wrong))} test positive too.`, `So ${fmt(Math.round(hit))} of ${fmt(Math.round(hit) + Math.round(wrong))} positives are real.`] };
    },
    run(n, r) { return r() < this.at(n).p; },
  },
  streaks: {
    name: 'Streaks', list: [10, 20, 30, 50, 75, 100, 150, 200], start: [0, 1, 2, 3, 4, 5], knob: 'Flips', dot: 'one set of flips',
    solve: (n) => ({ ask: `You flip a coin ${n} times. What’s the chance of 5 or more the same in a row somewhere?`, p: streak(n, 5), steps: [`Any one group of 5 is all the same only 1 time in 16.`, `But ${n} flips give a streak ${n - 4} places to start, and heads or tails will both do.`, 'Real luck is streakier than it feels.'] }),
    run: (n, r) => { let len = 0, last; for (let i = 0; i < n; i++) { const f = r() < 0.5; len = f === last ? len + 1 : 1; last = f; if (len === 5) return true; } return false; },
  },
  half: {
    name: 'Exactly half', list: [2, 4, 6, 10, 20, 50, 100, 200], start: [1, 2, 3, 4, 5, 6], knob: 'Flips', dot: 'one set of flips',
    solve: (n) => { const p = choose(n, n / 2) / 2 ** n, q = choose(n, n / 2 - 1) / 2 ** n; return { ask: `You flip a coin ${n} times. What’s the chance of exactly ${n / 2} heads?`, p, steps: [`${n / 2} is the likeliest number of heads, but ${n / 2 - 1} and ${n / 2 + 1} come up ${pc(q)} of the time each.`, 'More flips means more nearby results sharing the chance. You get closer to half, but land on it less often.'] }; },
    run: (n, r) => { let h = 0; for (let i = 0; i < n; i++) if (r() < 0.5) h++; return h === n / 2; },
  },
};

const wordy = Object.fromEntries(Object.entries(words).map(([id, w]) => [id, {
  name: w.name, kind: 'word', levels: w.levels.length,
  make: (r, l) => w.levels[l - 1][0](r), solve: (q) => w.levels[q.l - 1][1](q),
}]));
const sumy = Object.fromEntries(Object.entries(sums).map(([id, x]) => [id, { ...x, levels: 3, solve: (q) => x.solve(q.a, q.b) }]));
const chancy = Object.fromEntries(Object.entries(chances).map(([id, x]) => [id, { ...x, levels: 1, make: (r) => ({ n: pick(r, x.start) }), at: x.solve, solve: (q) => x.solve(x.list[q.n]) }]));
// In the order they're best met.
const TRACKS = [['Arithmetic', 'sum', sumy], ['Word problems', 'word', wordy], ['Trigonometry', 'circle', circle], ['Matrices', 'plane', pictures], ['Chance', 'chance', chancy], ['Proofs', 'proof', proofs]];
export const groups = TRACKS.map(([name, kind, set]) => ({ name, kind, ids: Object.keys(set) }));
export const skills = Object.fromEntries(TRACKS.flatMap(([, kind, set]) => Object.entries(set).map(([id, x]) => [id, { kind, ...x, id }])));

export const make = (id, r = Math.random, l = 1, recent = []) => ({ skill: id, l, ...skills[id].make(r, l, recent) });
export const solve = (q) => skills[q.skill].solve(q);

/** How a committed answer did. score runs 0 to 1; off is signed, in points, for chance. */
export function judge(q, given) {
  const s = skills[q.skill], a = solve(q);
  if (given === null) return { score: 0, right: false };
  if (s.kind === 'sum' || s.kind === 'word') { const right = Math.abs(given - a.answer) <= (a.near ?? 1e-9); return { score: right ? 1 : 0, right }; }
  if (s.kind === 'proof') { const right = given === a.right; return { score: right ? 1 : 0, right }; }
  if (s.kind === 'circle') { const away = Math.min(...a.targets.map((t) => { const d = Math.abs(given - t) % 360; return Math.min(d, 360 - d); })); return { score: away <= 6 ? 1 : away <= 14 ? 0.5 : 0, right: away <= 6, away }; }
  if (s.kind === 'chance') { const off = given - Math.round(a.p * 100), d = Math.abs(off); return { score: d <= 5 ? 1 : d <= 15 ? 0.6 : 0, right: d <= 5, off }; }
  if (q.skill === 'area') { const d = Math.abs(given - a.target); return { score: d < 0.01 ? 1 : d <= 1 ? 0.5 : 0, right: d < 0.01 }; }
  if (q.skill === 'eigen') {
    const g = Math.atan2(given[1], given[0]);
    const off = a.lines.map(({ v }) => { const d = Math.abs(((g - Math.atan2(v[1], v[0])) * 180) / Math.PI) % 180; return Math.min(d, 180 - d); });
    const d = Math.min(...off);
    return { score: d <= 6 ? 1 : d <= 15 ? 0.5 : 0, right: d <= 6, away: d, which: off.indexOf(d) };
  }
  const away = Math.hypot(given[0] - a.target[0], given[1] - a.target[1]);
  return { score: away <= 0.55 ? 1 : away <= 1.5 ? 0.5 : 0, right: away <= 0.55, away };
}

// ---------- Remembering. log[skill] = the last 8 tries,
// {t, s: score, l: level, ms?, off?, k?: which proof}.
export const KEEP = 8;
export function merge(a = {}, b = {}) {
  const out = {};
  for (const id of Object.keys(skills)) {
    const by = new Map([...(a[id] ?? []), ...(b[id] ?? [])].map((x) => [x.t, x]));
    if (by.size) out[id] = [...by.values()].sort((x, y) => x.t - y.t).slice(-KEEP);
  }
  return out;
}
/** Bigger numbers at higher levels get more time. */
export const slow = (id, ms, l = 1) => Boolean(ms && skills[id].secs && ms > skills[id].secs * 1000 * (0.75 + l / 4));
/** The level to play at. Two clean ones in a row move you up, two misses move you down. */
export function level(id, tries = []) {
  if (!tries.length) return 1;
  const max = skills[id].levels, now = Math.min(max, tries.at(-1).l ?? 1), two = tries.slice(-2);
  if (two.length === 2 && two.every((x) => (x.l ?? 1) === now)) {
    if (two.every((x) => x.s === 1 && !slow(id, x.ms, now))) return Math.min(max, now + 1);
    if (two.every((x) => x.s < 0.5)) return Math.max(1, now - 1);
  }
  return now;
}
export const nextFor = (id, log, r = Math.random) => make(id, r, level(id, log[id]), (log[id] ?? []).map((x) => x.k));
const median = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
/** What the last tries at a skill say, in one line, and how much it wants practice (0 to 1). */
export function standing(id, tries = [], now = Date.now()) {
  if (!tries.length) return { need: 0.7, say: 'Not tried yet' };
  const last = tries.slice(-5), avg = last.reduce((n, x) => n + (x.s === 1 && slow(id, x.ms, x.l) ? 0.6 : x.s), 0) / last.length;
  const need = Math.min(1, 1 - avg + Math.min(0.4, ((now - last.at(-1).t) / 864e5) * 0.06) + 0.05 + (skills[id].levels - level(id, tries)) * 0.1);
  const kind = skills[id].kind, right = last.filter((x) => x.s === 1).length;
  if (kind === 'chance') {
    const offs = last.map((x) => x.off).filter((x) => x !== undefined), mean = Math.round(offs.reduce((a, b) => a + b, 0) / (offs.length || 1));
    if (offs.length > 1 && Math.abs(mean) > 5) return { need, say: `You guess about ${Math.abs(mean)} points too ${mean > 0 ? 'high' : 'low'}`, bias: mean };
    return { need, say: `${right} of your last ${last.length} within 5 points` };
  }
  const ms = last.filter((x) => x.s === 1 && x.ms).map((x) => x.ms), time = ms.length ? median(ms) : 0;
  const pace = time ? `, about ${Math.max(1, Math.round(time / 1000))} s` : '';
  const lv = skills[id].levels > 1 ? `Level ${level(id, tries)} of ${skills[id].levels}. ` : '';
  return { need, say: `${lv}${right} right of your last ${last.length}${pace}${slow(id, time, last.at(-1).l) ? ', could be quicker' : ''}` };
}
const SHAPE = ['sum', 'word', 'plane', 'sum', 'circle', 'chance', 'sum', 'proof', 'word', 'plane', 'sum', 'circle'];
/** Today: twelve questions across every track, leaning towards what needs it.
    Each track starts with its first three skills and opens another as you try them. */
export function today(log, r = Math.random, now = Date.now()) {
  const used = new Set();
  return SHAPE.map((kind) => {
    const { ids } = groups.find((g) => g.kind === kind), met = ids.filter((id) => log[id]?.length).length;
    const open = ids.filter((id, i) => i < 3 + met || log[id]?.length), left = open.filter((id) => !used.has(id));
    const pool = left.length ? left : ids.filter((id) => !used.has(id));
    const w = pool.map((id) => standing(id, log[id], now).need ** 2 + 0.02);
    let x = r() * w.reduce((a, b) => a + b, 0), i = 0;
    while (i < pool.length - 1 && (x -= w[i]) > 0) i++;
    used.add(pool[i]);
    return nextFor(pool[i], log, r);
  });
}
