// Shared by every chapter of complex analysis: complex numbers, tidy TeX, question builders, and the proof engine.
import { choices, choose, fact, frac, gcd, int, lcm, mod, nonzero, pick, poly, round, sample, shuffle, texMatrix } from '../kit.js';
export { choices, choose, fact, frac, gcd, int, lcm, mod, nonzero, pick, poly, round, sample, shuffle, texMatrix };
export const E = '\\varepsilon', D = '\\delta', CC = '\\mathbb C', DD = '\\mathbb D', HH = '\\mathbb H', PI = Math.PI;

// ---------- Complex numbers are pairs [x, y]
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div = (a, b) => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
export const abs = (a) => Math.hypot(a[0], a[1]), abs2 = (a) => a[0] ** 2 + a[1] ** 2, conj = (a) => [a[0], -a[1]], arg = (a) => Math.atan2(a[1], a[0]), scale = (k, a) => [k * a[0], k * a[1]], cis = (t, r = 1) => [r * Math.cos(t), r * Math.sin(t)], ipow = (a, n) => { let p = [1, 0]; for (let i = 0; i < Math.abs(n); i++) p = mul(p, a); return n < 0 ? div([1, 0], p) : p; };
/** A complex number in TeX: cx([3, -1]) is "3 - i". Parts may be [n, d] pairs for fractions. */
export const cx = ([x, y]) => { const f = (a) => (Array.isArray(a) ? frac(a[0], a[1]) : `${round(a, 6)}`), X = f(x), Y = f(y).replace('-', ''), neg = f(y).startsWith('-'); if (Y === '0') return X; const im = `${Y === '1' ? '' : Y}i`; return X === '0' ? `${neg ? '-' : ''}${im}` : `${X} ${neg ? '-' : '+'} ${im}`; };
/** The same, in brackets when it has two parts or a minus sign. */
export const cp = (z) => { const s = cx(z); return /[ -]/.test(s) ? `(${s})` : s; };
/** z - a, for a complex a: "z - 2", "z + 3i", "z - (1 + i)". */
export const from = (a, z = 'z') => (!a[0] && !a[1] ? z : !a[1] ? `${z}${a[0] > 0 ? ' - ' : ' + '}${Math.abs(a[0])}` : !a[0] ? `${z}${a[1] > 0 ? ' - ' : ' + '}${Math.abs(a[1]) === 1 ? '' : Math.abs(a[1])}i` : `${z} - (${cx(a)})`);
/** A Gaussian integer with parts from -k to k, not 0. */
export const gauss = (r, k = 4) => { let a; do a = [int(r, -k, k), int(r, -k, k)]; while (!a[0] && !a[1]); return a; };
/** The two fields of a complex answer. */
export const parts = ([x, y], near) => [['Real part', x, near], ['Imaginary part', y, near]];
/** " + 3z", " - iz", " + (1 + i)z": one more term with a complex coefficient. head() takes the sign off a first plus. */
export const term = (z, s = '') => (!z[1] ? pm(z[0], s) : !z[0] ? ` ${z[1] < 0 ? '-' : '+'} ${Math.abs(z[1]) === 1 ? '' : Math.abs(z[1])}i${s}` : s ? ` + (${cx(z)})${s}` : z[0] < 0 && z[1] < 0 ? ` - (${cx([-z[0], -z[1]])})` : ` + ${cx(z)}`), head = (s) => s.replace(/^ \+ /, '').replace(/^ - /, '-');
export const P6 = (x) => round(x, 6), about = (z, d = 2) => cx(z.map((x) => round(x, d)));
/** The two fields of an answer wanted to 2 decimal places. */
export const approx = (z, near = 0.011) => parts(z.map(P6), near);
/** A multiple of pi in TeX, for the fraction n/d. */
export const piOf = (n, d = 1) => { const [a, b] = red(n, d); return a === 0 ? '0' : b === 1 ? `${co(a)}\\pi` : `${a < 0 ? '-' : ''}\\frac{${Math.abs(a) === 1 ? '' : Math.abs(a)}\\pi}{${b}}`; };
/** A curve for a plot, as [x, y] pairs, from a function of t in 0..1. */
export const loop = (f, n = 120) => Array.from({ length: n + 1 }, (_, i) => f(i / n).map((x) => round(x, 3)));
export const ring = (a, r, n = 60) => loop((t) => [a[0] + r * Math.cos(2 * PI * t), a[1] + r * Math.sin(2 * PI * t)], n);

/** All zeros of a polynomial with real or complex coefficients, lowest first, by the method of Durand and Kerner. */
export const zerosOf = (P) => { const c = P.map((x) => (Array.isArray(x) ? x : [x, 0])), n = c.length - 1, at = (z) => c.reduceRight((s, a) => add(mul(s, z), a), [0, 0]), big = Math.max(...c.slice(0, n).map((a, k) => (abs(a) / abs(c[n])) ** (1 / (n - k)))) || 1; let Z = Array.from({ length: n }, (_, k) => cis(0.4 + (2 * PI * k) / n, big)); for (let t = 0; t < 200; t++) { let most = 0; Z = Z.map((x, k) => { let d = c[n]; Z.forEach((y, j) => { if (j !== k) d = mul(d, sub(x, y)); }); const s = div(at(x), d); most = Math.max(most, abs(s)); return sub(x, s); }); if (most < 1e-13 * big) break; } return Z; };
/** Power series with real coefficients, as lists up to z^9: product, quotient, and the series of the exponential, sine and cosine of az. */
const N9 = Array.from({ length: 10 }, (_, i) => i);
export const ser = { mul: (a, b) => N9.map((n) => N9.slice(0, n + 1).reduce((s, k) => s + (a[k] ?? 0) * (b[n - k] ?? 0), 0)), div: (a, b) => { const q = []; for (const n of N9) q.push(((a[n] ?? 0) - q.reduce((s, x, k) => s + x * (b[n - k] ?? 0), 0)) / b[0]); return q; }, exp: (a) => N9.map((n) => a ** n / fact(n)), sin: (a) => N9.map((n) => (n % 2 ? ((n - 1) / 2) % 2 ? -1 : 1 : 0) * a ** n / fact(n)), cos: (a) => N9.map((n) => (n % 2 ? 0 : (n / 2) % 2 ? -1 : 1) * a ** n / fact(n)) };

// ---------- TeX
/** "+ -3" becomes "- 3", "x^{1}" becomes "x", and spaces are single, between dollar signs. Outside them a minus in front of a number becomes a true one. */
const FIX = [[/\\cdot(?=[a-z])(?!s(?![a-z]))/g, '\\cdot '], [/\\(sinh|cosh|tanh|sin(?!h)|cos(?!h)|tan(?!h)|log)(?=[a-zA-Z])/g, '\\$1 '],[/\\(pi|sum|infty|varepsilon|delta|alpha|beta|lambda|theta|rho|tau)(?=[a-zA-Z])/g, '\\$1 '], [/\+ ?-(?=[\d\\a-zA-Z(])/g, '- '], [/- ?-(?=[\d\\a-zA-Z(])/g, '+ '], [/(\\(?:int|sum|prod)_(?:\{[^{}]*\}|\w))?\^\{1\}/g, (_, sign) => (sign ? `${sign}^1` : '')], [/  +/g, ' '], [/(\\(?:sin|cos|tan)\^\d)(?=\d)/g, '$1 ']];
export const tidy = (s) => (typeof s === 'string' ? s.replace(/\$[^$]*\$|(?<![\w)])-(?=\d)/g, (m) => (m === '-' ? '−' : FIX.reduce((t, [a, b]) => t.replace(a, b), m))) : s);
/** Coefficient in front of a letter: 1 vanishes, -1 leaves its sign. */
export const co = (a) => (a === 1 ? '' : a === -1 ? '-' : `${a}`);
/** " + 3" or " - 3", or nothing for 0. With a letter: " + 3x". */
export const pm = (a, x = '') => (!a ? '' : ` ${a < 0 ? '-' : '+'} ${x && Math.abs(a) === 1 ? '' : Math.abs(a)}${x}`);
/** an + b, for whole a and b. */
export const lin = (a, b, x = 'n') => (a ? `${co(a)}${x}${pm(b)}` : `${b}`);
export const par = (a) => (`${a}`.startsWith('-') ? `(${a})` : `${a}`);
/** x - a, or x + 3, or just x. */
export const less = (x, a) => (typeof a === 'number' ? `${x}${pm(-a)}` : `${x} - ${a}`);
/** eps over d. */
export const eps = (d = 1) => (d === 1 ? E : `\\frac{${E}}{${d}}`);
export const red = (n, d) => { const g = (gcd(n, d) || 1) * (d < 0 ? -1 : 1); return [n / g || 0, d / g]; };
export const several = (r, lo, hi, k) => sample(r, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), k);
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
/** Different letters for sequences and points; for sets; for functions; and an index. Each proof should draw enough of them to make a few hundred versions. */
export const names = (r, k = 1, from = 'abcstuvwxyz') => sample(r, [...from], k);
export const sets = (r, k = 1) => sample(r, [...'ABCDSTUVWXY'], k), index = (r) => pick(r, ['n', 'k', 'm', 'j', 'i']);
export const funs = (r, k = 1) => sample(r, ['f', 'g', 'h', 'u', 'v', 'F', 'G', 'H', '\\phi', '\\psi'], k);
export const cases = (...rows) => `\\begin{cases} ${rows.map(([f, c]) => `${f} & ${c}`).join(' \\\\ ')} \\end{cases}`;
export const yesNo = (b) => (b ? 'Yes' : 'No');

// ---------- Questions
export const num = (ask, answer, steps, more) => ({ kind: 'num', ask: tidy(ask), answer: round(answer, 9), steps: steps.map(tidy), ...more });
/** fields: [label, answer, near?] */
export const nums = (ask, fields, steps, more) => ({ kind: 'nums', ask: tidy(ask), fields: fields.map(([label, x, near]) => ({ label: tidy(label), answer: round(x, 9), ...(near && { near }) })), steps: steps.map(tidy), ...more });
export const text = (ask, answer, hint, steps, more) => ({ kind: 'text', ask: tidy(ask), answer: `${answer}`, hint, steps: steps.map(tidy), ...more });
export const choose4 = (r, ask, right, wrongs, steps, more) => { const c = choices(r, tidy(right), wrongs.map(tidy)); return c && { kind: 'pick', ask: tidy(ask), ...c, steps: steps.map(tidy), ...more }; };
/** n/d: a short decimal is one number, anything else a numerator and a denominator. */
export const ratio = (ask, n, d, steps, more) => { [n, d] = red(n, d); return [1, 2, 4, 5, 8, 10, 20].includes(d) ? num(ask, n / d, steps, more) : nums(`${ask} Give a fraction in lowest terms${n < 0 ? ', with any minus sign on top' : ''}.`, [['Numerator', n], ['Denominator', d]], steps, more); };
/** "Which of these ...?" with the rows numbered in a table; the answer is their numbers written together, like 24. rows: { s, why, ...anything test needs }. */
export const tally = (r, ask, rows, test, tip, head = '') => { const yes = rows.map((x, i) => (test(x) ? i + 1 : 0)).filter(Boolean); return num(`${ask} Give their numbers together, like 24, or 0 for none.`, Number(yes.join('') || 0), [...rows.map((x, i) => `${i + 1}: ${test(x) ? 'yes' : 'no'}. ${x.why}`), ...[tip].flat().filter(Boolean)].slice(0, 6), { show: { table: { head: ['', head], rows: rows.map((x, i) => [i + 1, tidy(x.s)]) } } }); };
/** n different rows from a list of makers. */
export const draw = (r, makers, n = 4) => sample(r, makers, n).map((f) => f(r));
/** Points along a curve, for a plot. */
export const trace = (f, a, b, n = 80, lo = -1e3, hi = 1e3) => { const out = []; for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n, y = f(x); if (Number.isFinite(y) && y >= lo && y <= hi) out.push([round(x, 4), round(y, 4)]); } return out; };
export const plotOf = (curves, x, y, points = []) => ({ plot: { x, y, curves, points } });

// ---------- Proofs
/**
 * A proof is an object, or a function of r that returns one (or null to be asked again):
 *   { claim, lines, faults, uses, drops, needs, tip }
 * lines  the sound argument, 4 to 6 lines, in the only order that works (or give needs).
 * faults [at, line, why, fix, then?]: line replaces lines[at], then replaces what follows it. Or { at, lines, why, fix } when more has to change.
 *        At least three, because each one's reason is a decoy for the others.
 * uses   [what, index]: "which line first uses this?"
 * drops  [hypothesis, example, [three examples that don't defeat it], why]: the hypothesis goes, and an example appears.
 *        A hypothesis that starts with "?" is a whole question of its own.
 * tip    one or two sentences on the idea, shown after every answer.
 * Write it with plain letters: renamed() swaps the names of points, indexes, functions and sets at random, the same way
 * all through the proof. fixed: 'xK' keeps those letters, fixed: true keeps all. The letters c d e h i r C E K L M N P Q R are never touched.
 */
const list = (s) => s.split(' '), KINDS = [['a b c p q', 'a b c p q'], ['z w s \\zeta', 'z w s \\zeta \\xi'], ['n m k j l', 'n m k j l'], ['f g h F G', 'f g h F G H \\phi \\psi'], ['\\Omega U V', '\\Omega U V W'], ['\\gamma \\sigma', '\\gamma \\sigma \\eta'], ['\\alpha \\beta \\lambda \\mu', '\\alpha \\beta \\lambda \\mu \\kappa \\nu'], ['r \\rho', 'r \\rho'], ['t', 't \\tau'], ['\\theta', '\\theta \\vartheta'], ['R', 'R S'], ['M', 'M K B'], ['\\omega', '\\omega \\varrho'], ['Z W', 'Z W P Q A B']].map((x) => x.map(list)), PAIRS = [['x', 'y'], ['u', 'v'], ['a', 'b'], ['s', 't'], ['p', 'q']], TOKEN = /\\(?:text|operatorname|mathrm|begin|end)\{[^{}]*\}|\\mathbb ?\{?[A-Z]\}?|\\[a-zA-Z]+|[a-zA-Z]/g;
export const renamed = (r, s) => {
  if (s.fixed === true) return s; const used = new Set(), each = (v, f) => (typeof v === 'string' ? v.replace(/\$[^$]*\$/g, f) : Array.isArray(v) ? v.map((x) => each(x, f)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, each(x, f)])) : v);
  each(s, (m) => { for (const t of m.match(TOKEN) ?? []) used.add(t); return m; }); const to = {}, keep = [...(s.fixed ?? '').match(TOKEN) ?? [], ...(/(?<![a-zA-Z])n\(/.test(JSON.stringify(s)) ? ['n'] : [])];
  if (used.has('x') && used.has('y') && !keep.includes('x')) { const [x, y] = pick(r, PAIRS.filter((p) => p[0] === 'x' || p.every((t) => !used.has(t)))); to.x = x; to.y = y; used.add(x); used.add(y); }
  for (const [from, into] of KINDS) { const here = from.filter((x) => used.has(x) && !keep.includes(x) && !Object.values(to).includes(x)), free = shuffle(r, into.filter((x) => here.includes(x) || !used.has(x))); here.forEach((x, i) => { to[x] = free[i]; used.add(free[i]); }); }
  const { id, ...rest } = s; return { id, ...each(rest, (m) => m.replace(TOKEN, (t, at) => (to[t] ? `${t[0] === '\\' && /\\[a-zA-Z]+$/.test(m.slice(0, at)) ? ' ' : ''}${to[t]}${to[t][0] === '\\' ? ' ' : ''}` : t)).replace(/ +([$)}\],^_])/g, '$1')) };
};
const fault = (f) => (Array.isArray(f) ? { at: f[0], line: f[1], why: f[2], fix: f[3], then: f[4] } : { ...f, line: f.lines[f.at] });
const rowsOf = (lines) => ({ table: { head: ['', 'Argument'], rows: lines.map((x, i) => [i + 1, x]) } });
const MODES = {
  order: (r, s) => (s.noOrder ? null : { kind: 'order', ask: 'Put the lines in the order that makes a proof.', claim: s.claim, lines: s.lines, ...(s.needs && { needs: s.needs }), steps: [...s.tip, 'Each line may use only what stands above it.'] }),
  flaw: (r, s) => {
    const all = (s.faults ?? []).map(fault), whys = [...new Set(all.map((x) => x.why))], f = r() < 0.13 ? null : pick(r, all); if (whys.length < 3) return null;
    if (!f) return { kind: 'flaw', ask: 'Find the first line that does not follow from the assumptions and the lines above it.', claim: s.claim, lines: s.lines, bad: -1, because: sample(r, whys, 3), right: -1, steps: [...s.tip, 'Every line follows from the ones above it.'] };
    const { at, line, why, fix, then } = f, because = shuffle(r, [why, ...sample(r, whys.filter((x) => x !== why), 2)]);
    return { kind: 'flaw', ask: 'Find the first line that does not follow from the assumptions and the lines above it.', claim: s.claim, lines: f.lines ?? [...s.lines.slice(0, at), line, ...(then ?? s.lines.slice(at + 1))], bad: at, because, right: because.indexOf(why), steps: [`Line ${at + 1} is where it fails. ${why}.`, fix, ...s.tip].filter(Boolean) };
  },
  next: (r, s) => {
    const plain = (s.faults ?? []).filter(Array.isArray).map(fault), at = pick(r, [...new Set(plain.map((f) => f.at))].filter((k) => k > 0)); if (!at) return null;
    // A later sound line may only be a wrong option if it really has to wait. Where nobody has said which lines wait (noOrder without needs), the wrong options are false lines only.
    const free = s.noOrder && !s.needs, bad = plain.filter((f) => f.at === at), rest = free ? plain.filter((f) => f.at !== at).map((f) => f.line) : s.lines.filter((_, j) => j > at && (!s.needs || s.needs[j].some((k) => k >= at)));
    const c = choices(r, s.lines[at], [...new Set([...bad.map((f) => f.line), ...rest])], 2); if (!c) return null;
    const said = (free ? plain.filter((f) => c.options.includes(f.line)) : bad).slice(0, 2).map((f) => `${f.why}.`);
    return { kind: 'pick', ask: `Claim: ${s.claim} A proof begins as shown. Which next line is sound?`, show: rowsOf(s.lines.slice(0, at)), ...c, steps: [`The next line is: ${s.lines[at]}`, `On the tempting one${said.length > 1 ? 's' : ''}: ${said.join(' ')}`, ...s.tip] };
  },
  use: (r, s) => { if (!s.uses?.length) return null; const [what, i] = pick(r, s.uses); return { kind: 'num', ask: `Claim: ${s.claim} Which line is the first to use ${what}? Give its number.`, show: rowsOf(s.lines), answer: i + 1, steps: [`Line ${i + 1}: ${s.lines[i]}`, `Without ${/^that /.test(what) ? 'the fact ' : ''}${what}, that line has nothing to stand on.`, ...s.tip] }; },
  drop: (r, s) => { if (!s.drops?.length) return null; const [h, ex, not, why] = pick(r, s.drops), c = choices(r, ex, not); return c && { kind: 'pick', ask: h[0] === '?' ? `Claim: ${s.claim} ${h.slice(1)}` : `Claim: ${s.claim} Drop the assumption that ${h}. Which example breaks the claim?`, ...c, steps: [why, ...s.tip] }; },
};
/** Letters are renamed, so "a" and "an" in front of one have to follow. */
const article = (v) => (typeof v === 'string' ? tidy(v).replace(/\ban? \$(?=([a-zA-Z])(?![a-zA-Z]))/g, (_, x) => (/[aefhilmnorsxAEFHILMNORSX]/.test(x) ? 'an $' : 'a $')) : v);
/** A rung that draws one of the proofs and one way of asking about it. kinds says which ways, repeated for weight. */
export const proof = (kinds, ...specs) => Object.assign((r) => {
  const got = pick(r, specs), made = typeof got === 'function' ? got(r) : got; if (!made) return null; const raw = renamed(r, made), s = { ...raw, tip: raw.tip ? [raw.tip].flat() : [] }, q = MODES[pick(r, kinds.flat())](r, s); if (!q || q.ask.length > 335) return null;
  for (const k of ['ask', 'claim']) if (q[k]) q[k] = article(q[k]); for (const k of ['lines', 'steps', 'options', 'because']) if (q[k]) q[k] = q[k].map(article); if (q.show) q.show.table.rows = q.show.table.rows.map(([i, x]) => [i, article(x)]); q.steps = q.steps.slice(0, 5); q.data = { proof: made.id, ...(made.claimData && { claim: made.claimData }), sound: s.lines.map(article) }; if (!made.id) throw new Error(`a proof without an id: ${made.claim}`); return q;
}, { specs });
/** One proof: its id (for the tests), the claim, the sound lines, the faults, and anything else from the list above. */
export const thm = (id, claim, lines, faults, more = {}) => ({ id, claim, lines, faults, ...more });
/** A rung that asks one of several makers. */
export const any = (...makers) => (r) => pick(r, makers)(r);
export const BUILD = ['order', 'next', 'use'], BREAK = ['flaw', 'flaw', 'flaw', 'drop'];
/** A level whose check in the tests has a name, so that it does not depend on its place. */
export const named = (check, make) => Object.assign(make, { check });
/** Every sentence a proof may ask, to test that none is too long to be shown. */
export const asks = (s) => [`Claim: ${s.claim} A proof begins as shown. Which next line is sound?`, ...(s.uses ?? []).map(([w]) => `Claim: ${s.claim} Which line is the first to use ${w}? Give its number.`), ...(s.drops ?? []).map(([h]) => (h[0] === '?' ? `Claim: ${s.claim} ${h.slice(1)}` : `Claim: ${s.claim} Drop the assumption that ${h}. Which example breaks the claim?`))].map(tidy);
/** The two usual rungs of a proof skill: build it, then break it. */
export const proofs = ([a, sa], [b, sb], ...specs) => [[a, sa, proof(BUILD, ...specs)], [b, sb, proof(BREAK, ...specs)]];
