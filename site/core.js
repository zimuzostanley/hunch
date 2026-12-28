// The app's rules: which skills there are, your ratings, and what comes next.
import { betRight, chance, gap, linear, run, same, trig } from './boards.js';
import { Dry, sums, words } from './easy.js';
import { pools } from './sums.js';
import { proof } from './proofs.js';
import { deep } from './deep.js';
import { mental, placed } from './mental.js';
import { seeded } from './books/kit.js';
export { exact, fmt } from './easy.js';

const NAMES = {
  mul2: 'Two digits by two', mul3: 'Three digits by two', root: 'Square roots', cube: 'Cube roots', part: 'Fractions of a number', 'half%': 'Awkward percentages', gcd: 'Greatest common divisor', mod: 'Remainders', log: 'Logarithms',
  solve: 'Solve for x', quad: 'Quadratics', series: 'Evenly spaced sums', geo: 'Sums that multiply', slope: 'Derivatives', area: 'Integrals',
  trig: 'Exact values', det: 'Determinants', det3: 'Three by three determinants', eigen: 'Eigenvalues', choose: 'Choosing',
  clock: 'Clock hands', chase: 'Catching up', bird: 'The bird and the trains', zeros: 'Zeros on a factorial', paths: 'Counting routes', doors: 'The locked doors', squares: 'Squares in a grid', runs: 'Heads in a row', ruin: 'Reaching a target', wait: 'How long a game lasts', share: 'Sharing identical things', shift: 'Finishing a job', meet: 'Things that line up', fixed: 'Averages add up',
};
const HOME = { solve: 'algebra', quad: 'algebra', series: 'algebra', geo: 'algebra', slope: 'algebra', area: 'algebra', trig: 'trig', det: 'linear', det3: 'linear', eigen: 'linear', choose: 'chance', runs: 'chance', ruin: 'chance', wait: 'chance', fixed: 'chance' };
export const subjects = { mental: 'Mental maths', bits: 'Binary, hex and memory', words: 'Word problems', algebra: 'Calculus and algebra', trig: 'Trigonometry', linear: 'Linear algebra', chance: 'Probability', statistics: 'Statistics', proof: 'Proofs', 'topology': 'Topology', 'abstract-algebra': 'Abstract algebra', 'number-theory': 'Number theory', 'real-analysis': 'Real analysis', 'deep-learning': 'Deep learning', 'cpp': 'C++', 'booting': 'How a machine boots', 'complex-analysis': 'Complex analysis', 'manifolds': 'Manifolds', 'zeta': 'The Riemann hypothesis', 'linking': 'Linking and loading', algorithms: 'Algorithms', graphs: 'Graph algorithms', cryptography: 'Cryptography', signals: 'Signal processing', networking: 'Networking', databases: 'Databases', languages: 'Programming languages', systems: 'Systems and tracing', finance: 'Finance', music: 'Music theory' };
/** skills[id] = {id, name, subject, rungs: [[rating, seconds, make]]} */
export const skills = {};
const add = (id, name, subject, rungs) => { (skills[id] ??= { id, name, subject, rungs: [] }).rungs.push(...rungs); };
for (const [pool, home] of [['speed', 'mental'], ['words', 'words']]) for (const [id, rating, secs, make] of pools[pool]) add(id, NAMES[id] ?? sums[id]?.name ?? words[id]?.name, HOME[id] ?? home, [[rating, secs, (r) => { const q = make(r); return q && { kind: 'num', wordy: pool === 'words', ...q }; }]]);
for (const [home, set] of Object.entries({ trig, linear, chance, proof })) for (const [id, [name, rungs]] of Object.entries(set)) add(id, name, home, rungs);
for (const s of Object.values(skills)) { s.rungs.sort((a, b) => a[0] - b[0]); if (s.subject === 'mental') Object.assign(s, placed[s.id]); }
for (const k of mental) skills[k.id] = { ...k, subject: 'mental' };
// The skills of each subject, listed once and again only after a book lands: pages ask for this many times over.
let bySubject = null;
/** The skills of one subject, in the order they were added. */
export function inSubject(sub) {
  if (!bySubject) { bySubject = new Map(Object.keys(subjects).map((x) => [x, []])); for (const k of Object.values(skills)) bySubject.get(k.subject)?.push(k); }
  return bySubject.get(sub) ?? [];
}
/** Adds a book from site/books: its skills join a subject, chapter by chapter. */
export function addBook(book, subject) {
  bySubject = null;
  for (const ch of book.chapters) for (const k of ch.skills) { const id = `${book.id}/${k.id}`; skills[id] = { id, name: k.name, subject, chapter: `${ch.n}. ${ch.title}`, n: ch.n, film: k.lesson, rungs: k.rungs }; }
}
/** Subjects that have something in them, and those you've kept in the mix. */
export const open = () => Object.keys(subjects).filter((x) => inSubject(x).length);
export const inMix = (s) => { const on = open().filter((x) => !s.off?.list.includes(x)); return on.length ? on : open(); };
/** Skills whose problems are made fresh and don't run out. */
export const endless = (id) => deep.has(id);
export const top = (id) => skills[id].rungs.at(-1)[0];

/** One problem. `at` picks the rung; seen keeps proofs from repeating. Each comes from one number, its seed, so that a link can bring the very same one back. */
const asked = [];
export function make(id, at = 0, r = Math.random, seen = []) {
  let tries = 0, empty = 0;
  for (;;) { const seed = Math.floor(r() * 2147483647); let q = null; try { q = remake(id, at, seed); } catch (e) { if (!(e instanceof Dry)) throw e; empty += 1000; }
    // A level that can't make anything hands over to an easier one instead of trying for ever.
    if (!q) { if (++empty < 5000) continue; if (at > 0) return make(id, at - 1, r, seen); throw new Dry(`${id} made nothing`); }
    // Not a sum or a proof you've just had, unless this level has nothing else.
    if (q.key && seen.includes(q.key) && tries++ < 60) continue;
    if (q.kind === 'num' && typeof q.ask === 'string') { const key = `${id} ${q.ask} ${q.show ? JSON.stringify(q.show) : ''}`; if (asked.includes(key) && tries++ < 12) continue; asked.push(key); if (asked.length > 150) asked.shift(); }
    return q;
  }
}
/** The problem that a seed makes at a rung, always the same one, or nothing. */
export function remake(id, at, seed) {
  const [rating, secs, f] = skills[id].rungs[at], r = seeded(seed), q = f(r); if (!q) return null;
  if (q.kind === 'order' && !q.mix) { do q.mix = q.lines.map((_, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); while (judge(q, q.mix)); }
  return { skill: id, rating, secs, ...q, made: [at, seed] };
}
export const rung = (id, rating) => skills[id].rungs.reduce((b, x, i, all) => (Math.abs(x[0] - rating) < Math.abs(all[b][0] - rating) ? i : b), 0);

const tidy = (x) => String(x).trim().toLowerCase().replace(/[−–]/g, '-').replace(/♯/g, '#').replace(/♭/g, 'b');
const plain = (x) => tidy(x).replace(/[\s,]+/g, '');
const listed = (x) => tidy(x).replace(/(\d)[\s,]+(?=\d)/g, '$1|').replace(/[\s,]+/g, '');
/** Spacing is free, except where it separates numbers: 11 2 isn't 1 12. Run together is fine if they're all the same length. */
const sameText = (want, given) => { if (plain(want) !== plain(given)) return false; const w = listed(want), g = listed(given); return w === g || !w.includes('|') || (!g.includes('|') && new Set(w.split('|').map((x) => x.length)).size === 1); };
/** A number written in base 2, 8 or 16, as a BigInt; null if it isn't one. Case, spaces, underscores and a prefix such as 0x don't matter. */
export function inBase(text, base) { const s = String(text ?? '').toLowerCase().replace(/[\s_]/g, '').replace({ 2: /^0b(?=.)/, 8: /^0o(?=.)/, 16: /^0x(?=.)/ }[base], ''); return { 2: /^[01]+$/, 8: /^[0-7]+$/, 16: /^[0-9a-f]+$/ }[base].test(s) ? BigInt(`${{ 2: '0b', 8: '0o', 16: '0x' }[base]}${s}`) : null; }
const run2 = (x) => String(x).toLowerCase().replace(/0x|[\s_,]/g, '');
/** Was that right? Given is a number, an order, a matrix, {angle, range}, a stake, or {line, because}. */
export function judge(q, given) {
  if (given === null || given === undefined) return false;
  if (q.kind === 'num') return Math.abs(given - q.answer) <= (q.near ?? 1e-9);
  if (q.kind === 'nums') return q.fields.every((f, i) => Math.abs(given[i] - f.answer) <= (f.near ?? 1e-6));
  if (q.kind === 'text' && q.base) return [q.answer, ...(q.accept ?? [])].some((x) => (q.bytes ? run2(x) === run2(given) : inBase(given, q.base) !== null && inBase(x, q.base) === inBase(given, q.base)));
  if (q.kind === 'text') return [q.answer, ...(q.accept ?? [])].some((x) => sameText(x, given));
  if (q.kind === 'pick') return given === q.right;
  if (q.kind === 'cards') return given.length === q.k && run(q.cards, given, q.starts).every((p, i) => same(p, q.goals[i]));
  if (q.kind === 'forge') return run([given], [0], q.starts).every((p, i) => same(p, q.goals[i]));
  if (q.kind === 'aim') return q.answers.some((a) => gap(a, given.angle) <= q.tol) && (q.bearingOnly || Math.abs(given.range - q.range) <= q.range * 0.08);
  if (q.kind === 'bet') return betRight(q, given);
  if (q.kind === 'flaw') return given.line === q.bad && (q.bad < 0 || given.because === q.right);
  if (q.kind === 'next') return given === q.right;
  // Order: every line must come after the lines it needs. Unless q.needs says otherwise, that's the one before it.
  return given.length === q.lines.length && given.every((x, i) => (q.needs ? q.needs[x] : x ? [x - 1] : []).every((n) => given.indexOf(n) >= 0 && given.indexOf(n) < i));
}

// ---------- Ratings, the way chess does them. New ones move fast.
export const START = 1200;
export const chanceOf = (you, q) => 1 / (1 + 10 ** ((q - you) / 400));
const pull = (n) => (n < 5 ? 150 : n < 12 ? 80 : n < 30 ? 45 : 28);
export const fresh = () => ({ subjects: {}, skills: {}, days: {}, log: [], seen: [], v: 2 });
/** Your rating. In a subject you haven't tried, halfway between the start and what you manage elsewhere. */
export const mine = (s, sub) => { if (s.subjects[sub]) return s.subjects[sub].r; const known = Object.values(s.subjects).filter((x) => x.n > 2); return known.length ? (START + known.reduce((a, x) => a + x.r, 0) / known.length) / 2 : START; };
const DAY = 864e5;
/** When a skill should come round again. */
export const dueAt = (k) => k.due ?? k.t + (k.last.at(-1) === 1 ? 2 * DAY : 6e5);
/** The rating log, [second, subject, rating]: the older half keeps only each day's last rating. */
const thin = (log) => { const half = log.slice(0, 2000), last = new Map(half.map((x) => [`${x[1]} ${new Date(x[0] * 1000).toDateString()}`, x])); return [...half.filter((x) => last.get(`${x[1]} ${new Date(x[0] * 1000).toDateString()}`) === x), ...log.slice(2000)]; };
// Before the log, each subject kept its last 60 ratings without times. They ran up to its last answer, about a minute each.
const logOf = (s) => s?.log ?? Object.entries(s?.subjects ?? {}).flatMap(([sub, x]) => (x.h ?? []).map((r, i, all) => [Math.round(x.t / 1000) - 60 * (all.length - 1 - i), sub, r])).sort((a, b) => a[0] - b[0]);
/** The name of one exact problem. */
export const tag = (q) => [q.skill, ...q.made].join('~');
/** Whether it has been answered before. A second answer to it is for practice only. */
export const answered = (s, q) => !!s.done?.includes(tag(q));
/** Saves one answer and returns how far your rating moved. score: 1 clean, 0.5 with a hint or very slowly, 0 missed. */
export function record(s, q, score, now = Date.now()) {
  const sub = skills[q.skill].subject, a = (s.subjects[sub] ??= { r: mine(s, sub), n: 0 }), was = Math.round(a.r);
  a.r = Math.max(400, a.r + pull(a.n) * (score - chanceOf(a.r, q.rating)));
  a.n++; a.t = now; s.log.push([Math.round(now / 1000), sub, Math.round(a.r)]); if (s.log.length > 4000) s.log = thin(s.log);
  const k = (s.skills[q.skill] ??= { r: Math.min(a.r, top(q.skill)), n: 0, last: [] });
  k.r = Math.max(400, k.r + Math.max(70, pull(k.n)) * (score - chanceOf(k.r, q.rating)));
  // Clean answers push the next one further away; a miss brings it back today.
  const rested = !k.gap || now >= dueAt(k) - k.gap * 0.3;
  k.gap = score === 1 ? (k.gap ? (rested ? Math.min(120 * DAY, k.gap * 2.4) : k.gap) : DAY) : score ? Math.max(DAY / 2, (k.gap ?? 0) * 0.6) : 0;
  k.due = now + (k.gap || 6e5);
  k.n++; k.t = now; k.last = [...k.last, score].slice(-6);
  const d = new Date(now), day = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; s.days[day] = (s.days[day] ?? 0) + 1;
  if (q.made) s.done = [...(s.done ?? []), tag(q)].slice(-300);
  if (q.key) s.seen = [...s.seen.filter((x) => x !== q.key), q.key].slice(-20);
  return Math.round(a.r) - was;
}
/** Mastered: the top rung answered cleanly, recently and more than once. */
/** high is the skill's top rating, for when its book isn't here yet. */
export const mastered = (s, id, high = top(id)) => { const k = s.skills[id]; return Boolean(k && k.last.slice(-3).length === 3 && k.last.slice(-3).every((x) => x === 1) && k.r >= high - 50); };

const OPENERS = [['forge', 1], ['birthday', 0], ['mul2', 0], ['bounce', 0], ['flaw', 1], ['bird', 0], ['quad', 0]];
/** The next problem: a subject that's due, then a skill near your level that needs it. */
export function next(s, { subject, recent = [], r = Math.random, now = Date.now() } = {}) {
  // The first few show the range, and are worth your time from the start.
  const first = OPENERS[Object.values(s.subjects).reduce((n, x) => n + x.n, 0)];
  if (!subject && first && inMix(s).includes(skills[first[0]].subject) && !recent.includes(first[0])) return make(...first, r, s.seen);
  const lately = recent.map((id) => skills[id].subject);
  const mix = inMix(s), subs = subject ? [subject] : mix.length > 1 ? mix.filter((x) => !lately.slice(-Math.min(8, Math.ceil(mix.length / 2))).includes(x)) : mix;
  // Quick mental maths, or its cousin in hex, comes round every few problems, whatever else is in the mix.
  const short = ['mental', 'bits'].filter((x) => mix.includes(x)), quick = !subject && mix.length > 5 && short.length && lately.length > 3 && !lately.slice(-5).some((x) => short.includes(x));
  const sub = quick ? short[Math.floor(r() * short.length)] : subs[Math.floor(r() * subs.length)], me = mine(s, sub);
  // Something you've met that's due again, most overdue first, takes turns with new things.
  const due = Object.keys(s.skills).filter((id) => skills[id] && (quick || subject ? skills[id].subject === sub : subs.includes(skills[id].subject)) && dueAt(s.skills[id]) <= now && !recent.slice(subject ? -2 : -7).includes(id)).map((id) => [id, (now - dueAt(s.skills[id])) / Math.max(36e5, s.skills[id].gap ?? 0)]).sort((a, b) => b[1] - a[1]).slice(0, 3);
  if (due.length && r() < 0.55) { const [id] = due[Math.floor(r() * due.length)]; return make(id, rung(id, (s.skills[id].r + mine(s, skills[id].subject)) / 2 + 40), r, s.seen); }
  const list = Object.values(skills).filter((k) => k.subject === sub && !recent.slice(subject ? -2 : -7).includes(k.id)).map((k) => {
    const mineK = s.skills[k.id], at = rung(k.id, mineK ? (mineK.r + me) / 2 + 40 : me + 20), off = Math.abs(k.rungs[at][0] - me - 20);
    const shaky = mineK ? 1 - mineK.last.reduce((a, b) => a + b, 0) / mineK.last.length : 0.45, rested = mineK ? Math.min(1, (now - mineK.t) / 6048e5) : 0.4;
    return { id: k.id, at, w: Math.exp(-((off / 130) ** 2)) * (0.25 + 1.8 * shaky + rested) + 1e-6 }; // what you miss comes up several times as often as what you've got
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
    const x = a?.[part]?.[id], y = b?.[part]?.[id]; out[part][id] = !y || (x && x.t >= y.t) ? x : y;
  }
  for (const d of new Set([...Object.keys(a?.days ?? {}), ...Object.keys(b?.days ?? {})])) out.days[d] = Math.max(a?.days?.[d] ?? 0, b?.days?.[d] ?? 0);
  out.log = [...new Map([...logOf(a), ...logOf(b)].map((x) => [`${x[0]} ${x[1]}`, x])).values()].sort((x, y) => x[0] - y[0]); if (out.log.length > 4000) out.log = thin(out.log);
  const off = [a?.off, b?.off].filter(Boolean).sort((x, y) => y.t - x.t)[0]; if (off) out.off = off;
  const done = [...new Set([...(b?.done ?? []), ...(a?.done ?? [])])]; if (done.length) out.done = done.slice(-300);
  const films = { ...a?.films, ...b?.films }; if (Object.keys(films).length) out.films = films;
  out.seen = [...new Set([...(b?.seen ?? []), ...(a?.seen ?? [])])].slice(-20);
  return out;
}

