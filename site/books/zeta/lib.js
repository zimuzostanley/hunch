// Shared by every chapter of the zeta book: tidy TeX, question builders and the proof engine.
import { choices, frac, gcd, int, pick, round, sample, shuffle } from '../kit.js';
export { choices, frac, gcd, int, pick, round, sample, shuffle };
export const range = (n, f = (i) => i) => Array.from({ length: Math.max(0, n) }, (_, i) => f(i)), sum = (a) => a.reduce((x, y) => x + y, 0), uniq = (a) => [...new Set(a)];
export const list = (a) => (a.length < 2 ? `${a[0] ?? ''}` : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`), sup = (x, k) => (k === 0 ? '1' : k === 1 ? `${x}` : `${x}^{${k}}`);
/** 0.50 stays 0.50: a number shown with d decimals. */
export const dec = (x, d = 2) => { const s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d); return Number(s) === 0 ? s.replace('-', '') : s; };
/** 1200000 as 1\,200\,000 inside TeX. */
export const big = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\\,');
const FIX = [[/\+ ?-(?=[\d\\a-zA-Z(])/g, '- '], [/- ?-(?=[\d\\a-zA-Z(])/g, '+ '], [/\^\{1\}(?!\d)/g, ''], [/  +/g, ' ']];
export const tidy = (s) => (typeof s === 'string' ? s.replace(/\$[^$]*\$/g, (m) => FIX.reduce((t, [a, b]) => t.replace(a, b), m)) : s);

// ---------- Questions. Every text is tidied; null means draw again.
export const num = (ask, answer, steps, more) => ({ kind: 'num', ask: tidy(ask), answer: round(answer, 9), steps: steps.map(tidy), ...more });
/** A number to be given with d decimals. Too small an answer for that is drawn again. */
export const dp = (ask, x, d, steps, more) => (Math.abs(x) < 10 ** -d * 8 ? null : { kind: 'num', ask: tidy(`${ask} Give ${d === 1 ? '1 decimal place' : `${d} decimal places`}.`), answer: round(x, d), near: 1.01 * 10 ** -d, steps: steps.map(tidy), ...more });
/** fields: [label, answer, decimals?] */
export const nums = (ask, fields, steps, more) => ({ kind: 'nums', ask: tidy(ask), fields: fields.map(([label, x, d]) => ({ label: tidy(label), answer: round(x, d ?? 9), ...(d !== undefined && { near: 1.01 * 10 ** -d }) })), steps: steps.map(tidy), ...more });
export const text = (ask, answer, hint, steps, more) => ({ kind: 'text', ask: tidy(ask), answer: `${answer}`, hint, steps: steps.map(tidy), ...more });
const size = (s) => String(s).replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}$^_\\ ]/g, '').length;
/** Drawn again now and then when the right option is the longest or the shortest, so that length tells nothing. */
const loud = (r, o, k) => { const n = o.map(size), rest = n.filter((_, i) => i !== k); return (n[k] > Math.max(...rest) && r() < 0.7) || (n[k] < Math.min(...rest) && r() < 0.4); };
export const four = (r, ask, right, wrongs, steps, more) => { const c = choices(r, tidy(right), wrongs.map(tidy)); return c && !loud(r, c.options, c.right) ? { kind: 'pick', ask: tidy(ask), ...c, steps: steps.map(tidy), ...more } : null; };
/** Options in a fixed order; right is an index. */
export const fixed = (ask, options, right, steps, more) => ({ kind: 'pick', ask: tidy(ask), options: options.map(tidy), right, steps: steps.map(tidy), ...more });
/** makers: functions of r giving [statement, true or false, why] or null. n of them are shown; the numbers of the true ones are typed. */
export const tick = (r, ask, makers, n = 4) => {
  const got = []; for (const m of shuffle(r, makers)) { if (got.length === n) break; for (let i = 0; i < 20; i++) { const s = m(r); if (s && !got.some((g) => g[0] === tidy(s[0]))) { got.push(s.map(tidy)); break; } } } if (got.length < n) return null;
  return { kind: 'text', ask: tidy(`${ask} Type the numbers of all rows that fit, in order, or the word none.`.trim()), show: { table: { head: ['', ' '], rows: got.map((s, i) => [i + 1, s[0]]) } }, answer: got.map((s, i) => (s[1] ? i + 1 : '')).filter(Boolean).join(' ') || 'none', hint: 'like 1 3, or none', steps: got.map((s, i) => `${i + 1}: ${s[1] ? 'yes' : 'no'}. ${s[2]}`) };
};
export const table = (head, rows) => ({ table: { head, rows } });

// ---------- Proofs
/**
 * A proof is a function of r that returns { id, claim, lines, needs, faults, uses, tip } or null.
 * lines  3 to 6 lines; needs[i] lists the earlier lines that line i uses (left out: each needs the one before).
 * faults [at, line, why, fix]: line replaces lines[at] and is false or does not follow. At least three different reasons. false entries are left out.
 * uses   [what, index]: the first line that needs it.
 * tip    the idea, shown after every answer.
 */
const rows = (lines) => table(['', 'Argument'], lines.map((x, i) => [i + 1, x]));
const MODES = {
  order: (r, s) => ({ kind: 'order', ask: 'Put the lines in the order that makes a proof.', claim: s.claim, lines: s.lines, ...(s.needs && { needs: s.needs }), steps: [s.tip, 'Each line may use only what stands above it.'] }),
  next: (r, s) => { const at = pick(r, uniq(s.faults.map((f) => f[0])).filter((k) => k > 0)); if (!at) return null; const bad = s.faults.filter((f) => f[0] === at), later = s.lines.filter((_, j) => j > at && (s.needs?.[j] ?? [j - 1]).some((k) => k >= at)), own = uniq([...bad.map((f) => f[1]), ...later]), rest = s.faults.filter((f) => f[0] !== at).map((f) => f[1]), c = choices(r, s.lines[at], own.length < 3 ? [...own, ...sample(r, rest, 3 - own.length)] : own, 2); if (!c || loud(r, c.options, c.right)) return null; return { kind: 'pick', ask: `Claim: ${s.claim} Here is the start of a proof. Which line can come next, using only what stands above it?`, show: rows(s.lines.slice(0, at)), ...c, item: at, steps: [`The next line is: ${s.lines[at]}`, `On the tempting ${bad.length > 1 ? 'ones' : 'one'}: ${bad.slice(0, 2).map((f) => `${f[2]}.`).join(' ')}`, s.tip] }; },
  use: (r, s) => { if (!s.uses?.length) return null; const [what, i] = pick(r, s.uses); return { kind: 'num', ask: `Claim: ${s.claim} Which line of this proof is the first that needs ${what}? Give its number.`, show: rows(s.lines), answer: i + 1, item: s.uses.findIndex((u) => u[0] === what), steps: [`Line ${i + 1}: ${s.lines[i]}`, 'No earlier line needs it.', s.tip] }; },
  flaw: (r, s) => {
    const whys = uniq(s.faults.map((f) => f[2])), f = r() < 0.12 ? null : pick(r, s.faults), ask = 'Find the first line that fails: it is false, or it does not follow from what stands above it.';
    if (!f) return { kind: 'flaw', ask, claim: s.claim, lines: s.lines, bad: -1, because: sample(r, whys, 3), right: -1, steps: [s.tip, 'Every line follows from the ones above it.'] };
    const [at, line, why, fix] = f, because = shuffle(r, [why, ...sample(r, whys.filter((x) => x !== why), 2)]), right = because.indexOf(why); if (loud(r, because, right)) return null;
    return { kind: 'flaw', ask, claim: s.claim, lines: s.lines.map((x, i) => (i === at ? line : x)), bad: at, because, right, item: s.faults.indexOf(f), steps: [`Line ${at + 1} is where it fails. ${why}.`, fix, s.tip] };
  },
};
export const proof = (kinds, ...specs) => Object.assign((r) => {
  const raw = pick(r, specs)(r); if (!raw) return null; const s = { ...raw, faults: raw.faults.filter(Boolean) }, mode = pick(r, kinds), made = MODES[mode](r, s); if (!made) return null; const { item = 0, ...q } = made;
  for (const k of ['ask', 'claim']) if (q[k]) q[k] = tidy(q[k]); for (const k of ['lines', 'steps', 'options', 'because']) if (q[k]) q[k] = q[k].map(tidy); if (q.show) q.show.table.rows = q.show.table.rows.map(([i, x]) => [i, tidy(x)]);
  q.data = { proof: s.id, mode, item, sound: s.lines.map(tidy), claim: tidy(s.claim) }; return q;
}, { kinds, specs });
/** The two usual levels of a proof skill: build it, then break it. */
export const build = (rating, ...specs) => [rating, 90, proof(['order', 'order', 'next', 'next', 'use'], ...specs)], smash = (rating, ...specs) => [rating, 110, proof(['flaw'], ...specs)];
/** A level that draws from several question makers. */
export const mixed = (...makers) => (r) => pick(r, makers)(r);
