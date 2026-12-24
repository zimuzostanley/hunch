// Shared by every chapter of abstract algebra: tidy TeX, question builders, and the proof engine.
import { choices, choose, fact, frac, gcd, int, lcm, mod, nonzero, pick, round, sample, shuffle } from '../kit.js';
export { choices, choose, fact, frac, gcd, int, lcm, mod, nonzero, pick, round, sample, shuffle };
export const Z = '\\mathbb Z', Q = '\\mathbb Q', R = '\\mathbb R', C = '\\mathbb C', F = (q) => `\\mathbb F_{${q}}`, iso = '\\cong', nrm = '\\trianglelefteq';
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (a) => a.reduce((x, y) => x + y, 0), prod = (a) => a.reduce((x, y) => x * y, 1), uniq = (a) => [...new Set(a)];
export const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97], isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
/** [[2, 3], [5, 1]] for 40. */
export const factor = (n) => { const out = []; for (let p = 2; p * p <= n; p++) if (n % p === 0) { let k = 0; while (n % p === 0) { n /= p; k++; } out.push([p, k]); } if (n > 1) out.push([n, 1]); return out; };
export const divisors = (n) => range(n, (i) => i + 1).filter((d) => n % d === 0), phi = (n) => factor(n).reduce((m, [p]) => (m / p) * (p - 1), n), mobius = (n) => { const f = factor(n); return f.some(([, k]) => k > 1) ? 0 : (-1) ** f.length; };
export const pw = (a, k, m) => { let x = 1 % m, b = mod(a, m); for (; k > 0; k = Math.floor(k / 2)) { if (k % 2) x = (x * b) % m; b = (b * b) % m; } return x; }, inv = (a, m) => { for (let x = 1; x < m; x++) if ((mod(a, m) * x) % m === 1) return x; return m === 1 ? 0 : null; };
export const ordMod = (a, m) => { if (gcd(a, m) > 1) return null; let k = 1, x = mod(a, m); while (x !== 1 % m) { x = (x * mod(a, m)) % m; k++; } return k; };

/** Numbers n for which some group has exactly n Sylow p-subgroups, each of order p: D_n for p = 2, a prime q = 1 mod p, and p + 1 in PSL_2(p). */
export const sylCounts = (p, top = 200) => (p === 2 ? range(25, (i) => 2 * i + 3) : [...(p > 3 ? [p + 1] : [4]), ...range(top, (i) => i + 3).filter((q) => q % p === 1 && isPrime(q))]);

// ---------- TeX
const FIX = [[/\+ ?-(?=[\d\\a-zA-Z(])/g, '- '], [/- ?-(?=[\d\\a-zA-Z(])/g, '+ '], [/\^\{1\}(?!\d)/g, ''], [/  +/g, ' '], [/\\(alpha|beta|gamma|delta|theta|lambda|sigma|tau|rho|varphi|phi|psi|chi|zeta|omega|pi|mu|nu|eta|xi|kappa|ell)(?=[a-zA-Z])/g, '\\$1 ']];
/** "+ -3" becomes "- 3", "x^{1}" becomes "x". Applied to everything between dollar signs. */
export const tidy = (s) => (typeof s === 'string' ? s.replace(/\b([Aa])n? (\$(\d+))(?=[-$ ^\\])/g, (_, a, n, d) => `${a}${/^8|^1[18]$|^1[18]\d{3}$/.test(d) ? 'n' : ''} ${n}`).replace(/\$[^$]*\$/g, (m) => FIX.reduce((t, [a, b]) => t.replace(a, b), m)) : s);
export const co = (a) => (a === 1 ? '' : a === -1 ? '-' : `${a}`), pm = (a, x = '') => (!a ? '' : ` ${a < 0 ? '-' : '+'} ${x && Math.abs(a) === 1 ? '' : Math.abs(a)}${x}`), par = (a) => (`${a}`.startsWith('-') ? `(${a})` : `${a}`);
/** x^k, with x^0 empty and x^1 plain. */
export const up = (x, k) => (k === 0 ? '' : k === 1 ? x : `${x}^{${k}}`);
/** A polynomial from its coefficients, constant term first. */
export const pol = (c, x = 'x') => { let s = ''; for (let i = c.length - 1; i >= 0; i--) if (c[i]) s += (s ? pm(c[i], up(x, i)) : c[i] < 0 && s === '' ? `-${i && c[i] === -1 ? '' : -c[i]}${up(x, i)}` : `${i && c[i] === 1 ? '' : c[i]}${up(x, i)}`); return s || '0'; };
export const mat = (m) => `\\begin{pmatrix}${m.map((r) => r.join(' & ')).join(' \\\\ ')}\\end{pmatrix}`, list = (a) => (a.length < 2 ? `${a[0] ?? ''}` : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`), T = (s) => `$${s}$`;
/** Letters for elements and for groups. The defaults leave out x and k, which statements use for "any element" and exponents; not: letters the statement uses itself. */
export const names = (r, k = 1, from = 'abcghpuvwyz') => sample(r, [...from], k), groupsL = (r, k = 1, not = '') => sample(r, [...'GHKLMN'].filter((x) => !not.includes(x)), k);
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
  return { kind: 'text', ask: tidy(`${ask} Type the numbers of the true ones in order, or the word none.`.trim()), show: { table: { head: ['', 'Statement'], rows: got.map((s, i) => [i + 1, s[0]]) } }, answer: got.map((s, i) => (s[1] ? i + 1 : '')).filter(Boolean).join(' ') || 'none', hint: 'like 1 3, or none', steps: [...got.map((s, i) => `${i + 1} is ${s[1] ? 'true' : 'false'}. ${s[2]}`), ...(tip ? [tidy(tip)] : [])] };
};
/** Two short questions of one family asked together, so that the first can be compared with the second. */
export const both = (f, lead = '') => (r) => { const a = f(r), b = f(r); if (!a || !b || a.kind !== 'num' || b.kind !== 'num' || a.ask === b.ask) return null; const ask = `${lead}(1) ${a.ask} (2) ${b.ask}`; return ask.length > 330 ? null : { kind: 'nums', ask, fields: [['(1)', a], ['(2)', b]].map(([label, q]) => ({ label, answer: q.answer, ...(q.near && { near: q.near }) })), steps: [...a.steps.slice(-3).map((s, i) => (i ? s : `(1) ${s}`)), ...b.steps.slice(-3).map((s, i) => (i ? s : `(2) ${s}`))] }; };

/** Draws again, most of the time, when the answer is one of the few that would otherwise come up in half of all questions. */
export const rare = (f, common, p = 0.8) => (r) => { const q = f(r); return q && common.includes(q.kind === 'nums' ? q.fields.map((x) => x.answer).join() : `${q.answer}`) && r() < p ? null : q; };

// ---------- Proofs
/**
 * A proof is a function of r that returns { id, claim, lines, faults, uses, drops, needs, tip }.
 * lines  the sound argument, 3 to 6 lines, in the only order that works (or give needs).
 * faults [at, line, why, fix, then?]: line replaces lines[at], then replaces what follows it. At least three different reasons.
 * uses   [what, index]: "which line first uses this?"
 * drops  [hypothesis, example, [three examples that don't defeat it], why]. A hypothesis starting with "?" is a whole question.
 * tip    the idea, shown after every answer.
 */
const rowsOf = (lines) => ({ table: { head: ['', 'Argument'], rows: lines.map((x, i) => [i + 1, x]) } });
const MODES = {
  order: (r, s) => ({ kind: 'order', ask: 'Put the lines in the order that makes a proof.', claim: s.claim, lines: s.lines, ...(s.needs && { needs: s.needs }), steps: [...s.tip, 'Each line may use only what stands above it.'] }),
  flaw: (r, s) => {
    const all = s.faults ?? [], whys = uniq(all.map((f) => f[2])), f = r() < 0.12 ? null : pick(r, all); if (whys.length < 3) return null;
    if (!f) return { kind: 'flaw', ask: 'Find the first line that does not follow.', claim: s.claim, lines: s.lines, bad: -1, because: sample(r, whys, 3), right: -1, steps: [...s.tip, 'Every line follows from the ones above it.'] };
    const [at, line, why, fix, then] = f, because = shuffle(r, [why, ...sample(r, whys.filter((x) => x !== why), 2)]); if (tooLong(r, because, because.indexOf(why))) return null;
    return { kind: 'flaw', ask: 'Find the first line that does not follow.', claim: s.claim, lines: [...s.lines.slice(0, at), line, ...(then ?? s.lines.slice(at + 1))], bad: at, because, right: because.indexOf(why), steps: [`Line ${at + 1} is where it fails. ${why}.`, fix, ...s.tip].filter(Boolean) };
  },
  next: (r, s) => {
    // Any line but the first can be asked for. Wrong options: a damaged version of it, lines that come too early, damaged versions of later lines. The last line is left out when there are others, as it could never be right.
    const all = s.faults ?? [], n = s.lines.length, at = int(r, 1, n - 1), bad = all.filter((f) => f[0] === at), late = s.lines.filter((_, j) => j > at && j < n - 1 && (!s.needs || s.needs[j].some((k) => k >= at)));
    let wrong = uniq([...late, ...all.filter((f) => f[0] > at).map((f) => f[1])]); if (bad.length + wrong.length < 3 && at < n - 1 && (!s.needs || s.needs[n - 1].some((k) => k >= at))) wrong.push(s.lines[n - 1]);
    const own = bad.length ? [pick(r, bad)] : [], must = own.map((f) => f[1]); let c = null; for (let i = 0; i < 6 && !c; i++) { c = choices(r, s.lines[at], [...must, ...sample(r, wrong, Math.min(wrong.length, 3 - must.length))], 2); if (c && i < 5 && tooLong(() => 0, c.options, c.right)) c = null; } if (!c || (tooLong(() => 0, c.options, c.right) && r() < 0.93)) return null;
    return { kind: 'pick', ask: `Claim: ${s.claim} Here is the start of a proof. Which line can come next, using only what stands above it?`, show: rowsOf(s.lines.slice(0, at)), ...c, steps: [`The next line is: ${s.lines[at]}`, own.length ? `On the tempting one: ${own[0][2]}. ${own[0][3]}` : 'The other lines are wrong, or they need something that has not been shown yet.', ...s.tip] };
  },
  use: (r, s) => { if (!s.uses?.length) return null; const [what, i] = pick(r, s.uses); return { kind: 'num', ask: `Claim: ${s.claim} Which line of this proof is the first to use ${what}? Give its number.`, show: rowsOf(s.lines), answer: i + 1, steps: [`Line ${i + 1}: ${s.lines[i]}`, `Without ${what}, that line has nothing to stand on.`, ...s.tip] }; },
  drop: (r, s) => { if (!s.drops?.length) return null; const [h, ex, not, why] = pick(r, s.drops), c = choices(r, ex, not); return c && !tooLong(r, c.options, c.right) && { kind: 'pick', ask: h[0] === '?' ? `Claim: ${s.claim} ${h.slice(1)}` : `Claim: ${s.claim} Now drop the assumption that ${h.replace(/^that /, '')}. Which example shows that the claim can fail?`, ...c, steps: [why, ...s.tip] }; },
};
/** Written questions that could not be shown because they are too long. The test wants this empty. */
export const lost = new Set();
export const proof = (kinds, ...specs) => (r) => {
  const raw = pick(r, specs)(r); if (!raw) return null; const s = { ...raw, tip: raw.tip ? [raw.tip].flat() : [] }, mode = pick(r, kinds), q = MODES[mode](r, s); if (!q) return null;
  // A long claim goes into the first row of the table instead of the question.
  if (q.ask.length > 335) { q.ask = q.ask.replace(`Claim: ${s.claim} `, ''); q.show = { table: { head: ['', q.show ? 'Argument' : 'Claim'], rows: [[q.show ? 'Claim' : '', s.claim], ...(q.show?.table.rows ?? [])] } }; if (q.ask.length > 335) { lost.add(`${s.id} ${mode}`); return null; } }
  for (const k of ['ask', 'claim']) if (q[k]) q[k] = tidy(q[k]); for (const k of ['lines', 'steps', 'options', 'because']) if (q[k]) q[k] = q[k].map(tidy); if (q.show) q.show.table.rows = q.show.table.rows.map(([i, x]) => [i, tidy(x)]); q.steps = q.steps.slice(0, 5); q.data = { proof: s.id, mode, sound: s.lines.map(tidy), claim: tidy(s.claim) }; return q;
};
export const BUILD = ['order', 'order', 'next', 'use'], BREAK = ['flaw', 'flaw', 'flaw', 'drop'];
/** The two usual rungs of a proof skill: build it, then break it. A hard second rung mixes both, so that the tenth question is still a new one. Proofs in a list belong to neighbouring skills and come only in the second rung. */
export const HARD = ['flaw', 'flaw', 'flaw', 'flaw', 'drop', 'next', 'next', 'use'];
export const twoRungs = (lo, hi, ...specs) => [[lo, 90, proof(BUILD, ...(specs.filter((s) => !Array.isArray(s)).length < 3 ? specs.flatMap((s) => (Array.isArray(s) ? s : [s, s])) : specs.filter((s) => !Array.isArray(s))))], [hi, 110, proof(hi >= 1900 ? HARD : BREAK, ...specs.flatMap((s) => (Array.isArray(s) ? s : [s, s])))]];
