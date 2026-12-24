// Shared by the files of the deeper pass (a.js onwards).
import { choices, pick, sample, shuffle } from '../kit.js';
import { lib } from './v1.js';

export * from '../kit.js';
export const { T, num, nums, text, opt, range, sum, uniq, set, words, plural, isPrime, divisors, subsets, tuples, perms, signed, plus, times, V, C, pAdd, pSc, pMul, pTex, L, G, S, Q, NOTE, flaw, decoys, SOUND, ASK, slip, remains, cong, order, F, O, mixed, ordered } = lib;

/** Several statements to judge at once: items are [statement, true?]. The answer is a word such as TFFT. */
export function tf(r, intro, items, steps, more = {}) {
  const ask = `${intro} ${items.map(([s], i) => `(${i + 1}) ${s}`).join('; ')}.`, answer = items.map((x) => (x[1] ? 'T' : 'F')).join('');
  return ask.length > 340 ? null : { kind: 'text', ask, answer, hint: `${items.length} letters, T or F, like ${answer.length === 3 ? 'TFT' : answer.length === 4 ? 'TFTT' : 'TFTTF'}`, steps: [...steps, `So the answers are ${answer}.`].slice(-6), ...more };
}
/** Several things to sort into kinds: items are [thing, letter]. key says what each letter means. */
export function sort(r, intro, key, items, steps, more = {}) {
  const ask = `${intro} ${items.map(([s], i) => `(${i + 1}) ${s}`).join('; ')}.`, answer = items.map((x) => x[1]).join('');
  return ask.length > 340 || /PISS|TITS|ARSE|SHIT/.test(answer) ? null : { kind: 'text', ask, answer, hint: `${items.length} letters: ${key}`, steps: [...steps, `So the answers are ${answer}.`].slice(-6), ...more };
}
/**
 * A proof with one planted error, or none. rows are [sound line, [broken line, reason, what to say about it]...]:
 * about a third of the time the proof is left sound, otherwise one row that has a broken form is broken.
 * extra: reasons that are wrong for every form of this proof. data goes to the test.
 * A broken form may end with a line number (from 0): a badly chosen value fails where it is used, not where it is chosen.
 */
export function spot(r, { claim, rows, extra = [], steps = [], sound, data = {}, show }) {
  const can = rows.map((x, i) => (x.length > 1 ? i : -1)).filter((i) => i >= 0), bad = r() < 0.3 || !can.length ? -1 : pick(r, can), alt = bad < 0 ? null : pick(r, rows[bad].slice(1));
  const lines = rows.map((x, i) => (i === bad ? alt[0] : x[0])), pool = uniq([...rows.flatMap((x) => x.slice(1).map((a) => a[1])), ...extra]).filter((p) => !alt || p !== alt[1]);
  if (pool.length < (alt ? 2 : 3)) return null; const at = alt?.[3] ?? bad;
  const because = alt ? shuffle(r, [alt[1], ...decoys(r, alt[1], pool)]) : sample(r, pool, 3);
  return { kind: 'flaw', ask: ASK, claim, lines, bad: at, because, right: alt ? because.indexOf(alt[1]) : -1, steps: alt ? [`Line ${at + 1} fails. ${alt[2]}`, ...steps].slice(0, 6) : [SOUND, ...(sound ?? steps)].slice(0, 6), data: { ...data, broke: alt ? rows[bad].indexOf(alt) : 0 }, ...(show ? { show } : {}) };
}
/** A proof to put in order, where line i + 1 quotes something that line i is the first to state: rows are [line, what it gives, what it needs]. */
export const chain = (r, claim, rows, steps, after) => order(r, claim, rows, steps, after);
/** The opening words of a long option, never cut inside a formula. */
const brief = (o) => { if (o.length < 75) return o; const W = o.split(' '); let k = 0, best = 0, t = ''; for (; k < W.length; k++) { t += ` ${W[k]}`; if (t.length > 72) break; if ((t.split('$').length - 1) % 2 === 0) best = k + 1; } return best > 1 ? `${W.slice(0, best).join(' ').replace(/[,:]$/, '')} ...` : o; };
/** A multiple-choice question whose wrong answers each come with the mistake behind them: wrongs are [text, why it tempts]. */
export function mc(r, ask, right, wrongs, steps, more = {}) {
  const w = uniq(wrongs.map((x) => (Array.isArray(x) ? x[0] : x))).filter((x) => x !== right); if (w.length < 3) return null;
  const c = choices(r, right, w); if (!c || ask.length > 340) return null;
  const why = c.options.map((o) => { const y = wrongs.find((x) => Array.isArray(x) && x[0] === o)?.[1]; return y ? `"${brief(o)}": ${y}${/[.?”"]$/.test(y) ? '' : '.'}` : null; }).filter(Boolean);
  let tail = ''; for (const y of why) if (`${tail} ${y}`.length < 295) tail += ` ${y}`;
  return { kind: 'pick', ask, ...c, steps: [...steps.slice(0, tail ? 5 : 6), ...(tail ? [`Why not the others.${tail}`] : [])], ...more };
}
const POOL = { S: [...'ABCDEFGHKLMQRSTVWXYZ'], e: [...'abcdrstuvwxyz'], f: [...'fghpq'], n: [...'nmkjN'] };
const KEEP = /\\mathbb\{.\}|\\mathcal\s*P|\\operatorname\{[^}]*\}|\\text\{[^}]*\}|\\pmod|\\[a-zA-Z]+|[a-zA-Z]/g;
/**
 * A proof kept as plain text with stand-in letters, given fresh letters for the player. v says which letters are
 * which: { S: 'ABC', e: 'xy', f: 'f' } are sets, elements and functions. fix gives set letters: { n: 'n' }.
 */
export function cast(r, v, T) {
  // a letter that the text uses as itself is never handed out as a stand-in
  const own = Object.values(v).join(''), map = {}, taken = new Set(), look = (x) => { if (typeof x === 'string') x.split('$').forEach((p, i) => { if (i % 2) for (const c of p.match(KEEP) ?? []) if (c.length === 1 && !own.includes(c)) taken.add(c); }); else if (x && typeof x === 'object') Object.values(x).forEach(look); }; look(T);
  for (const [kind, letters] of Object.entries(v)) { const pool = (POOL[kind] ?? [...kind]).filter((c) => !taken.has(c)); if (pool.length < letters.length) throw new Error(`too few letters for ${letters}`); sample(r, pool, letters.length).forEach((c, i) => { map[letters[i]] = c; taken.add(c); }); }
  const go = (x) => (typeof x === 'string' ? x.split('$').map((p, i) => (i % 2 ? p.replace(KEEP, (c) => map[c] ?? c) : p)).join('$').replace(/\b([Aa])n? \$([a-zA-Z])(?![a-zA-Z(])/g, (_, a, c) => `${a}${/[aefhilmnorsxAEFHILMNORSX]/.test(c) ? 'n' : ''} $${c}`) : Array.isArray(x) ? x.map(go) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, y]) => [k, go(y)])) : x);
  return go(T);
}
/**
 * A proof from a bank, to put in order: each line must quote a piece of maths that only the line before it brought in.
 * An entry with `needs` has lines that are independent: needs[i] lists the lines that line i must follow.
 */
export const prove = (bank) => (r) => {
  const B = pick(r, bank), T = cast(r, B.v, { claim: B.claim, rows: B.rows, steps: B.steps }), L = T.rows.map((x) => (Array.isArray(x) ? x[0] : x)), bits = L.map((l) => l.split('$').filter((_, i) => i % 2)); if (B.needs) return order(r, T.claim, L.map((l) => [l]), T.steps, B.needs);
  const link = L.map((l, i) => (i ? bits[i].filter((b) => bits[i - 1].includes(b) && !L.slice(0, i - 1).some((e) => e.includes(`$${b}$`))).sort((x, y) => y.length - x.length)[0] : null));
  const bad = link.findIndex((x, i) => i && !x); if (bad > 0) throw new Error(`line ${bad + 1} quotes nothing new from line ${bad}: ${T.claim} / ${L[bad]}`);
  return order(r, T.claim, L.map((l, i) => [l, link[i + 1] ? `$${link[i + 1]}$` : null, link[i] ? `$${link[i]}$` : null]), T.steps);
};
/** A proof from a bank, perhaps with one broken line. `also` holds other proofs of the same claim, which break elsewhere: { rows, extra }. */
export const crack = (bank) => (r) => { const E = pick(r, bank), B = E.also ? { ...E, ...pick(r, [{}, ...E.also]) } : E, T = cast(r, B.v, { claim: B.claim, rows: B.rows.map((x) => (Array.isArray(x) ? x : [x])), steps: B.steps, extra: B.extra ?? [], sound: B.sound ?? B.steps }); return spot(r, T); };
/** Bank entries marked `bad` have false claims: their broken line is always shown. */
export const crackAny = (bank) => (r) => { const B = pick(r, bank), q = crack([B])(r); return q && B.bad && q.bad < 0 ? null : q; };
/** Judge several general statements from a bank of [statement, true?, reason], with fresh letters. */
export const judge = (bank, k, v, intro, first) => (r) => {
  const its = sample(r, bank, k); if (its.every((x) => x[1]) || its.every((x) => !x[1])) return null;
  const T = cast(r, typeof v === 'function' ? v(its) : v, { its, intro, first });
  return tf(r, T.intro, T.its, [...(T.first ? [T.first] : []), ...T.its.map((x, i) => `(${i + 1}) ${x[1] ? 'True' : 'False'}: ${x[2]}.`)]);
};
export const tex = (s) => `$${s}$`;
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
/** n as a TeX number with its sign in brackets when negative. */
export const br = (n) => (n < 0 ? `(${n})` : `${n}`);
