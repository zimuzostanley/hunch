// Helpers shared by every part of the probability book.
import { int, pick, gcd, shuffle, sample, round, frac, choices } from '../kit.js';
import { polish } from './polish.js';
import { slips } from './slip.js';
import { beside } from './because.js';

// ---------- Exact fractions, as [top, bottom] in lowest terms.
export const Q = (n, d = 1) => { const g = (gcd(n, d) || 1) * (d < 0 ? -1 : 1); return [n / g, d / g]; };
export const q = (x) => (Array.isArray(x) ? x : Q(x));
export const add = (...xs) => xs.map(q).reduce(([a, b], [c, d]) => Q(a * d + b * c, b * d));
export const mul = (...xs) => xs.map(q).reduce(([a, b], [c, d]) => Q(a * c, b * d));
export const sub = (x, y) => add(x, mul(-1, y));
export const div = (x, y) => mul(x, [q(y)[1], q(y)[0]]);
export const pow = (x, n) => (n < 0 ? div(1, pow(x, -n)) : Q(q(x)[0] ** n, q(x)[1] ** n));
export const sum = (xs) => (xs.length ? add(...xs) : [0, 1]);
export const val = (x) => q(x)[0] / q(x)[1];
export const T = (x) => frac(...q(x));
export const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

// ---------- Shapes of answer. Each may return null, and then the maker is called again.
export const tidy = (x) => Math.round(x * 1e9) / 1e9 || 0;
export const num = (ask, answer, steps, more = {}) => ({ kind: 'num', ask, answer: tidy(answer), steps, ...more });
/** A decimal answer: says how many places it wants, and allows for hand rounding. */
export const dp = (ask, x, places, steps, more = {}) => { const d = places === 3 && x && Math.abs(x) < 0.03 && !more.near ? 4 : places; return num(`${ask} Give ${d} decimal place${d > 1 ? 's' : ''}.`, x, steps, { near: 1.5 * 10 ** -d, ...more }); };
/** Three significant figures, for answers of very different size. */
export const sig = (ask, x, steps, more = {}) => num(`${ask} Give 3 significant figures.`, x, steps, { near: Math.abs(x) * 0.0075, ...more });
/** Of these fractions, those that could be a probability. */
export const inUnit = (xs) => xs.filter((x) => val(x) >= 0 && val(x) <= 1);
/** A number to k significant figures, for a step that goes on calculating with it. */
export const fig = (x, k = 5) => String(Number(x.toPrecision(k)));
export const nums = (ask, fields, steps, more = {}) => ({ kind: 'nums', ask, fields: fields.map(([label, a, near]) => ({ label, answer: tidy(a), ...(near ? { near } : {}) })), steps, ...more });
/** A fraction, typed as top and bottom. A whole number is asked for plainly. */
export const exact = (ask, x, steps, more = {}, big = 9999) => { const [n, d] = q(x); if (d > big || Math.abs(n) > 10 * big) return null; return d === 1 ? num(ask, n, steps, more) : nums(`${ask} Give a fraction in lowest terms.`, [['Numerator', n], ['Denominator', d]], steps, more); };
export const fraction = (ask, x, steps, more, big) => (q(x)[1] === 1 ? null : exact(ask, x, steps, more, big));
export const choice = (r, ask, right, wrongs, steps, more = {}) => { const c = choices(r, right, wrongs); return c && { kind: 'pick', ask, ...c, steps, ...more }; };
/** Three reasons to choose from. The wrong ones are first of all the reasons that would be right for another fault, so neither length nor habit gives the answer away. Faults with the same `clash` never swap reasons, because each would be true of the other. `beside` keeps the length of the right one from giving it away. */
const reasons = (r, f, faults, decoys) => { const lent = [...new Set(faults.filter((x) => x.why && !(f?.clash && x.clash === f.clash)).map((x) => x.why))].filter((w) => w !== f?.why); if (f) return shuffle(r, beside(r, [f.why], [lent, [...lent, ...decoys]])); const on = sample(r, lent, Math.min(3, lent.length)); return shuffle(r, [...on, ...sample(r, decoys, 3 - on.length)]); };
/** A proof with at most one planted fault. fault = { at, lines: replacement lines from `at` on, why }; decoys are false of every version. */
export function flawed(r, { ask = 'Find the first line that does not follow, or say the proof is sound.', claim, lines, faults, decoys, steps, data }) {
  const f = r() < 0.2 ? null : pick(r, faults), shown = f ? [...lines.slice(0, f.at), ...f.lines, ...lines.slice(f.at + f.lines.length)] : lines;
  const because = reasons(r, f, faults, decoys);
  return { kind: 'flaw', ask, claim, lines: shown, bad: f ? f.at : -1, because, right: f ? because.indexOf(f.why) : -1, steps: f ? [`Line ${f.at + 1} is the first to fail.`, f.why, ...(f.fix ? [f.fix] : [])] : ['Every line follows from the ones before it.', ...steps], data: { ...data, fault: f ? faults.indexOf(f) : -1 } };
}

// ---------- The normal curve, for tables printed in the question.
export const erf = (x) => { let t = x, s = x; for (let n = 1; n < 200 && Math.abs(t) > 1e-17; n++) { t *= (-x * x) / n; s += t / (2 * n + 1); } return (2 / Math.sqrt(Math.PI)) * s; };
export const Phi = (z) => Math.round(((1 + erf(z / Math.SQRT2)) / 2) * 1e4) / 1e4;
/** A table of Phi at the z needed and a few others. */
export const phiTable = (r, need) => { const z = new Set(need.map((x) => round(Math.abs(x), 2))); while (z.size < need.length + 3) { const x = round(int(r, 2, 26) / 10, 1); if (Phi(x) < 0.9999) z.add(x); } return { table: { head: ['$z$', '$\\Phi(z)$'], rows: [...z].sort((a, b) => a - b).map((x) => [x.toFixed(2), Phi(x).toFixed(4)]) } }; };
export const upper = (z) => (z >= 0 ? 1 - Phi(z) : Phi(-z));

export const chance = (r, bottoms = [3, 4, 5, 6, 8, 10]) => { const b = pick(r, bottoms); return Q(int(r, 1, b - 1), b); };
/** n positive whole numbers adding up to total. */
export const split = (r, total, n) => { const cuts = sample(r, range(1, total - 1), n - 1).sort((a, b) => a - b); return [...cuts, total].map((c, i) => c - (i ? cuts[i - 1] : 0)); };
/** One of several makers, chosen with these weights. */
export const weighted = (r, w, makers) => { let x = r() * w.reduce((a, b) => a + b); return makers[w.findIndex((k) => (x -= k) < 0)](); };
/** A coefficient: 1 and -1 lose their digit. */
export const co = (k) => (k === 1 ? '' : k === -1 ? '-' : k);
export const par = (k) => (k < 0 ? `(${k})` : `${k}`);
/** A value about to be raised to a power or multiplied: brackets unless it is a plain whole number. */
export const pr = (x) => (q(x)[1] === 1 && q(x)[0] >= 0 ? T(x) : `\\left(${T(x)}\\right)`);
/** 25/62, or 16/18 = 8/9 when it cancels. */
export const red = (a, b) => (gcd(a, b) > 1 ? `\\frac{${a}}{${b}} = ${T(Q(a, b))}` : T(Q(a, b)));
export const row = (n, x = 'X', join = ', ') => (n < 4 ? range(1, n).map((i) => `${x}_${i}`).join(join) : `${x}_1${join}\\dots${join}${x}_{${n}}`);
export const times = (n) => ['', 'once', 'twice', 'three times'][n];
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
export const cent = (x) => String(round(x / 100, 2));
export const list = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

// ---------- Two dice with a and b faces, and things that can happen to them.
export const dicePred = (r, a, b) => pick(r, [
  () => { const k = int(r, 4, a + b - 2); return [`the sum is at least ${k}`, (x, y) => x + y >= k, ['s', k]]; },
  () => { const k = int(r, 4, a + b - 2); return [`the sum is exactly ${k}`, (x, y) => x + y === k, ['e', k]]; },
  () => { const k = int(r, 2, Math.min(a, b)); return [`the larger number is ${k}`, (x, y) => Math.max(x, y) === k, ['M', k]]; },
  () => { const k = int(r, 2, Math.min(a, b) - 1); return [`the smaller number is ${k}`, (x, y) => Math.min(x, y) === k, ['m', k]]; },
  () => { const k = int(r, 1, 3); return [`the numbers differ by exactly ${k}`, (x, y) => Math.abs(x - y) === k, ['d', k]]; },
  () => { const k = pick(r, [3, 4, 5, 6]); return [`the product is a multiple of ${k}`, (x, y) => (x * y) % k === 0, ['p', k]]; },
  () => { const k = int(r, 2, Math.min(a, b)); return [`at least one number is ${k}`, (x, y) => x === k || y === k, ['o', k]]; },
])();
export const countDice = (a, b, f) => { let n = 0; for (let x = 1; x <= a; x++) for (let y = 1; y <= b; y++) if (f(x, y)) n++; return n; };

// ---------- Kinds other than a number.
export const ABC = ['A', 'B', 'C', 'D', 'E', 'F'];
/** Several statements in a table, to be sorted into true and false: the answer is the letters of the true ones. items: [statement, true?, why]. */
export function truths(r, ask, items, more = {}) {
  const yes = items.filter((x) => x[1]); if (!yes.length || yes.length === items.length || items.length > 5) return null;
  const answer = items.map((x, i) => (x[1] ? ABC[i] : '')).join('');
  return { kind: 'text', ask: `${ask} Give the letters.`, show: { table: { head: ['', more.head ?? 'Statement'], rows: items.map((x, i) => [ABC[i], x[0]]) } }, answer, hint: 'letters in order, like ACD', steps: [...items.map((x, i) => `${ABC[i]} ${x[1] ? (more.yes ?? 'is true') : (more.no ?? 'is false')}. ${x[2]}`), ...(more.end ? [more.end] : [])], data: { truth: items.map((x) => Boolean(x[1])), ...more.data } };
}
/** Shows a fraction [top, bottom], a number or a string as TeX without dollar signs. */
export const tv = (x) => (Array.isArray(x) ? T(x) : String(x));
/**
 * Statements about one generated object, each stated with its true value or with the value a common mistake gives.
 * cands: [name, (value as TeX) => statement, right value, [wrong values], why]  or, for a statement with no value,  [name, statement, true?, why].
 */
export function claims(r, ask, cands, more = {}) {
  const same = (a, b) => Math.abs((Array.isArray(a) ? val(a) : a) - (Array.isArray(b) ? val(b) : b)) < 1e-9;
  const items = sample(r, cands.filter(Boolean), more.n ?? 4).map((c) => {
    if (typeof c[1] === 'string') return [c[1], c[2], c[3], [c[0], null]];
    const wrong = c[3].filter((w) => !same(w, c[2])), ok = !wrong.length || r() < 0.5, v = ok ? c[2] : pick(r, wrong);
    return [c[1](tv(v)), ok, c[4], [c[0], Array.isArray(v) ? val(v) : v]];
  });
  return truths(r, ask, items, { ...more, data: { ...more.data, claims: items.map((x) => x[3]) } });
}
/** A proof to put in order. `needs` lists, for each line, the lines it uses, and every order they allow counts. Without it each line uses the one before: a chain. */
export const proof = (claim, lines, steps, more = {}) => ({ kind: 'order', ask: more.ask ?? 'Put the lines of this proof in order.', claim, lines, steps, needs: more.needs ?? lines.map((_, i) => (i ? [i - 1] : [])), ...(more.data ? { data: more.data } : {}) });
/** Drops a last step that only repeats the end of the one before. */
export const neat = (make, once = slips(make)) => (r) => { const q = once(r); if (!q) return q; const p = polish(q), bare = (t) => t.replace(/[$\s]/g, ''), last = bare(p.steps.at(-1)).replace(/^=/, ''), before = p.steps.at(-2); return before && last.length < 40 && bare(before).endsWith(last) && !/[\d.\-({]$/.test(bare(before).slice(0, -last.length)) ? { ...p, steps: p.steps.slice(0, -1) } : p; };
/** A skill. `lesson` is the lesson that teaches it. */
export const S = (id, name, rungs, lesson) => ({ id, name, ...(lesson ? { lesson: String(lesson) } : {}), rungs: rungs.map(([rating, secs, make]) => [rating, secs, make && neat(make)]) });
/**
 * What happens to a quantity when something is altered. items: [change, 1 up | 0 same | -1 down, why, the altered numbers].
 * The player picks the changes that push the quantity one way; `base` holds the numbers before the change.
 */
export function changes(r, setting, what, items, base, more = {}) {
  const up = r() < 0.5, on = sample(r, items.filter(Boolean), more.n ?? 4), said = { 1: 'It goes up', 0: 'It stays the same', '-1': 'It goes down' };
  return truths(r, `${setting} Which of these changes, each made alone, make ${what} ${up ? more.up ?? 'larger' : more.down ?? 'smaller'}?`, on.map(([t, s, why]) => [t, s === (up ? 1 : -1), `${said[s]}. ${why}`]), { head: 'Change', yes: 'counts', no: 'does not count', end: more.end, data: { base, up, items: on.map((x) => x[3]) } });
}
/** "a (word) b", put either way round. sign: 1 if a has more of it, -1 if b has, 0 if they are equal. code: what the test needs to compare a with b. */
export const either = (r, a, b, word, sign, why, code) => { const flip = r() < 0.5; return [cap(`${flip ? b : a} ${word} ${flip ? a : b}.`), sign === (flip ? -1 : 1), why, { more: code, flip }]; };
/** Things to put in order of size, largest first, by their letters. items: [text, size, what the test needs, why]; neighbours must differ by the factor `gap`. */
export function ranking(r, ask, items, more = {}) {
  const on = shuffle(r, items), at = on.map((_, i) => i).sort((a, b) => on[b][1] - on[a][1]); if (at.some((x, i) => i && on[at[i - 1]][1] < on[x][1] * (more.gap ?? 1.15) + 1e-12)) return null;
  return { kind: 'text', ask: `${ask} Give the letters in that order.`, show: { table: { head: ['', more.head ?? 'Case'], rows: on.map((x, i) => [ABC[i], x[0]]) } }, answer: at.map((i) => ABC[i]).join(''), hint: 'all the letters, like CADB', steps: [...(more.steps ?? []), ...at.map((i) => `${ABC[i]}: ${on[i][3]}`), ...(more.end ? [more.end] : [])], data: { ...more.data, items: on.map((x) => x[2]) } };
}
/** One true statement among false ones. trues and falses: [text, what the test needs]. */
export function oneTrue(r, ask, trues, falses, steps, more = {}) {
  const [right] = sample(r, trues, 1), wrong = sample(r, falses, 3); if (wrong.length < 3) return null;
  return choice(r, ask, right[0], wrong.map((x) => x[0]), typeof steps === 'function' ? steps(right) : steps, { ...(more.show ? { show: more.show } : {}), data: { ...more.data, codes: Object.fromEntries([right, ...wrong]) } });
}
/** A sentence with a capital first letter. */
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
/** Signed decimal as TeX-safe text. */
export const dec = (x, d = 2) => String(round(x, d));
/** Names for events: k different capital letters, in alphabetical order. */
export const names = (r, k) => sample(r, ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K', 'M'], k).sort();
/** An argument with one broken line, or none. versions: [{ claim, lines, bad, why, says? }], the first being the sound one (bad: -1). decoys are reasons that are false of every version. */
export function faulty(r, versions, decoys, more = {}) {
  const k = r() < (more.sound ?? 0.18) ? 0 : int(r, 1, versions.length - 1), v = versions[k], ok = v.bad < 0;
  const because = reasons(r, ok ? null : v, versions, decoys);
  return { kind: 'flaw', ask: more.ask ?? 'Find the first line that does not follow, or say the argument is sound.', claim: v.claim, lines: v.lines, bad: v.bad, because, right: ok ? -1 : because.indexOf(v.why), steps: ok ? ['Every line follows from the ones before it.', ...(v.steps ?? more.steps ?? [])] : [`Line ${v.bad + 1} is the first to fail.`, v.why, ...(v.fix ? [v.fix] : [])], data: { ...more.data, version: k, says: v.says ?? null } };
}
