// Shared by every chapter of real analysis: tidy TeX, question builders, and the proof engine.
import { choices, choose, fact, frac, gcd, int, lcm, mod, nonzero, pick, poly, round, sample, shuffle } from '../kit.js';
export { choices, choose, fact, frac, gcd, int, lcm, mod, nonzero, pick, poly, round, sample, shuffle };
export const E = '\\varepsilon', D = '\\delta', R = '\\mathbb R', Q = '\\mathbb Q', N = '\\mathbb N';

// ---------- TeX
/** "+ -3" becomes "- 3", "x^{1}" becomes "x" (an upper limit stays, apart from a number behind it), and spaces are single, between dollar signs. Outside them a minus in front of a number becomes a true one. */
const FIX = [[/\+ ?-(?=[\d\\a-zA-Z(])/g, '- '], [/- ?-(?=[\d\\a-zA-Z(])/g, '+ '], [/(\\(?:int|sum|prod)_(?:\{[^{}]*\}|\w))?\^\{1\}(?=(\d?))/g, (_, sign, next) => (sign ? `${sign}^1${next && ' '}` : '')], [/- \(-(\d+)\)\|/g, '+ $1|'], [/ - 0\|/g, '|'], [/  +/g, ' ']];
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
/** 0.0123, but 2.38 \cdot 10^{-7} for tiny numbers, never 2.38e-7. For use between dollar signs. */
export const sci = (x, d = 3) => { if (!x || Math.abs(x) >= 0.001) return `${Number(x.toPrecision(d))}`; const [a, e] = x.toExponential(d - 1).split('e'); return `${Number(a)}\\cdot10^{${Number(e)}}`; };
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
 * faults [at, line, why, fix, then?]: line replaces lines[at], then replaces what follows it.
 *        [at, line, why, fix, then, bad]: line is a poor but true choice, and lines[bad] is the first that no longer follows. Or { at, lines, why, fix } when more has to change.
 *        At least three, because each one's reason is a decoy for the others.
 * uses   [what, index]: "which line first uses this?"
 * drops  [hypothesis, example, [three examples that don't defeat it], why]: the hypothesis goes, and an example appears.
 *        A hypothesis that starts with "?" is a whole question of its own.
 * tip    one or two sentences on the idea, shown after every answer.
 * Write it with plain letters: renamed() swaps the names of points, indexes, functions and sets at random, the same way
 * all through the proof. fixed: 'xK' keeps those letters, fixed: true keeps all. The letters c d e h i r C E K L M N P Q R are never touched.
 */
const KINDS = [['abpqstuvxyz', 'abpqstuvwxyz'], ['nmkj', 'nmkji'], ['fg', 'fgFGH'], ['ABSTUV', 'ABDSTUVWXYZ']], TOKEN = /\\(?:text|operatorname|mathrm)\{[^{}]*\}|\\[a-zA-Z]+|[a-zA-Z]/g;
export const renamed = (r, s) => {
  if (s.fixed === true) return s; const used = new Set(), each = (v, f) => (typeof v === 'string' ? v.replace(/\$[^$]*\$/g, f) : Array.isArray(v) ? v.map((x) => each(x, f)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, each(x, f)])) : v);
  each(s, (m) => { for (const t of m.match(TOKEN) ?? []) if (t.length === 1) used.add(t); return m; }); const to = {}, keep = (s.fixed ?? '') + (/(?<![a-zA-Z\\])B(\\\\left)?\(/.test(JSON.stringify(s)) ? 'B' : '');
  for (const [from, into] of KINDS) { const here = [...from].filter((x) => used.has(x) && !keep.includes(x)), free = shuffle(r, [...into].filter((x) => here.includes(x) || !used.has(x))); here.forEach((x, i) => { to[x] = free[i]; }); }
  return each(s, (m) => m.replace(TOKEN, (t) => to[t] ?? t));
};
const fault = (f) => (Array.isArray(f) ? { at: f[0], line: f[1], why: f[2], fix: f[3], then: f[4], bad: f[5] } : { ...f, line: f.lines[f.at] });
const FIRST = 'Find the first line that does not follow. A poor choice is not wrong yet: mark the line that draws a false conclusion.';
const rowsOf = (lines) => ({ table: { head: ['', 'Argument'], rows: lines.map((x, i) => [i + 1, x]) } });
/** How long a line looks: a command counts as one letter. */
const size = (t) => t.replace(/\\[a-zA-Z]+/g, 'x').replace(/[${}\\^_]/g, '').length;
const MODES = {
  order: (r, s) => (s.noOrder ? null : { kind: 'order', ask: 'Put the lines in the order that makes a proof.', claim: s.claim, lines: s.lines, ...(s.needs && { needs: s.needs }), steps: [...s.tip, 'Each line may use only what stands above it.'] }),
  flaw: (r, s) => {
    const all = (s.faults ?? []).map(fault), whys = [...new Set(all.map((x) => x.why))], f = r() < 0.13 ? null : pick(r, all); if (whys.length < 3) return null;
    if (!f) return { kind: 'flaw', ask: FIRST, claim: s.claim, lines: s.lines, bad: -1, because: sample(r, whys, 3), right: -1, steps: [...s.tip, 'Every line follows from the ones above it.'] };
    const { at, line, why, fix, then, bad = at } = f, because = shuffle(r, [why, ...sample(r, whys.filter((x) => x !== why), 2)]);
    return { kind: 'flaw', ask: FIRST, claim: s.claim, lines: f.lines ?? [...s.lines.slice(0, at), line, ...(then ?? s.lines.slice(at + 1))], bad, because, right: because.indexOf(why), steps: [bad === at ? `Line ${at + 1} is where it fails. ${why}.` : `Line ${bad + 1} is the first that does not follow, because of the choice in line ${at + 1}. ${why}.`, fix, ...s.tip].filter(Boolean) };
  },
  next: (r, s) => {
    const plain = (s.faults ?? []).filter(Array.isArray).map(fault).filter((f) => f.bad === undefined), free = s.noOrder && !s.needs;
    // A later sound line may only be a wrong option if it really has to wait. Where nobody has said which lines wait (noOrder without needs), the wrong options are false lines only.
    const wrongAt = (at) => [...new Set([...plain.filter((f) => free || f.at === at).map((f) => f.line), ...(free ? [] : s.lines.filter((_, j) => j > at && (!s.needs || s.needs[j].some((k) => k >= at))))])].filter((x) => x !== s.lines[at]);
    // Length must not give the answer away: draw first how many wrong options shall be longer than the right one, then a place that comes nearest to it.
    // Where long ones are missing, a wrong line runs on into the line that follows it.
    const u = r(), runOn = (x, at) => { const j = s.lines.indexOf(x), i = (j < 0 ? plain.find((f) => f.line === x).at : j) + 1, more = `${x} ${s.lines[i]}`; return i > at && i < s.lines.length && size(more) > size(s.lines[at]) && size(more) <= 200 ? more : null; };
    const places = shuffle(r, [...new Set(plain.map((f) => f.at))].filter((k) => k > 0)).map((at) => { const w = shuffle(r, wrongAt(at)), k = Math.min(3, w.length), all = w.map((x) => (size(x) > size(s.lines[at]) ? x : runOn(x, at))), long = [...all.filter((x) => w.includes(x)), ...all.filter((x) => x && !w.includes(x))], short = w.filter((x) => size(x) <= size(s.lines[at])), e = k > 2 ? 0.32 : 0.44, want = u < e ? 0 : u >= 1 - e ? k : 1 + Math.floor(((u - e) / (1 - 2 * e)) * (k - 1)), t = Math.min(long.length, Math.max(k - short.length, want)); return { at, k, off: Math.abs(t - want), wrong: [...long.slice(0, t), ...short.filter((x) => !long.slice(0, t).some((y) => y.startsWith(x))).slice(0, k - t)] }; }).filter((x) => x.k > 1).sort((a, b) => a.off - b.off);
    if (!places.length) return null; const { at, wrong } = places[0], c = choices(r, s.lines[at], wrong, 2); if (!c) return null;
    const said = plain.filter((f) => (free || f.at === at) && c.options.some((x) => x.startsWith(f.line))).slice(0, 2).map((f) => `${f.why}.`);
    return { kind: 'pick', ask: `Claim: ${s.claim} Here is the start of a proof. Which line can come next, using only what stands above it?`, show: rowsOf(s.lines.slice(0, at)), ...c, steps: [`The next line is: ${s.lines[at]}`, said.length ? `On the tempting one${said.length > 1 ? 's' : ''}: ${said.join(' ')}` : 'The other lines use something that does not stand above yet.', ...s.tip] };
  },
  use: (r, s) => { if (!s.uses?.length) return null; const [what, i] = pick(r, s.uses); return { kind: 'num', ask: `Claim: ${s.claim} Which line of this proof is the first to use ${what}? Give its number.`, show: rowsOf(s.lines), answer: i + 1, steps: [`Line ${i + 1}: ${s.lines[i]}`, `Without ${/^that /.test(what) ? 'the fact ' : ''}${what}, that line has nothing to stand on.`, ...s.tip] }; },
  drop: (r, s) => { if (!s.drops?.length) return null; const [h, ex, not, why] = pick(r, s.drops), c = choices(r, ex, not); return c && { kind: 'pick', ask: h[0] === '?' ? `Claim: ${s.claim} ${h.slice(1)}` : `Claim: ${s.claim} Now drop the assumption that ${h}. Which example shows that the claim can fail?`, ...c, steps: [why, ...s.tip] }; },
};
/** Letters are renamed, so "a" and "an" in front of one have to follow. */
const article = (v) => (typeof v === 'string' ? tidy(v).replace(/\ban? \$(?=([a-zA-Z])(?![a-zA-Z]))/g, (_, x) => (/[aefhilmnorsxAEFHILMNORSX]/.test(x) ? 'an $' : 'a $')) : v);
/** A claim that would make the question longer than a screen likes stands in the table below it instead: over the lines, or alone. */
const roomy = (q, s) => { const lead = `Claim: ${s.claim} `; return q.ask.length <= 335 || !q.ask.startsWith(lead) ? q : { ...q, ask: q.ask.slice(lead.length), show: { table: q.show ? { ...q.show.table, head: ['', lead.trim()] } : { head: ['Claim'], rows: [[s.claim]] } } }; };
/** A rung that draws one of the proofs and one way of asking about it. kinds says which ways, repeated for weight. specs stay readable for the tests, which ask every question of every proof. */
export const proof = (kinds, ...specs) => Object.assign((r) => {
  const got = pick(r, specs), made = typeof got === 'function' ? got(r) : got; if (!made) return null; const raw = renamed(r, made), s = { ...raw, tip: raw.tip ? [raw.tip].flat() : [] }; let q = MODES[pick(r, kinds)](r, s); if (!q) return null; q = roomy(q, s);
  for (const k of ['ask', 'claim']) if (q[k]) q[k] = article(q[k]); for (const k of ['lines', 'steps', 'options', 'because']) if (q[k]) q[k] = q[k].map(article); if (q.show) q.show = { table: { head: q.show.table.head.map(article), rows: q.show.table.rows.map((row) => row.map(article)) } }; q.steps = q.steps.slice(0, 5); return q;
}, { specs });
export const BUILD = ['order', 'next', 'use'], BREAK = ['flaw', 'flaw', 'flaw', 'drop'];
/** The two usual rungs of a proof skill: build it, then break it. */
export const proofs = ([a, sa], [b, sb], ...specs) => [[a, sa, proof(BUILD, ...specs)], [b, sb, proof(BREAK, ...specs)]];
