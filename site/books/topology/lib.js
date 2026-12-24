// Shared by every chapter of topology: tidy TeX, question builders, and the proof engine.
import { choices, choose, fact, frac, gcd, int, lcm, mod, nonzero, pick, round, sample, shuffle } from '../kit.js';
export { choices, choose, fact, frac, gcd, int, lcm, mod, nonzero, pick, round, sample, shuffle };
export const Z = '\\mathbb Z', Q = '\\mathbb Q', R = '\\mathbb R', C = '\\mathbb C', RP = (n) => `\\mathbb{RP}^{${n}}`, CP = (n) => `\\mathbb{CP}^{${n}}`, pi1 = (x) => `\\pi_1(${x})`;
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (a) => a.reduce((x, y) => x + y, 0), prod = (a) => a.reduce((x, y) => x * y, 1), uniq = (a) => [...new Set(a)];
/** One of a few makers, called with r; tries again while they give nothing. */
export const oneOf = (...fs) => (r) => pick(r, fs)(r);

// ---------- TeX
const FIX = [[/\+ ?-(?=[\d\\a-zA-Z(])/g, '- '], [/- ?-(?=[\d\\a-zA-Z(])/g, '+ '], [/(?<![A-Z}])\^\{1\}(?!\d)/g, ''], [/  +/g, ' ']];
/** "+ -3" becomes "- 3", "x^{1}" becomes "x", between dollar signs; outside them a minus in front of a number becomes a true one. */
export const tidy = (s) => (typeof s === 'string' ? s.replace(/\$[^$]*\$|(?<![\w)])-(?=\d)/g, (m) => (m === '-' ? '−' : FIX.reduce((t, [a, b]) => t.replace(a, b), m))) : s);
export const co = (a) => (a === 1 ? '' : a === -1 ? '-' : `${a}`), pm = (a, x = '') => (!a ? '' : ` ${a < 0 ? '-' : '+'} ${x && Math.abs(a) === 1 ? '' : Math.abs(a)}${x}`), par = (a) => (`${a}`.startsWith('-') ? `(${a})` : `${a}`);
export const up = (x, k) => (k === 0 ? '' : k === 1 ? x : `${x}^{${k}}`), mat = (m) => `\\begin{pmatrix}${m.map((r) => r.join(' & ')).join(' \\\\ ')}\\end{pmatrix}`, list = (a) => (a.length < 2 ? `${a[0] ?? ''}` : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`), T = (s) => `$${s}$`;
export const names = (r, k = 1, from = 'abcghkpuvwxyz') => sample(r, [...from], k), plural = (n, s, p = `${s}s`) => `${n} ${n === 1 ? s : p}`;

// ---------- Questions
export const num = (ask, answer, steps, more) => ({ kind: 'num', ask: tidy(ask), answer: round(answer, 9), steps: steps.map(tidy), ...more });
/** fields: [label, answer, near?] */
export const nums = (ask, fields, steps, more) => ({ kind: 'nums', ask: tidy(ask), fields: fields.map(([label, x, near]) => ({ label: tidy(label), answer: round(x, 9), ...(near && { near }) })), steps: steps.map(tidy), ...more });
/** The example in a hint is never the answer itself. */
const OTHER = { '1 3': '2 4', 13: '23' }, hintFor = (hint, answer) => { const m = `${hint}`.match(/like (1 3|13)(?!\d)/); return m && m[1] === `${answer}` ? hint.replace(m[1], OTHER[m[1]]) : hint; };
export const text = (ask, answer, hint, steps, more) => ({ kind: 'text', ask: tidy(ask), answer: `${answer}`, hint: hintFor(hint, answer), steps: steps.map(tidy), ...more });
/** Now and then a question is drawn again because its right option is the longest, so that length gives nothing away. */
const size = (s) => String(s).replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}$^_\\ ]/g, '').length, tooLong = (r, options, right) => options.every((o, i) => i === right || size(o) < size(options[right])) && r() < 0.75;
export const choose4 = (r, ask, right, wrongs, steps, more) => { const c = choices(r, tidy(right), wrongs.map(tidy)); return c && !tooLong(r, c.options, c.right) ? { kind: 'pick', ask: tidy(ask), ...c, steps: steps.map(tidy), ...more } : null; };
/** Options kept in a fixed order, for a list of names. right is an index. */
export const fixed = (ask, options, right, steps, more) => ({ kind: 'pick', ask: tidy(ask), options: options.map(tidy), right, steps: steps.map(tidy), ...more });
/** Statements to judge. makers: functions of r giving [statement, true or false, why] or null. n of them are drawn; the reader types the numbers of the true ones. */
export const tick = (r, ask, makers, { n = 4, tip } = {}) => {
  const got = []; for (const m of shuffle(r, [...makers, ...makers])) { if (got.length === n) break; let s = null; for (let i = 0; i < 20 && !s; i++) { s = m(r); if (s && got.some((g) => g[0] === tidy(s[0]))) s = null; } if (s) got.push(s.map(tidy)); } if (got.length < n) return null;
  const on = got.filter((s) => s[1]).length; if ((on === 0 || on === n) && r() < 0.6) return null;
  return { kind: 'text', ask: tidy(`${ask} Type the numbers of the true ones in order, or the word none.`.trim()), show: { table: { head: ['', 'Statement'], rows: got.map((s, i) => [i + 1, s[0]]) } }, answer: got.map((s, i) => (s[1] ? i + 1 : '')).filter(Boolean).join(' ') || 'none', hint: got[0][1] && !got[1][1] && got[2][1] && !got[3]?.[1] ? 'like 2 4, or none' : 'like 1 3, or none', steps: [...got.map((s, i) => `${i + 1} is ${s[1] ? 'true' : 'false'}. ${s[2]}`), ...(tip ? [tidy(tip)] : [])] };
};
/** Two short questions of one family asked together, so that the first can be compared with the second. */
export const both = (f, lead = '') => (r) => { const a = f(r), b = f(r); if (!a || !b || a.kind !== 'num' || b.kind !== 'num' || a.ask === b.ask || a.show || b.show) return null; const ask = `${lead}(1) ${a.ask} (2) ${b.ask}`; return ask.length > 330 ? null : { kind: 'nums', ask, fields: [['(1)', a], ['(2)', b]].map(([label, q]) => ({ label, answer: q.answer, ...(q.near && { near: q.near }) })), steps: [...a.steps.slice(-3).map((s, i) => (i ? s : `(1) ${s}`)), ...b.steps.slice(-3).map((s, i) => (i ? s : `(2) ${s}`))] }; };
/** Gives the points a, b, c, d, e of a finite space new names, in the same order of the alphabet, so that a typed answer keeps its order. Only single letters in TeX, in the sets of a code block and in a typed answer are touched. */
export const relabel = (f) => (r) => {
  const q = f(r); if (!q) return q; const nm = sample(r, [...'abcdeghkmnpqrstuvwz'], 5).sort(), sw = (x) => nm['abcde'.indexOf(x)], tx = (s) => (typeof s === 'string' ? s.replace(/\$[^$]*\$/g, (m) => m.replace(/\\[a-zA-Z]+|(?<![a-zA-Z])[a-e](?![a-zA-Z])/g, (t) => (t[0] === '\\' ? t : sw(t)))) : s), out = { ...q };
  for (const k of ['ask', 'hint', 'claim']) if (q[k]) out[k] = tx(q[k]); for (const k of ['steps', 'options', 'lines']) if (q[k]) out[k] = q[k].map(tx); if (q.hint) out.hint = q.hint.replace(/like abd/, q.answer === 'abd' ? `like ${nm[1]}${nm[2]}` : `like ${nm[0]}${nm[1]}${nm[3]}`);
  if (q.show?.code) out.show = { code: q.show.code.replace(/\{[^}]*\}/g, (m) => m.replace(/[a-e]/g, sw)) }; if (q.show?.table) out.show = { table: { head: q.show.table.head.map(tx), rows: q.show.table.rows.map((w) => w.map(tx)) } };
  if (q.kind === 'text' && /^[a-e]+$/.test(q.answer)) out.answer = q.answer.replace(/[a-e]/g, sw); if (q.fields) out.fields = q.fields.map((x) => ({ ...x, label: tx(x.label) })); return out;
};
/** Every answer in the list comes up about as often as the others, so that no guess pays. */
export const spread = (answers, f) => (r) => { const t = `${pick(r, answers)}`; for (let i = 0; i < 120; i++) { const q = f(r); if (q && `${q.answer}` === t) return q; } return null; };
/** Lines of words no wider than a phone, for show.code. */
export const wrap = (items, gap = '  ', width = 42) => { const out = ['']; for (const x of items) { const l = out.at(-1); if (!l) out[out.length - 1] = x; else if ([...l].length + gap.length + [...x].length <= width) out[out.length - 1] = l + gap + x; else out.push(x); } return out.join('\n'); };

// ---------- Proofs
/**
 * A proof is an object, or a function of r that returns one (or null to be asked again):
 *   { id, claim, lines, needs, faults, uses, drops, tip }
 * lines  the sound argument, 3 to 6 lines, in the only order that works (or give needs: per line, the lines it must follow).
 * faults [at, line, why, fix, then?]: line replaces lines[at], then replaces what follows it. At least three different reasons, which are each other's decoys.
 * uses   [what, index]: "which line first uses this?"
 * drops  [hypothesis, example, [three examples that don't defeat it], why]: the hypothesis goes, and an example appears. One starting with "?" is a whole question.
 * tip    the idea, shown after every answer.
 * Write it with plain letters: renamed() swaps the names of points, indexes, maps, sets and spaces at random, the same way all through the proof.
 * keep: 'xK' leaves those letters alone, keep: true leaves all. swap: { P: 'PQKL' } gives a letter its own list of names, whatever kind it is.
 */
const KINDS = [[[...'xyzpqab'], [...'xyzpquvwstabc']], [[...'nmkj'], [...'nmkjl']], [[...'fgh'], [...'fgh', '\\phi', '\\psi']], [[...'UVW'], [...'UVWOGHPN']], [[...'AB'], [...'ABEFQSC']], [[...'XY'], [...'XYZMNST']]], TOKEN = /\\(?:text|operatorname|mathrm|mathbb|mathcal)\s?(?:\{[^{}]*\}|[A-Z])|\\[a-zA-Z]+|[a-zA-Z]/g;
export const renamed = (r, s) => {
  if (s.keep === true) return s; const used = new Set(), each = (v, f) => (typeof v === 'string' ? v.replace(/\$[^$]*\$/g, f) : Array.isArray(v) ? v.map((x) => each(x, f)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, ['id', 'keep', 'swap'].includes(k) ? x : each(x, f)])) : v);
  each(s, (m) => { for (const t of m.match(TOKEN) ?? []) used.add(t); return m; }); const to = {}, keep = s.keep ?? '';
  for (const [from, into] of KINDS) { const here = from.filter((x) => used.has(x) && !keep.includes(x)), taken = Object.values(to), free = shuffle(r, into.filter((x) => !taken.includes(x) && (here.includes(x) || !used.has(x)))); here.forEach((x, i) => { to[x] = free[i]; }); }
  for (const [x, pool] of Object.entries(s.swap ?? {})) { const taken = Object.entries(to).filter(([k]) => k !== x).map(([, v]) => v), free = [...pool].filter((y) => !taken.includes(y) && (y === x || !used.has(y) || y in to)); if (free.length) to[x] = sample(r, free, 1)[0]; }
  return each(s, (m) => m.replace(TOKEN, (t, i) => { const x = to[t] ?? t; return x[0] === '\\' && t[0] !== '\\' && /[a-zA-Z]/.test(m[i + 1] ?? '') ? `${x} ` : x; }));
};
const rowsOf = (lines) => ({ table: { head: ['', 'Argument'], rows: lines.map((x, i) => [i + 1, x]) } });
const MODES = {
  order: (r, s) => (s.noOrder ? null : { kind: 'order', ask: 'Put the lines in the order that makes a proof.', claim: s.claim, lines: s.lines, ...(s.needs && { needs: s.needs }), steps: [...s.tip, 'Each line may use only what stands above it.'] }),
  flaw: (r, s) => {
    const all = s.faults ?? [], whys = uniq(all.map((f) => f[2])), f = r() < 0.12 ? null : pick(r, all); if (whys.length < 3) return null;
    if (!f) return { kind: 'flaw', ask: 'Find the first line that does not follow.', claim: s.claim, lines: s.lines, bad: -1, because: sample(r, whys, 3), right: -1, steps: [...s.tip, 'Every line follows from the ones above it.'] };
    const [at, line, why, fix, then] = f, because = shuffle(r, [why, ...sample(r, whys.filter((x) => x !== why), 2)]); if (tooLong(r, because, because.indexOf(why))) return null;
    return { kind: 'flaw', ask: 'Find the first line that does not follow.', claim: s.claim, lines: [...s.lines.slice(0, at), line, ...(then ?? s.lines.slice(at + 1))], bad: at, because, right: because.indexOf(why), steps: [`Line ${at + 1} is where it fails. ${why}.`, fix, ...s.tip].filter(Boolean) };
  },
  next: (r, s) => {
    const all = s.faults ?? [], at = pick(r, uniq(all.map((f) => f[0])).filter((k) => k > 0)); if (!at) return null;
    const bad = all.filter((f) => f[0] === at), wrong = uniq([...bad.map((f) => f[1]), ...s.lines.filter((_, j) => j > at && (!s.needs || s.needs[j].some((k) => k >= at)))]); if (wrong.length < 3) wrong.push(...uniq(all.filter((f) => f[0] > at || (f[0] > 0 && f[0] !== at && all.length < 5)).map((f) => f[1])).slice(0, 2)); const c = choices(r, s.lines[at], wrong, 2); if (!c || tooLong(r, c.options, c.right)) return null;
    return { kind: 'pick', ask: `Claim: ${s.claim} Here is the start of a proof. Which line can come next, using only what stands above it?`, show: rowsOf(s.lines.slice(0, at)), ...c, steps: [`The next line is: ${s.lines[at]}`, `On the tempting one${bad.length > 1 ? 's' : ''}: ${bad.slice(0, 2).map((f) => `${f[2]}.`).join(' ')}`, ...s.tip] };
  },
  gap: (r, s) => {
    const all = s.faults ?? [], at = pick(r, range(s.lines.length)), bad = all.filter((f) => f[0] === at), wrong = uniq([...bad.map((f) => f[1]), ...all.filter((f) => f[0] !== at).map((f) => f[1])]), c = choices(r, s.lines[at], wrong, 2); if (!c || tooLong(r, c.options, c.right)) return null;
    return { kind: 'pick', ask: `Claim: ${s.claim} One line of the proof is hidden. Which one belongs there?`, show: { table: { head: ['', 'Argument'], rows: s.lines.map((x, i) => [i + 1, i === at ? '?' : x]) } }, ...c, at, steps: [`Line ${at + 1}: ${s.lines[at]}`, ...(bad.length ? [`Not: ${bad[0][1]} ${bad[0][2]}.`] : []), ...s.tip] };
  },
  audit: (r, s) => {
    const all = shuffle(r, (s.faults ?? []).filter((f) => !f[4])), n = pick(r, [1, 1, 2, 2, 3, 0]), use = []; for (const f of all) if (use.length < n && !use.some((u) => u[0] === f[0])) use.push(f); if (use.length < n) return null; use.sort((a, b) => a[0] - b[0]);
    return { kind: 'text', ask: `Claim: ${s.claim} Some lines of a correct proof may have been spoiled. Type the numbers of the spoiled lines, or the word none.`, show: rowsOf(s.lines.map((x, i) => use.find((f) => f[0] === i)?.[1] ?? x)), answer: use.map((f) => f[0] + 1).join(' ') || 'none', hint: 'like 1 3, or none', steps: [...use.map((f) => `Line ${f[0] + 1}: ${f[2]}. ${f[3]}`), ...(use.length ? [] : ['Every line is sound.']), ...s.tip] };
  },
  use: (r, s) => { if (!s.uses?.length) return null; const [what, i] = pick(r, s.uses); return { kind: 'num', ask: `Claim: ${s.claim} Which line of this proof is the first to use ${what}? Give its number.`, show: rowsOf(s.lines), answer: i + 1, steps: [`Line ${i + 1}: ${s.lines[i]}`, `Without ${/^that /.test(what) ? 'the fact ' : ''}${what}, that line has nothing to stand on.`, ...s.tip] }; },
  drop: (r, s) => { if (!s.drops?.length) return null; const [h, ex, not, why] = pick(r, s.drops), c = choices(r, ex, not); return c && !tooLong(r, c.options, c.right) ? { kind: 'pick', ask: h[0] === '?' ? `Claim: ${s.claim} ${h.slice(1)}` : `Claim: ${s.claim} Now drop the assumption that ${h.replace(/^that /, '')}. Which example shows that the claim can fail?`, ...c, steps: [why, ...s.tip] } : null; },
};
/** Letters are renamed, so "a" and "an" in front of one have to follow. */
const article = (v) => (typeof v === 'string' ? tidy(v).replace(/\ban? \$(?=([a-zA-Z])(?![a-zA-Z]))/g, (_, x) => (/[aefhilmnorsxAEFHILMNORSX]/.test(x) ? 'an $' : 'a $')) : v);
/** Proof questions thrown away because the ask was too long: the test wants this to stay empty. */
export const tooLongAsks = new Set();
/** A line that only introduces something cannot be the first one that does not follow. Such faults are refused, and the test wants this to stay empty as well. */
export const refused = new Set(), bareChoice = (s) => /^(Let|Take|Choose|Send|Put|Fix|Pick|Number|Draw|Suppose|Write|Start|Conversely,? let|Now let|Conversely,? suppose)\b/.test(s) && !/[.:] [A-Z$]/.test(s) && !/\b(is|are|has|have|lies|lie|converges|covers|cover|because|since|as|so|gives|goes|sends|contains?|exists?|comes back|must|can|only|equals?)\b/i.test(s.replace(/\$[^$]*\$/g, ''));
export const askProof = (r, got, mode) => {
  const first = typeof got === 'function' ? got(r) : got; if (!first) return null; const faults = (first.faults ?? []).filter((f) => { if (!bareChoice(f[1])) return true; refused.add(`${first.id}: ${f[1]}`); return false; }), made = { ...first, faults }, raw = renamed(r, made), s = { ...raw, tip: raw.tip ? [raw.tip].flat() : [] }, q = MODES[mode](r, s); if (!q) return null; if (q.ask.length > 335) { tooLongAsks.add(`${s.id} ${mode} ${q.ask.length}`); return null; }
  for (const k of ['ask', 'claim']) if (q[k]) q[k] = article(q[k]); for (const k of ['lines', 'steps', 'options', 'because']) if (q[k]) q[k] = q[k].map(article); if (q.show) q.show.table.rows = q.show.table.rows.map(([i, x]) => [i, article(x)]); q.steps = q.steps.slice(0, 5); const at = q.at; delete q.at; q.data = { proof: s.id, mode, at, sound: s.lines.map(article), claim: article(s.claim) }; return q;
};
/** A level of proof questions. Its specs hang on it, so that a test can go through every proof and every kind of question. */
export const proof = (kinds, ...specs) => Object.assign((r) => { const s = pick(r, specs); return askProof(r, s, pick(r, kinds)); }, { specs, kinds: [...new Set(kinds)] });
export const BUILD = ['order', 'order', 'next', 'use', 'gap', 'gap'], BREAK = ['flaw', 'flaw', 'flaw', 'audit', 'audit', 'audit', 'drop'];
/** "3 with 4 open sets, 6 with 5": how a count is made up, for the steps. */
export const tallyBy = (items, f, say) => { const m = new Map(); for (const x of items) m.set(f(x), (m.get(f(x)) ?? 0) + 1); return [...m].sort((a, b) => a[0] - b[0]).map(([k, n]) => `${n} with ${say(k)}`).join(', '); };
/** A proof spec written in one go. */
export const pf = (id, claim, lines, faults, more = {}) => ({ id, claim, lines, faults, ...more });
/** The two usual rungs of a proof skill: build it, then break it. */
export const proofs = (lo, hi, ...specs) => [[lo, 100, proof(BUILD, ...specs)], [hi, 120, proof(BREAK, ...specs)]];
