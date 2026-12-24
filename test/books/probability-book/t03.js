// Chapter 3. Set expressions are parsed from the TeX the reader sees and evaluated on every kind of outcome.
// Statements about probabilities are settled by searching small explicit models, or by exact formulas written here.
// axiom-consequences[1] (order): the claim is checked numerically; the order of the lines is not checked by machine.
import { assert, range, add, close, sameLetters, firstWrong, ordered, numsIn } from './tools.js';

// ---------- A small parser for set expressions in TeX.
function parse(src) {
  const t = src.replace(/\$/g, '').match(/\\cap|\\cup|\\setminus|\^c|[A-Z]|\(|\)/g); let i = 0;
  const atom = () => { let f; if (t[i] === '(') { i++; f = expr(); assert.equal(t[i++], ')'); } else { const x = t[i++]; assert.match(x, /^[A-Z]$/); f = (w) => w[x]; } while (t[i] === '^c') { i++; const g = f; f = (w) => !g(w); } return f; };
  const expr = () => { let f = atom(); while (i < t.length && t[i] !== ')') { const op = t[i++], g = atom(), h = f; f = op === '\\cap' ? (w) => h(w) && g(w) : op === '\\cup' ? (w) => h(w) || g(w) : (w) => h(w) && !g(w); } return f; };
  const f = expr(); assert.equal(i, t.length, src); return f;
}
const worlds = (names) => range(0, 2 ** names.length - 1).map((m) => Object.fromEntries(names.map((x, j) => [x, Boolean((m >> j) & 1)])));
const same = (f, g, names) => worlds(names).every((w) => f(w) === g(w));
/** What each phrase means, said directly about an outcome: a, b, d are whether it lies in the three events. */
const MEANS = [(a, b) => a !== b, (a, b) => a && !b, (a, b) => !a && !b, (a, b) => !(a && b), (a, b) => !(a && !b), (a, b, d) => a + b + d >= 2, (a, b, d) => a + b + d === 0, (a, b, d) => a && b + d === 1, (a, b, d) => (a || b) && !d, (a, b, d) => a + b + d === 3 || a + b + d === 0, (a, b, d) => a && !(b && d)];

// ---------- Probabilities on the four atoms of two events, in steps of 0.05: every model there is.
const GRID = []; for (let x = 0; x <= 20; x++) for (let y = 0; x + y <= 20; y++) for (let z = 0; x + y + z <= 20; z++) GRID.push([x * 5, y * 5, z * 5]); // [both, A only, B only] in hundredths
const exists = (test) => GRID.some(([i, a, b]) => test(a + i, b + i, i, a + b + i));
const always = (a0, b0, test) => GRID.filter(([i, a, b]) => a + i === a0 && b + i === b0).every(([i, a, b]) => test(i, a + b + i));
const forced = (d) => {
  if (d.t === 'fixed') return d.v;
  if (d.t === 'sub') return exists((a, b, i) => a === d.a && i === d.i);
  if (d.t === 'disjoint') return exists((a, b, i) => a === d.a && b === d.b && i === 0);
  if (d.t === 'overlapAtLeast') return always(d.a, d.b, (i) => i >= d.x);
  if (d.t === 'union') return exists((a, b, i, u) => a === d.a && b === d.b && u === d.u);
  if (d.t === 'pigeon') return d.k * d.p > 100; // k disjoint events of size p fit in 100 hundredths exactly when kp <= 100
  return assert.fail(d.t);
};

// ---------- Events about a uniform point, as membership tests; limits are read off far along the sequence.
const member = (e, n) => (x) => (e.f === 'le' ? x <= e.a + (e.s * e.c) / n : e.f === 'near' ? Math.abs(x - e.a) < e.c / n : e.f === 'gt' ? x > e.c / n : e.f === 'ge' ? x >= 1 - e.c / n : e.f === 'band' ? x > e.a - e.c / n && x < e.b + e.c / n : n % 2 ? x <= e.a : x > e.a);
const measure = (f) => { let c = 0; const N = 20000; for (let i = 0; i < N; i++) if (f((i + 0.5) / N)) c++; return c / N; };
const limitTruth = (e) => {
  const big = 4000, f = member(e, big), g = member(e, big + 1);
  if (e.ask === 'converges') return Math.abs(measure(f) - measure(g)) < 1e-3;
  if (e.ask === 'prob') return Math.abs(measure(f) - e.v) < 2e-3;
  const pts = [0, 1, e.a, e.b].filter((x) => x !== undefined), inAll = (x) => range(1, 60).every((n) => member(e, n * 97)(x)), inSome = (x) => range(1, 60).some((n) => member(e, n * 97)(x));
  if (e.ask === 'empty') return !pts.some(inAll); // shrinking: is any special point in all of them?
  if (e.ask === 'omega') return pts.every(inSome) && inSome(0.5);
  if (e.ask === 'contains') return inSome(e.a);
  return assert.fail(e.ask);
};

// ---------- sigma-algebras by the definition.
const isAlgebra = (sets, n) => { const keys = new Set(sets.map((s) => s.join())), has = (s) => keys.has([...s].sort((a, b) => a - b).join()); if (!has(range(1, n))) return false; for (const s of sets) if (!has(range(1, n).filter((x) => !s.includes(x)))) return false; for (const s of sets) for (const t of sets) if (!has([...new Set([...s, ...t])])) return false; return true; };
/** The sets of a collection, read from its TeX. */
const readSets = (s, n) => { const body = s.slice(3, -3), out = []; for (const m of body.matchAll(/\\varnothing|\\Omega|\\\{([\d, ]+)\\\}/g)) out.push(m[0] === '\\varnothing' ? [] : m[0] === '\\Omega' ? range(1, n) : m[1].split(',').map(Number)); return out; };

/** The chance that the w-th of k players wins, by following the game turn by turn. */
const turns = (k, who, p) => { let alive = 1, win = 0; for (let t = 1; t < 4000 && alive > 1e-16; t++) { if ((t - 1) % k === who - 1) win += alive * p; alive *= 1 - p; } return win; };

export default {
  'event-language': [
    (q) => { const names = q.data.names, args = (w) => names.map((x) => w[x]), mean = (w) => Boolean(MEANS[q.data.phrase](...args(w))), fits = q.options.map((o) => same(parse(o), mean, names)); assert.deepEqual(fits.map((x, i) => (x ? i : -1)).filter((i) => i >= 0), [q.right], q.ask + q.options.join(' | ')); assert.equal(new Set(q.options).size, 4); return true; },
    (q) => sameLetters(q, q.show.table.rows.map(([, s]) => { const [l, r] = s.split(' = '); return same(parse(l), parse(r), q.data.names); })),
  ],
  'axiom-consequences': [
    (q) => sameLetters(q, q.data.kinds.map(forced)),
    (q) => { const d = q.data; return ordered(q, d.t === 'ie' ? d.a + d.b - d.i === d.u && always(d.a - (d.a % 5), d.b - (d.b % 5), () => true) : d.t === 'bonferroni' ? GRID.every(([i, a, b]) => a + b + i > 100 || i >= a + i + b + i - 100) : d.t === 'boole' ? d.a + d.b + d.c > 0 : d.t === 'eventually' ? (1 - d.p) ** 5000 < 1e-9 && close(numsIn(q.lines.find((l) => l.includes('for instance')).split('for instance')[1]).at(-1), 1 - (1 - d.p) ** d.n) : d.k / d.N > 0); },
    (q) => { const d = q.data, p = d.p; if (d.fam === 'zero') return firstWrong(q, (name) => ({ pB: (1 - p) ** 4, shrinks: 1, limit: (1 - p) ** 3000, eventually: 1 - (1 - p) ** 3000, empty: 0 })[name], 1e-7); if (d.fam === 'geo') { let even = 0, odd = 0; for (let k = 1; k < 5000; k++) { const m = p * (1 - p) ** (k - 1); if (k % 2) odd += m; else even += m; } return firstWrong(q, (name) => ({ even, odd, total: even + odd, finiteReaches: 0 })[name], 1e-7); } return firstWrong(q, (name) => ({ posSumInfinite: 1, zeroSum: 0, axiomsSilent: 0 })[name]); },
  ],
  'limits-of-events': [
    (q) => sameLetters(q, q.data.events.map(limitTruth)),
    (q) => turns(q.data.k, q.data.who, q.data.p),
  ],
  'event-algebras': [
    (q) => sameLetters(q, q.show.table.rows.map(([, s]) => isAlgebra(readSets(s, q.data.n), q.data.n))),
  ],
  'union-bound-gap': [
    (q) => { const { n, p } = q.data; return { v: n * p - (1 - (1 - p) ** n), abs: q.near ?? 0.15 * q.answer }; },
  ],
};
// The v1 rung countable-additivity[0], checked on real models rather than by its own formula: see more.js.
/** Random events on a small space; returns the two sums and the true union probability. */
export const bonferroni = (r, n) => { const atoms = range(1, 40).map(() => r()), tot = add(atoms), ev = range(1, n).map(() => atoms.map(() => r() < 0.3)), P = (f) => add(atoms.filter((_, j) => f(j))) / tot; let s1 = 0, s2 = 0; for (let i = 0; i < n; i++) { s1 += P((j) => ev[i][j]); for (let k = i + 1; k < n; k++) s2 += P((j) => ev[i][j] && ev[k][j]); } return [s1, s2, P((j) => ev.some((e) => e[j]))]; };
