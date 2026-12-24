// Shared by the second-pass checks. Nothing here comes from the book's own code.
import assert from 'node:assert/strict';
export { assert };
export const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
export const add = (xs) => xs.reduce((a, b) => a + b, 0);
export const C = (n, k) => { if (k < 0 || k > n) return 0; let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; };
export const hcf = (a, b) => (b ? hcf(b, a % b) : Math.abs(a));
export const close = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * (1 + Math.abs(b));
/** Simpson's rule. */
export const area = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = 0; for (let i = 0; i <= n; i++) s += f(a + i * h) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); return (s * h) / 3; };
export const bell = (x, m = 0, v = 1) => Math.exp(-((x - m) ** 2) / (2 * v)) / Math.sqrt(2 * Math.PI * v);
export const Phi = (z) => 0.5 + area(bell, 0, z, 400);
/** Every list of k items from xs, with repeats, in order. */
export const tuples = (xs, k) => (k === 0 ? [[]] : tuples(xs, k - 1).flatMap((t) => xs.map((x) => [...t, x])));
export const perms = (xs) => (xs.length < 2 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p])));
export const subsets = (xs, k) => (k === 0 ? [[]] : xs.length < k ? [] : [...subsets(xs.slice(1), k - 1).map((s) => [xs[0], ...s]), ...subsets(xs.slice(1), k)]);
/** Numbers read from a string, with TeX fractions turned into decimals. */
export const plain = (s) => s.replace(/\\[dt]?frac\{(-?\d+)\}\{(\d+)\}/g, (_, a, b) => `${a / b}`);
export const numsIn = (s) => (plain(s).match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
/** The value of a TeX expression made of numbers, fractions, binomials, powers, products, \div, e, sums and differences. */
export const texValue = (tex) => {
  const s = tex.replace(/\$|\\left|\\right|\\,/g, '').replace(/\\[dt]?frac\{(-?[\d.]+)\}\{([\d.]+)\}/g, '($1/$2)').replace(/\\binom\{(\d+)\}\{(\d+)\}/g, (_, a, b) => `(${C(+a, +b)})`).replace(/\\cdot|\\times/g, ' ').replace(/\\div/g, '/').replace(/[{]/g, '(').replace(/[}]/g, ')');
  let i = 0; const skip = () => { while (s[i] === ' ') i++; };
  const atom = () => { skip(); if (s[i] === '-') { i++; return -power(); } if (s[i] === '(') { i++; const v = sum(); skip(); assert.equal(s[i], ')', tex); i++; return v; } if (s[i] === 'e') { i++; return Math.E; } const m = s.slice(i).match(/^\d+(\.\d+)?/); assert.ok(m, `cannot read ${tex} at ${s.slice(i)}`); i += m[0].length; return Number(m[0]); };
  const power = () => { const b = atom(); skip(); if (s[i] === '^') { i++; return b ** atom(); } if (s[i] === '!') { i++; return range(1, b).reduce((x, y) => x * y, 1); } return b; };
  const product = () => { let v = power(); for (;;) { skip(); if (i >= s.length || ')+-'.includes(s[i])) return v; if (s[i] === '/') { i++; v /= power(); } else v *= power(); } };
  const sum = () => { let v = product(); for (;;) { skip(); if (s[i] === '-') { i++; v -= product(); } else if (s[i] === '+') { i++; v += product(); } else return v; } };
  const v = sum(); skip(); assert.equal(i, s.length, `left over in ${tex}: ${s.slice(i)}`); return v;
};
/** A choice of formulas: the marked one has the true value and no other does. */
/** The calculations written in a line, as [left side, right side], where both sides are made of numbers only. */
const flat = (s) => { for (let t; t !== s; ) { t = s; s = s.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))'); } return s; };
const stated = (line) => flat(line).split('$').filter((_, i) => i % 2).flatMap((m) => { const b = m.split(' = '); return b.slice(1).map((x, i) => [b[i], x]); }).flatMap(([a, b]) => { try { return [[texValue(a), texValue(b)]]; } catch { return []; } });
/** An argument that goes wrong in a number: every calculation before the marked line is right, one in it is wrong, and the reason names that line. */
export const slipped = (q) => { const holds = (l) => stated(l).every(([a, b]) => close(a, b, 1e-8)), at = q.data.slip; assert.equal(q.bad, at); assert.ok(q.lines.slice(0, at).every(holds), q.lines.join(' | ')); assert.ok(!holds(q.lines[at]), q.lines.join(' | ')); assert.ok(q.because[q.right].includes(`line ${at + 1} `)); return lentTruly(q); };
/** A reason that says a line has a wrong result is only right where it is marked. */
export const lentTruly = (q) => { q.because.forEach((w, i) => { const m = w.match(/^The calculation in line (\d) (?:has the wrong result|is wrong, because \$(.*)\$ is not equal to \$(.*)\$)\.$/); if (m?.[2]) { assert.equal(close(texValue(flat(m[2])), texValue(flat(m[3])), 1e-8), i !== q.right, w); assert.ok(q.lines[m[1] - 1].includes(m[3]), w); } if (m && i !== q.right) assert.ok(stated(q.lines[m[1] - 1]).length && stated(q.lines[m[1] - 1]).every(([a, b]) => close(a, b, 1e-8)), `${w} ${q.lines}`); }); return true; };
export const onlyRight = (q, truth, tol = 1e-9) => { q.options.forEach((o, i) => assert.equal(close(texValue(o), truth, tol), i === q.right, `${q.ask} option ${o} is ${texValue(o)}, truth ${truth}`)); return true; };
/** The letters a statements problem expects, from truths worked out here. */
export const lettersOf = (truth) => truth.map((t, i) => (t ? 'ABCDEF'[i] : '')).join('');
/** A statements problem is right when the test's own truths spell the book's answer. */
export const sameLetters = (q, truth) => { assert.equal(lettersOf(truth), q.answer, `${q.ask} ${JSON.stringify(q.show)}`); return true; };
/** A flawed argument: `truth(name)` gives the real value of each named quantity; the first line that states a wrong value must be the one marked. */
export const firstWrong = (q, truth, tol = 1e-9) => { const says = q.data.says, at = says.findIndex((s) => s && !close(s[1], truth(s[0]), tol)); assert.equal(q.bad, at, `${q.claim} ${JSON.stringify(q.lines)}`); assert.equal(q.right >= 0, at >= 0); assert.equal(q.lines.length, says.length); return true; };
/** A claims problem: truth(name) gives the real value of the quantity, or true/false for a statement without one. */
export const sameClaims = (q, truth, tol = 1e-9) => sameLetters(q, q.data.claims.map(([name, v]) => { const t = truth(name); assert.ok(t !== undefined && !Number.isNaN(t), `no truth for ${name}`); return typeof t === 'boolean' ? t : close(v, t, tol); }));
/** An order problem:the lines are all different, and the claim (checked by the caller) is true. */
export const ordered = (q, claimHolds) => { assert.ok(claimHolds, q.claim); assert.equal(new Set(q.lines).size, q.lines.length); return true; };
/** A "what happens if" problem: f gives the quantity for a set of numbers, and it is worked out before and after each change. */
export const moved = (q, f, tol = 1e-9) => { const { base, up, items } = q.data, a = f(base); assert.ok(Number.isFinite(a), q.ask); return sameLetters(q, items.map((p) => { const b = f({ ...base, ...p }), d = b - a; assert.ok(Number.isFinite(b), JSON.stringify(p)); return up ? d > tol * (1 + Math.abs(a)) : d < -tol * (1 + Math.abs(a)); })); };
/** Statements coded as [name, ...numbers], or as { more: [name, ...], flip } for a comparison, where truth[name] gives the difference. */
export const said = (q, truth, tol = 1e-9) => sameLetters(q, q.data.items.map((c) => { const [name, ...xs] = c.more ?? c; assert.ok(truth[name], `no truth for ${name}`); const t = truth[name](...xs); if (c.more) { assert.ok(Number.isFinite(t), name); return c.flip ? t < -tol : t > tol; } assert.equal(typeof t, 'boolean', name); return t; }));
/** Things to put in order: f gives the size of each, all different, and the letters must run from the largest to the smallest. */
export const ranked = (q, f) => { const v = q.data.items.map((x) => f(x, q.data)), at = v.map((_, i) => i).sort((a, b) => v[b] - v[a]); assert.ok(v.every(Number.isFinite), q.ask); at.forEach((x, i) => assert.ok(!i || v[at[i - 1]] > v[x] + 1e-12, 'a tie')); assert.equal(at.map((i) => 'ABCDEF'[i]).join(''), q.answer, `${q.ask} ${JSON.stringify(q.show)} ${v}`); return true; };
/** One true statement among false ones: truth(code) for each option. */
export const oneTruth = (q, truth) => { q.options.forEach((o, i) => { const t = truth(q.data.codes[o]); assert.equal(typeof t, 'boolean', o); assert.equal(t, i === q.right, `${q.ask} | ${o}`); }); return true; };
/** An argument read line by line. checks[version] has one entry per line: a function that says whether the line is true, or 1 for a line that only sets the scene. The first false line must be the marked one. */
export const lineByLine = (q, checks) => { const row = checks[q.data.version ?? q.data.fault + 1]; assert.equal(row?.length, q.lines.length, `${q.claim} ${JSON.stringify(q.lines)}`); assert.equal(q.bad, row.findIndex((f) => typeof f === 'function' && !f(q.data)), `${q.claim} ${JSON.stringify(q.lines)}`); return true; };
/** Mean of f over n simulated draws, with a generous error bar. */
export const simulate = (r, f, n = 4000) => { let s = 0, q = 0; for (let i = 0; i < n; i++) { const x = f(r); s += x; q += x * x; } const m = s / n; return { v: m, abs: 5.5 * Math.sqrt(Math.max(0, q / n - m * m) / n) + 1e-9 }; };
/** Solves a square linear system. */
export const solve = (A, b) => { const n = b.length, M = A.map((row, i) => [...row, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let i = c; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; [M[c], M[p]] = [M[p], M[c]]; for (let i = 0; i < n; i++) if (i !== c && M[i][c]) { const f = M[i][c] / M[c][c]; for (let j = c; j <= n; j++) M[i][j] -= f * M[c][j]; } } return M.map((row, i) => row[n] / row[i]); };
