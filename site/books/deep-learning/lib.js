// Shared by every chapter of deep learning: tidy TeX, question builders, small matrix work, and the proof questions.
import { choices, choose, frac, gcd, int, nonzero, pick, round, sample, shuffle } from '../kit.js';
export { choices, choose, frac, gcd, int, nonzero, pick, round, sample, shuffle };
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (a) => a.reduce((x, y) => x + y, 0), prod = (a) => a.reduce((x, y) => x * y, 1), uniq = (a) => [...new Set(a)], mean = (a) => sum(a) / a.length;
export const oneOf = (...fs) => (r) => pick(r, fs)(r);

// ---------- Numbers as words
/** 1234567 is 1,234,567; long decimals are cut to a few places. */
export const T = (n, d = 6) => { const [a, b] = String(Math.abs(round(n, d))).split('.'); return `${n < 0 && round(n, d) !== 0 ? '-' : ''}${a.replace(/\B(?=(\d{3})+$)/g, ',')}${b ? `.${b}` : ''}`; };
/** The same inside TeX, where a comma would add a space. */
export const TT = (n, d = 6) => T(n, d).replace(/,/g, '{,}');
export const plural = (n, s, p = `${s}s`) => `${T(n)} ${n === 1 ? s : p}`, list = (a) => (a.length < 2 ? `${a[0] ?? ''}` : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);

// ---------- TeX
const FIX = [[/\+ ?-(?=[\d\\a-zA-Z(])/g, '- '], [/- ?-(?=[\d\\a-zA-Z(])/g, '+ '], [/\^\{1\}(?!\d)/g, ''], [/  +/g, ' ']];
/** "+ -3" becomes "- 3" between dollar signs; outside them a minus in front of a number becomes a true one. */
export const tidy = (s) => (typeof s === 'string' ? s.replace(/`[^`]*`|\$[^$]*\$|(?<![\w)\]])-(?=\d)/g, (m) => (m === '-' ? '−' : m[0] === '`' ? m : FIX.reduce((t, [a, b]) => t.replace(a, b), m))) : s);
export const par = (a) => (`${a}`.startsWith('-') ? `(${a})` : `${a}`), mat = (m) => `\\begin{pmatrix}${m.map((r) => r.join(' & ')).join(' \\\\ ')}\\end{pmatrix}`, col = (v) => mat(v.map((x) => [x])), tup = (v) => `(${v.join(', ')})`;
export const R = (x, d = 3) => round(x, d);

// ---------- Questions
const DP = ['to the nearest whole number', 'to 1 decimal place', 'to 2 decimal places', 'to 3 decimal places', 'to 4 decimal places'], says = (d) => DP[d];
/** Too small to be told from 0 at d places; without d, not a number that can be typed exactly. Either way the question is drawn again. */
const small = (x, d) => (d === undefined ? Math.abs(x * 1000 - Math.round(x * 1000)) > 1e-7 : Math.abs(x) > 1e-12 && Math.abs(x) < (d ? 5 * 10 ** -d : 0.5));
/** Says how to round every field that is not exact, unless the question says so itself. */
const ruled = (ask, fields, d) => { if (d !== undefined) return `${ask} Answer ${says(d)}.`; const ds = uniq(fields.map((f) => f[2])).filter((e) => e !== undefined && !ask.includes(says(e).replace(/^to (the )?/, ''))); return [ask, ...ds.map((e) => (fields.every((f) => f[2] === e) ? `Answer ${says(e)}.` : `Round ${list(fields.filter((f) => f[2] === e).map((f) => `"${f[0]}"`))} ${says(e)}.`))].join(' '); };
/** A typed number. d: say "to d decimal places" and allow for rounding by hand; without it the answer must be exact. */
export const num = (ask, answer, steps, { d, ...more } = {}) => { if (!Number.isFinite(answer) || small(answer, d)) return null; return { kind: 'num', ask: tidy(d === undefined ? ask : `${ask} Answer ${says(d)}.`), answer: round(answer, d ?? 9), ...(d !== undefined && { near: Number((1.1 * 10 ** -d).toFixed(d + 1)) }), steps: steps.map(tidy), ...more }; };
/** fields: [label, answer, d?] */
export const nums = (ask, fields, steps, { d, ...more } = {}) => { if (fields.some(([, x, e = d]) => !Number.isFinite(x) || small(x, e))) return null; return { kind: 'nums', ask: tidy(ruled(ask, fields, d)), fields: fields.map(([label, x, e = d]) => ({ label: tidy(label), answer: round(x, e ?? 9), ...(e !== undefined && { near: Number((1.1 * 10 ** -e).toFixed(e + 1)) }) })), steps: steps.map(tidy), ...more }; };
export const text = (ask, answer, hint, steps, more) => ({ kind: 'text', ask: tidy(ask), answer: `${answer}`, hint, steps: steps.map(tidy), ...more });
/** Length gives nothing away: a right option that sticks out as the longest is usually drawn again. */
const size = (s) => String(s).replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}$^_\\ ]/g, '').length, tooLong = (r, options, right) => options.every((o, i) => i === right || size(o) < size(options[right])) && r() < 0.7;
export const pick4 = (r, ask, right, wrongs, steps, more) => { const c = choices(r, tidy(`${right}`), wrongs.map((w) => tidy(`${w}`))); return c && !tooLong(r, c.options, c.right) ? { kind: 'pick', ask: tidy(ask), ...c, steps: steps.map(tidy), ...more } : null; };
/** One of a fixed list of names, right by its index. */
export const named = (ask, options, right, steps, more) => ({ kind: 'pick', ask: tidy(ask), options: options.map(tidy), right, steps: steps.map(tidy), ...more });
/** Statements to judge. makers: functions of r giving [statement, true or false, why]. */
export const tick = (r, ask, makers, { n = 4, tip } = {}) => {
  const got = []; for (const m of shuffle(r, makers)) { if (got.length === n) break; const s = m(r); if (s && !got.some((g) => g[0] === tidy(s[0]))) got.push(s.map(tidy)); } if (got.length < n) return null;
  const on = got.filter((s) => s[1]).length; if ((on === 0 || on === n) && r() < 0.7) return null;
  const answer = got.map((s, i) => (s[1] ? i + 1 : '')).filter(Boolean).join(' ') || 'none';
  return { kind: 'text', ask: tidy(`${ask} Type the numbers of the true ones in order, or the word none.`.trim()), show: { table: { head: ['', 'Statement'], rows: got.map((s, i) => [i + 1, s[0]]) } }, answer, hint: answer === '1 3' ? 'like 2 4, or none' : 'like 1 3, or none', steps: [...got.map((s, i) => `${i + 1} is ${s[1] ? 'true' : 'false'}. ${s[2]}`), ...(tip ? [tidy(tip)] : [])], data: { says: got.map((s) => [s[0], s[1]]) } };
};
/** Two forms of one claim, the true one and the false one. */
export const either = (yes, no, why) => (r) => (r() < 0.5 ? [yes, true, why] : [no, false, why]);
export const table = (head, rows) => ({ show: { table: { head: head.map(tidy), rows: rows.map((w) => w.map((x) => tidy(`${x}`))) } } }), code = (s) => ({ show: { code: Array.isArray(s) ? s.join('\n') : s } });

// ---------- Vectors and matrices
export const dot = (a, b) => sum(a.map((x, i) => x * b[i])), matvec = (M, v) => M.map((w) => dot(w, v)), matmul = (A, B) => A.map((w) => B[0].map((_, j) => sum(w.map((x, k) => x * B[k][j])))), transpose = (A) => A[0].map((_, j) => A.map((w) => w[j])), vec = (r, n, lo, hi) => range(n, () => int(r, lo, hi)), grid = (r, m, n, lo, hi) => range(m, () => vec(r, n, lo, hi));
export const softmax = (o) => { const m = Math.max(...o), e = o.map((x) => Math.exp(x - m)), z = sum(e); return e.map((x) => x / z); }, sigmoid = (x) => 1 / (1 + Math.exp(-x)), relu = (x) => Math.max(0, x);
export const shapeOf = (s) => `(${s.join(', ')}${s.length === 1 ? ',' : ''})`;
/** A sum written out: "2 x 3 + 4 x −1", in TeX. */
export const dotTex = (a, b) => a.map((x, i) => `${i ? '+ ' : ''}${par(x)} \\cdot ${par(b[i])}`).join(' ');
/** Output length of a window: floor((n - k + total padding) / s) + 1. */
export const conv = (n, k, p = 0, s = 1) => Math.floor((n - k + 2 * p) / s) + 1;

// ---------- Proofs
/**
 * A proof is a function of r that returns { id, claim, lines, faults, needs?, tip }.
 * faults: [at, line, why]; the line replaces lines[at]. needs: per line, the lines it must follow, when more than one order is sound.
 */
const rowsOf = (lines) => ({ table: { head: ['', 'Argument'], rows: lines.map((x, i) => [i + 1, x]) } }), tips = (s) => [s.tip].flat().filter(Boolean);
const MODES = {
  order: (r, s) => ({ kind: 'order', ask: 'Put the lines in the order that makes a proof.', claim: s.claim, lines: s.lines, ...(s.needs && { needs: s.needs }), steps: [...tips(s), 'Each line may use only what stands above it.'] }),
  flaw: (r, s) => {
    const whys = uniq(s.faults.map((f) => f[2])), f = r() < 0.12 ? null : pick(r, s.faults);
    if (!f) return { kind: 'flaw', ask: 'Find the first line that does not follow.', claim: s.claim, lines: s.lines, bad: -1, because: sample(r, whys, 3), right: -1, steps: [...tips(s), 'Every line follows from the ones above it.'] };
    const [at, line, why] = f, because = shuffle(r, [why, ...sample(r, whys.filter((x) => x !== why), 2)]); if (tooLong(r, because, because.indexOf(why))) return null;
    return { kind: 'flaw', ask: 'Find the first line that does not follow.', claim: s.claim, lines: s.lines.map((x, i) => (i === at ? line : x)), bad: at, because, right: because.indexOf(why), steps: [`Line ${at + 1} is where it fails. ${why}.`, `It should read: ${s.lines[at]}`, ...tips(s)] };
  },
  next: (r, s) => {
    const at = pick(r, uniq(s.faults.map((f) => f[0])).filter((k) => k > 0 && !(s.needs && s.needs.some((n, j) => j > k && !n.includes(k) && n.every((x) => x < k))))); if (!at) return null;
    const bad = s.faults.filter((f) => f[0] === at), c = choices(r, s.lines[at], [...bad.map((f) => f[1]), ...s.faults.filter((f) => f[0] > at).map((f) => f[1])], 2); if (!c || tooLong(r, c.options, c.right)) return null; const ask = `Claim: ${s.claim} Here is the start of a proof. Which line can come next?`; if (ask.length > 335) return null;
    return { kind: 'pick', ask, show: rowsOf(s.lines.slice(0, at)), ...c, steps: [`The next line is: ${s.lines[at]}`, `The tempting one: ${bad[0][2]}.`, ...tips(s)] };
  },
  audit: (r, s) => {
    const n = pick(r, [1, 1, 2, 2, 0]), use = []; for (const f of shuffle(r, s.faults)) if (use.length < n && !use.some((u) => u[0] === f[0])) use.push(f); use.sort((a, b) => a[0] - b[0]); const ask = `Claim: ${s.claim} Lines of a correct proof may have been spoiled. Type the numbers of the spoiled lines, or the word none.`; if (use.length < n || ask.length > 335) return null; const answer = use.map((f) => f[0] + 1).join(' ') || 'none';
    return { kind: 'text', ask, show: rowsOf(s.lines.map((x, i) => use.find((f) => f[0] === i)?.[1] ?? x)), answer, hint: answer === '1 3' ? 'like 2 4, or none' : 'like 1 3, or none', steps: [...use.map((f) => `Line ${f[0] + 1}: ${f[2]}.`), ...(use.length ? [] : ['Every line is sound.']), ...tips(s)] };
  },
};
const TOKEN = /\\(?:text|operatorname|mathrm|mathbb|mathcal)\s?(?:\{[^{}]*\}|[A-Z])|\\[a-zA-Z]+|[a-zA-Z]/g;
/** swap: 'x n i' gives those letters new names, the same all through the proof, never one that is in use. */
const POOL = { x: 'xzutvr', n: 'nNmkMK', i: 'ijkls', j: 'jklmp', k: 'kjmpq', w: 'wvuabc', X: 'XZUA', y: 'yztr', q: 'qupc', d: 'dDmp', b: 'bcam', a: 'abcu', u: 'uvsr', v: 'vuzr', t: 'tskl', s: 'stuz', f: 'fghF', g: 'ghfp', W: 'WAMB', T: 'TKSN', p: 'pqcr', Q: 'QUFG', V: 'VUJF', h: 'hrsz', o: 'ozsc', c: 'crks', H: 'HSBR', L: 'LJEF', D: 'DCSG', G: 'GFTR', B: 'BMCD', A: 'ABMW', S: 'STRP', K: 'KMGN', z: 'zwuh', m: 'mnrl', e: 'euvs', r: 'rsqt' };
const renamed = (r, s) => {
  if (!s.swap) return s; const each = (v, f) => (typeof v === 'string' ? v.replace(/\$[^$]*\$/g, f) : Array.isArray(v) ? v.map((x) => each(x, f)) : v), all = [s.claim, s.lines, s.faults, s.tip ?? []], used = new Set(); each(all, (m) => { for (const t of m.match(TOKEN) ?? []) used.add(t); return m; });
  const from = s.swap.split(' '), to = {}; for (const x of from) used.delete(x); for (const x of from) { const free = [...POOL[x]].filter((y) => !used.has(y)); to[x] = pick(r, free.length ? free : [x]); used.add(to[x]); }
  const [claim, lines, faults, tip] = all.map((v) => each(v, (m) => m.replace(TOKEN, (t) => to[t] ?? t))); return { ...s, claim, lines, faults, tip };
};
const askProof = (r, spec, mode) => { const made = spec(r); if (!made) return null; const raw = renamed(r, made), each = (v) => (typeof v === 'string' ? tidy(v) : Array.isArray(v) ? v.map(each) : v), s = { ...raw, claim: each(raw.claim), lines: each(raw.lines), faults: each(raw.faults), tip: each(raw.tip) }, q = MODES[mode](r, s); if (!q) return null; q.data = { proof: s.id, mode, sound: s.lines, faults: s.faults.map((f) => [f[0], f[1]]) }; return q; };
/** A level of proof questions. Its specs hang on it, so that the test can read every line. */
export const proof = (modes, ...specs) => Object.assign((r) => askProof(r, pick(r, specs), pick(r, modes)), { specs, modes: uniq(modes) });
/** The two usual levels of a proof skill: build it, then break it. */
export const proofs = (lo, hi, ...specs) => [[lo, 110, proof(['order', 'order', 'next'], ...specs)], [hi, 140, proof(['flaw', 'audit'], ...specs)]];
