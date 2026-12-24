// Shared by every chapter of number theory: tidy TeX, question builders, and the proof engine.
import { choices, choose, fact, frac, gcd, int, lcm, mod, nonzero, pick, round, sample, shuffle } from '../kit.js';
import { NEEDS } from './needs.js';
export { choices, choose, fact, frac, gcd, int, lcm, mod, nonzero, pick, round, sample, shuffle };
export const Z = '\\mathbb Z', Q = '\\mathbb Q', R = '\\mathbb R', C = '\\mathbb C', F = (q) => `\\mathbb F_{${q}}`, iso = '\\cong', nrm = '\\trianglelefteq';
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (a) => a.reduce((x, y) => x + y, 0), prod = (a) => a.reduce((x, y) => x * y, 1), uniq = (a) => [...new Set(a)];
export const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97], isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
/** [[2, 3], [5, 1]] for 40. */
export const factor = (n) => { const out = []; for (let p = 2; p * p <= n; p++) if (n % p === 0) { let k = 0; while (n % p === 0) { n /= p; k++; } out.push([p, k]); } if (n > 1) out.push([n, 1]); return out; };
export const divisors = (n) => range(n, (i) => i + 1).filter((d) => n % d === 0), phi = (n) => factor(n).reduce((m, [p]) => (m / p) * (p - 1), n), mobius = (n) => { const f = factor(n); return f.some(([, k]) => k > 1) ? 0 : (-1) ** f.length; };
export const pw = (a, k, m) => { let x = 1 % m, b = mod(a, m); for (; k > 0; k = Math.floor(k / 2)) { if (k % 2) x = (x * b) % m; b = (b * b) % m; } return x; }, inv = (a, m) => { for (let x = 1; x < m; x++) if ((mod(a, m) * x) % m === 1) return x; return m === 1 ? 0 : null; };
export const ordMod = (a, m) => { if (gcd(a, m) > 1) return null; let k = 1, x = mod(a, m); while (x !== 1 % m) { x = (x * mod(a, m)) % m; k++; } return k; };

// ---------- TeX
const FIX = [[/\+ ?-(?=[\d\\a-zA-Z(])/g, '- '], [/- ?-(?=[\d\\a-zA-Z(])/g, '+ '], [/\^\{1\}(?!\d)/g, ''], [/  +/g, ' '], [/(^\$|(?:=|\\equiv) -? ?)(\d+) = \2\$$/, '$1$2$']];
/** "+ -3" becomes "- 3", "x^{1}" becomes "x", and a prime is not written as its own factorisation. Applied to everything between dollar signs. */
export const tidy = (s) => (typeof s === 'string' ? s.replace(/^\$(\d\d+|[2-9]) = \1\$(?=[.,])/, (_, n) => `$${n}$ is prime`).replace(/\$[^$]*\$/g, (m) => FIX.reduce((t, [a, b]) => t.replace(a, b), m)) : s);
export const co = (a) => (a === 1 ? '' : a === -1 ? '-' : `${a}`), pm = (a, x = '') => (!a ? '' : ` ${a < 0 ? '-' : '+'} ${x && Math.abs(a) === 1 ? '' : Math.abs(a)}${x}`), par = (a) => (`${a}`.startsWith('-') ? `(${a})` : `${a}`);
/** x^k, with x^0 empty and x^1 plain. */
export const up = (x, k) => (k === 0 ? '' : k === 1 ? x : `${x}^{${k}}`);
/** A polynomial from its coefficients, constant term first. */
export const pol = (c, x = 'x') => { let s = ''; for (let i = c.length - 1; i >= 0; i--) if (c[i]) s += (s ? pm(c[i], up(x, i)) : c[i] < 0 && s === '' ? `-${i && c[i] === -1 ? '' : -c[i]}${up(x, i)}` : `${i && c[i] === 1 ? '' : c[i]}${up(x, i)}`); return s || '0'; };
export const mat = (m) => `\\begin{pmatrix}${m.map((r) => r.join(' & ')).join(' \\\\ ')}\\end{pmatrix}`, list = (a) => (a.length < 2 ? `${a[0] ?? ''}` : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`), T = (s) => `$${s}$`;
export const names = (r, k = 1, from = 'abcghkpuvwxyz') => sample(r, [...from], k), groupsL = (r, k = 1) => sample(r, [...'GHKLMN'], k);
/** A table drawn in fixed-width letters: head is the corner, cols the column names, rows [name, ...cells]. */
export const grid = (corner, cols, rows, gap = 1) => { const all = [[corner, ...cols], ...rows].map((r) => r.map(String)), w = range(all[0].length, (j) => Math.max(...all.map((r) => [...r[j]].length))), line = (r) => r.map((x, j) => ' '.repeat(w[j] - [...x].length) + x).map((x, j) => (j ? ' '.repeat(gap) + x : `${x} |`)).join(''); return { code: [line(all[0]), `${'-'.repeat(w[0] + 1)}+${'-'.repeat(sum(w.slice(1)) + gap * cols.length)}`, ...all.slice(1).map(line)].join('\n') }; };

// ---------- Questions
export const num = (ask, answer, steps, more) => ({ kind: 'num', ask: tidy(ask), answer: round(answer, 9), steps: steps.map(tidy), ...more });
/** fields: [label, answer, near?] */
export const nums = (ask, fields, steps, more) => ({ kind: 'nums', ask: tidy(ask), fields: fields.map(([label, x, near]) => ({ label: tidy(label), answer: round(x, 9), ...(near && { near }) })), steps: steps.map(tidy), ...more });
export const text = (ask, answer, hint, steps, more) => ({ kind: 'text', ask: tidy(ask), answer: `${answer}`, hint, steps: steps.map(tidy), ...more });
/** Now and then a question is drawn again because its right option is the longest, so that length gives nothing away. */
const size = (s) => String(s).replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}$^_\\ ]/g, '').length, tooLong = (r, options, right) => options.every((o, i) => i === right || size(o) < size(options[right])) && r() < 0.75;
export const choose4 = (r, ask, right, wrongs, steps, more) => { const c = choices(r, tidy(right), wrongs.map(tidy)); return c && !tooLong(r, c.options, c.right) && { kind: 'pick', ask: tidy(ask), ...c, steps: steps.map(tidy), ...more }; };
/** Options kept in a fixed order, for answers such as Yes and No with reasons, or a list of names. right is an index. */
export const fixed = (ask, options, right, steps, more) => ({ kind: 'pick', ask: tidy(ask), options: options.map(tidy), right, steps: steps.map(tidy), ...more });
/** makers: functions of r giving [statement, true or false, why] or null. Draws n of them; the reader types the numbers of the true ones. */
export const tick = (r, ask, makers, { n = 4, tip } = {}) => {
  const got = []; for (const m of shuffle(r, makers)) { if (got.length === n) break; let s = null; for (let i = 0; i < 20 && !s; i++) { s = m(r); if (s && got.some((g) => g[0] === tidy(s[0]))) s = null; } if (s) got.push(s.map(tidy)); } if (got.length < n) return null;
  return { kind: 'text', ask: tidy(`${ask} Type the numbers of all rows that fit, in order, or the word none.`.trim()), show: { table: { head: ['', ' '], rows: got.map((s, i) => [i + 1, s[0]]) } }, answer: got.map((s, i) => (s[1] ? i + 1 : '')).filter(Boolean).join(' ') || 'none', hint: 'like 1 3, or none', steps: [...got.map((s, i) => `${i + 1}: ${s[1] ? 'yes' : 'no'}. ${s[2]}`), ...(tip ? [tidy(tip)] : [])] };
};
/** Two short questions of one family asked together, so that the first can be compared with the second. */
export const both = (f, lead = '') => (r) => { const a = f(r), b = f(r); if (!a || !b || a.kind !== 'num' || b.kind !== 'num' || a.ask === b.ask) return null; const ask = `${lead}(1) ${a.ask} (2) ${b.ask}`; return ask.length > 330 ? null : { kind: 'nums', ask, fields: [['(1)', a], ['(2)', b]].map(([label, q]) => ({ label, answer: q.answer, ...(q.near && { near: q.near }) })), steps: [...three(a.steps).map((s, i) => (i ? s : `(1) ${s}`)), ...three(b.steps).map((s, i) => (i ? s : `(2) ${s}`))] }; };
/** Six steps are the most a solution can have, so each half gets three: steps are joined as evenly as they fit. */
const three = (s) => { s = s.filter(Boolean); while (s.length > 3) { let k = 0; for (let i = 1; i < s.length - 1; i++) if (s[i].length + s[i + 1].length < s[k].length + s[k + 1].length) k = i; s = [...s.slice(0, k), `${s[k]} ${s[k + 1]}`, ...s.slice(k + 2)]; } return s; };

// ---------- Proofs
/**
 * A proof is a function of r that returns { id, claim, lines, faults, uses, drops, needs, tip }.
 * lines  the sound argument, 3 to 6 lines, in the only order that works (or give needs).
 * faults [at, line, why, fix, then?]: line replaces lines[at], then replaces what follows it. At least three different reasons. A false entry is left out: a fault that is true for the drawn numbers.
 * uses   [what, index]: "which line first uses this?"
 * drops  [hypothesis, example, [three examples that don't defeat it], why]. A hypothesis starting with "?" is a whole question.
 * tip    the idea, shown after every answer.
 */
const rowsOf = (lines) => ({ table: { head: ['', 'Argument'], rows: lines.map((x, i) => [i + 1, x]) } });
const MODES = {
  order: (r, s) => ({ kind: 'order', ask: 'Put the lines in the order that makes a proof.', claim: s.claim, lines: s.lines, ...(s.needs && { needs: s.needs }), steps: [...s.tip, 'Each line may use only what stands above it.'] }),
  /** One line is taken out; its place must be forced by what it needs and by what needs it. */
  place: (r, s) => {
    const n = s.lines.length, need = s.needs ?? range(n, (i) => (i ? [i - 1] : [])), k = pick(r, range(n).filter((i) => (i === 0 || need[i].includes(i - 1)) && (i === n - 1 || need[i + 1].includes(i)))); if (k === undefined) return null;
    const rows = rowsOf(s.lines.filter((_, i) => i !== k)); rows.table.rows.push(['?', s.lines[k]]);
    return { kind: 'num', ask: `Claim: ${s.claim} The line marked ? was taken out of this proof. How many of the numbered lines come before it?`, show: rows, answer: k, item: k, steps: [k ? `It uses line ${k}: ${s.lines[k - 1]}` : 'It uses nothing but the assumptions.', k < n - 1 ? `And the line after it needs it: ${s.lines[k + 1]}` : 'It ends the proof.', ...s.tip] };
  },
  flaw: (r, s) => {
    const all = (s.faults ?? []).filter(Boolean), whys = uniq(all.map((f) => f[2])), f = r() < 0.12 ? null : pick(r, all), ask = 'Find the first line that fails: it is false, or its reason does not support it.'; if (whys.length < 3) return null;
    if (!f) return { kind: 'flaw', ask, claim: s.claim, lines: s.lines, bad: -1, because: sample(r, whys, 3), right: -1, steps: [...s.tip, 'Every line follows from the ones above it.'] };
    const [at, line, why, fix, then] = f, because = shuffle(r, [why, ...sample(r, whys.filter((x) => x !== why), 2)]), lines = [...s.lines.slice(0, at), line, ...(then ?? s.lines.slice(at + 1))]; if (tooLong(r, because, because.indexOf(why))) return null;
    const second = !then && r() < 0.3 ? pick(r, all.filter((g) => g[0] > at && !g[4])) : null; if (second) lines[second[0]] = second[1];
    return { kind: 'flaw', ask, claim: s.claim, lines, bad: at, because, right: because.indexOf(why), item: s.faults.indexOf(f), second: second ? s.faults.indexOf(second) : -1, steps: [`Line ${at + 1} is where it fails. ${why}.`, fix, ...(second ? [`Line ${second[0] + 1} is wrong too, but it comes later.`] : []), ...s.tip].filter(Boolean) };
  },
  next: (r, s) => {
    const all = (s.faults ?? []).filter(Boolean), at = pick(r, uniq(all.map((f) => f[0])).filter((k) => k > 0)); if (!at) return null;
    const bad = all.filter((f) => f[0] === at), wrong = uniq([...bad.map((f) => f[1]), ...s.lines.filter((_, j) => j > at && (!s.needs || s.needs[j].some((k) => k >= at)))]), c = choices(r, s.lines[at], wrong, 2); if (!c || tooLong(r, c.options, c.right)) return null;
    return { kind: 'pick', ask: `Claim: ${s.claim} Here is the start of a proof. Which line can come next, using only what stands above it?`, show: rowsOf(s.lines.slice(0, at)), ...c, item: at, steps: [`The next line is: ${s.lines[at]}`, `On the tempting one${bad.length > 1 ? 's' : ''}: ${bad.slice(0, 2).map((f) => `${f[2]}.`).join(' ')}`, ...s.tip] };
  },
  use: (r, s) => { if (!s.uses?.length) return null; const [what, i] = pick(r, s.uses); return { kind: 'num', ask: `Claim: ${s.claim} Which line of this proof is the first to use ${what}? Give its number.`, show: rowsOf(s.lines), answer: i + 1, item: s.uses.findIndex((u) => u[0] === what), steps: [`Line ${i + 1}: ${s.lines[i]}`, 'No earlier line needs it.', ...s.tip] }; },
  drop: (r, s) => { if (!s.drops?.length) return null; const [h, ex, not, why] = pick(r, s.drops), c = choices(r, ex, not); return c && { kind: 'pick', ask: h[0] === '?' ? `Claim: ${s.claim} ${h.slice(1)}` : `Claim: ${s.claim} Now drop the assumption that ${h.replace(/^that /, '')}. Which example shows that the claim can fail?`, ...c, item: s.drops.findIndex((d) => d[0] === h), steps: [why, ...s.tip] }; },
};
/** as: [[from, to], ...] renames letters in every text of a proof, all at once. */
const renamed = ({ as, id, ...s }) => { const say = (t) => { let o = ''; for (let i = 0; i < t.length;) { const m = as.find(([a]) => t.startsWith(a, i)); if (m) { o += m[1]; i += m[0].length; } else o += t[i++]; } return o; }, go = (x) => (typeof x === 'string' ? say(x) : Array.isArray(x) ? x.map(go) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, go(v)])) : x); return { id, ...go(s) }; };
export const proof = (kinds, ...specs) => Object.assign((r) => {
  let raw = pick(r, specs)(r); if (!raw) return null; if (raw.as) raw = renamed(raw); const needs = NEEDS[raw.id] ?? raw.needs, s = { ...raw, ...(needs && { needs }), tip: raw.tip ? [raw.tip].flat() : [] }, mode = pick(r, kinds), made = MODES[mode](r, s); if (!made || made.ask.length > 335) return null; const { item = 0, second = -1, ...q } = made;
  for (const k of ['ask', 'claim']) if (q[k]) q[k] = tidy(q[k]); for (const k of ['lines', 'steps', 'options', 'because']) if (q[k]) q[k] = q[k].map(tidy); if (q.show) q.show.table.rows = q.show.table.rows.map(([i, x]) => [i, tidy(x)]); q.steps = q.steps.slice(0, 5); q.data = { proof: s.id, mode, item, second, sound: s.lines.map(tidy), claim: tidy(s.claim) }; return q;
}, { kinds, specs });
export const BUILD = ['order', 'order', 'next', 'next', 'use', 'place'], BREAK = ['flaw', 'flaw', 'flaw', 'drop'];
/** The two usual rungs of a proof skill: build it, then break it. */
export const twoRungs = (lo, hi, ...specs) => [[lo, 90, proof(BUILD, ...specs)], [hi, 110, proof(BREAK, ...specs)]];
/** The same with proofs of neighbouring skills mixed in, the skill's own ones twice as often: the learner first has to see which idea is used. */
export const mixedRungs = (lo, hi, own, near) => twoRungs(lo, hi, ...own, ...own, ...near);
