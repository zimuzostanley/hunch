// The app's rules: which skills there are, your ratings, and what comes next.
import { betRight, chance, gap, linear, run, same, trig } from './boards.js';
import { sums, words } from './easy.js';
import { pools } from './sums.js';
import { proof } from './proofs.js';
export { fmt } from './easy.js';

const NAMES = {
  mul2: 'Two digits by two', mul3: 'Three digits by two', root: 'Square roots', cube: 'Cube roots', part: 'Fractions of a number', 'half%': 'Awkward percentages', gcd: 'Greatest common divisor', mod: 'Remainders', log: 'Logarithms',
  solve: 'Solve for x', quad: 'Quadratics', series: 'Evenly spaced sums', geo: 'Sums that multiply', slope: 'Derivatives', area: 'Integrals',
  trig: 'Exact values', det: 'Determinants', det3: 'Three by three determinants', eigen: 'Eigenvalues', choose: 'Choosing',
  clock: 'Clock hands', chase: 'Catching up', bird: 'The bird and the trains', zeros: 'Zeros on a factorial', paths: 'Counting routes', doors: 'The locked doors', squares: 'Squares in a grid', runs: 'Heads in a row', ruin: 'Reaching a target', wait: 'How long a game lasts', share: 'Sharing identical things', shift: 'Finishing a job', meet: 'Things that line up', fixed: 'Averages add up',
};
const HOME = { solve: 'algebra', quad: 'algebra', series: 'algebra', geo: 'algebra', slope: 'algebra', area: 'algebra', trig: 'trig', det: 'linear', det3: 'linear', eigen: 'linear', choose: 'chance', runs: 'chance', ruin: 'chance', wait: 'chance', fixed: 'chance' };
export const subjects = { mental: 'Mental maths', words: 'Word problems', algebra: 'Algebra and calculus', trig: 'Trigonometry', linear: 'Linear algebra', chance: 'Probability', proof: 'Proofs' };
/** skills[id] = {id, name, subject, rungs: [[rating, seconds, make]]} */
export const skills = {};
const add = (id, name, subject, rungs) => { (skills[id] ??= { id, name, subject, rungs: [] }).rungs.push(...rungs); };
for (const [pool, home] of [['speed', 'mental'], ['words', 'words']]) for (const [id, rating, secs, make] of pools[pool]) add(id, NAMES[id] ?? sums[id]?.name ?? words[id]?.name, HOME[id] ?? home, [[rating, secs, (r) => { const q = make(r); return q && { kind: 'num', wordy: pool === 'words', ...q }; }]]);
for (const [home, set] of Object.entries({ trig, linear, chance, proof })) for (const [id, [name, rungs]] of Object.entries(set)) add(id, name, home, rungs);
for (const s of Object.values(skills)) s.rungs.sort((a, b) => a[0] - b[0]);
export const top = (id) => skills[id].rungs.at(-1)[0];

/** One problem. `at` picks the rung; seen keeps proofs from repeating. */
export function make(id, at = 0, r = Math.random, seen = []) {
  const [rating, secs, f] = skills[id].rungs[at];
  for (;;) { const q = f(r, seen); if (q) return { skill: id, rating, secs, ...q }; }
}
export const rung = (id, rating) => skills[id].rungs.reduce((b, x, i, all) => (Math.abs(x[0] - rating) < Math.abs(all[b][0] - rating) ? i : b), 0);

/** Was that right? Given is a number, an order, a matrix, {angle, range}, a stake, or {line, because}. */
export function judge(q, given) {
  if (given === null || given === undefined) return false;
  if (q.kind === 'num') return Math.abs(given - q.answer) <= (q.near ?? 1e-9);
  if (q.kind === 'cards') return given.length === q.k && run(q.cards, given, q.starts).every((p, i) => same(p, q.goals[i]));
  if (q.kind === 'forge') return run([given], [0], q.starts).every((p, i) => same(p, q.goals[i]));
  if (q.kind === 'aim') return q.answers.some((a) => gap(a, given.angle) <= q.tol) && (q.bearingOnly || Math.abs(given.range - q.range) <= q.range * 0.08);
  if (q.kind === 'bet') return betRight(q, given);
  if (q.kind === 'flaw') return given.line === q.bad && (q.bad < 0 || given.because === q.right);
  if (q.kind === 'next') return given === q.right;
  return given.every((x, i) => x === i);
}

// ---------- Ratings, the way chess does them. New ones move fast.
export const START = 1200;
export const chanceOf = (you, q) => 1 / (1 + 10 ** ((q - you) / 400));
const pull = (n) => (n < 5 ? 150 : n < 12 ? 80 : n < 30 ? 45 : 28);
export const fresh = () => ({ subjects: {}, skills: {}, days: {}, seen: [], v: 2 });
export const mine = (s, sub) => s.subjects[sub]?.r ?? START;
/** Saves one answer and returns how far your rating moved. score: 1 clean, 0.5 with a hint or very slowly, 0 missed. */
export function record(s, q, score, now = Date.now()) {
  const sub = skills[q.skill].subject, a = (s.subjects[sub] ??= { r: START, n: 0, h: [] }), was = Math.round(a.r);
  a.r = Math.max(400, a.r + pull(a.n) * (score - chanceOf(a.r, q.rating)));
  a.n++; a.t = now; a.h = [...a.h, Math.round(a.r)].slice(-60);
  const k = (s.skills[q.skill] ??= { r: Math.min(a.r, top(q.skill)), n: 0, last: [] });
  k.r = Math.max(400, k.r + Math.max(70, pull(k.n)) * (score - chanceOf(k.r, q.rating)));
  k.n++; k.t = now; k.last = [...k.last, score].slice(-6);
  const d = new Date(now), day = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; s.days[day] = (s.days[day] ?? 0) + 1;
  if (q.key) s.seen = [...s.seen.filter((x) => x !== q.key), q.key].slice(-20);
  return Math.round(a.r) - was;
}
/** Mastered: the top rung answered cleanly, recently and more than once. */
export const mastered = (s, id) => { const k = s.skills[id]; return Boolean(k && k.last.slice(-3).length === 3 && k.last.slice(-3).every((x) => x === 1) && k.r >= top(id) - 50); };

const OPENERS = [['forge', 1], ['birthday', 0], ['mul2', 0], ['bounce', 0], ['flaw', 1], ['bird', 0], ['quad', 0]];
/** The next problem: a subject that's due, then a skill near your level that needs it. */
export function next(s, { subject, recent = [], r = Math.random, now = Date.now() } = {}) {
  // The first few show the range, and are worth your time from the start.
  const first = OPENERS[Object.values(s.subjects).reduce((n, x) => n + x.n, 0)];
  if (!subject && first && !recent.includes(first[0])) return make(...first, r, s.seen);
  const lately = recent.map((id) => skills[id].subject);
  const subs = subject ? [subject] : Object.keys(subjects).filter((x) => !lately.slice(-3).includes(x));
  const sub = subs[Math.floor(r() * subs.length)], me = mine(s, sub);
  const list = Object.values(skills).filter((k) => k.subject === sub && !recent.slice(subject ? -2 : -7).includes(k.id)).map((k) => {
    const mineK = s.skills[k.id], at = rung(k.id, mineK ? (mineK.r + me) / 2 + 40 : me + 20), off = Math.abs(k.rungs[at][0] - me - 20);
    const shaky = mineK ? 1 - mineK.last.reduce((a, b) => a + b, 0) / mineK.last.length : 0.45, rested = mineK ? Math.min(1, (now - mineK.t) / 6048e5) : 0.4;
    return { id: k.id, at, w: Math.exp(-((off / 130) ** 2)) * (0.35 + shaky + rested) + 1e-6 };
  });
  let x = r() * list.reduce((a, b) => a + b.w, 0), i = 0; while (i < list.length - 1 && (x -= list[i].w) > 0) i++;
  return make(list[i].id, list[i].at, r, s.seen);
}
/** The same idea again after a miss, one rung easier if it was well above you. */
export const again = (s, q, r = Math.random) => { const at = skills[q.skill].rungs.findIndex((x) => x[0] === q.rating); return make(q.skill, at > 0 && q.rating > mine(s, skills[q.skill].subject) + 80 ? at - 1 : Math.max(0, at), r, s.seen); };

/** Two devices: whichever has practised a thing more recently wins, thing by thing. */
export function merge(a, b) {
  const out = fresh();
  for (const part of ['subjects', 'skills']) for (const id of new Set([...Object.keys(a?.[part] ?? {}), ...Object.keys(b?.[part] ?? {})])) {
    if (!(part === 'skills' ? skills : subjects)[id]) continue;
    const x = a?.[part]?.[id], y = b?.[part]?.[id]; out[part][id] = !y || (x && x.t >= y.t) ? x : y;
  }
  for (const d of new Set([...Object.keys(a?.days ?? {}), ...Object.keys(b?.days ?? {})])) out.days[d] = Math.max(a?.days?.[d] ?? 0, b?.days?.[d] ?? 0);
  out.seen = [...new Set([...(b?.seen ?? []), ...(a?.seen ?? [])])].slice(-20);
  return out;
}

