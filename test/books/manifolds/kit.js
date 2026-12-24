// Tools for checking real analysis a second way: a TeX reader, sums, quadrature, and the runner.
// A chapter's checks are `export default { 'skill-id': [check, check, ...] }`, one per rung. A check gets (q, right option)
// and returns what the answer should be, worked out from the question's own words: a number, a list of numbers, a string,
// or true/false. PROOF stands for a rung made by the proof engine, whose shape is checked here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../../site/books/kit.js';
export { assert };
const FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan, arctan: Math.atan, log: Math.log, ln: Math.log, exp: Math.exp, cosh: Math.cosh, sinh: Math.sinh };
const cache = new Map();
/** The value of a TeX expression, with letters taken from vars. Compiled once, then remembered. */
export const ev = (src, vars = {}) => { let f = cache.get(src); if (!f) cache.set(src, (f = compile(src))); return f(vars); };
const compile = (src) => {
  const s = src.replace(/\\left|\\right|\\,|\\ |\\;|\\displaystyle/g, ' ').replace(/\\[td]frac/g, '\\frac').replace(/\\cdot|\\times/g, '*'); let i = 0, bars = 0;
  const skip = () => { while (s[i] === ' ') i++; }, eat = (c) => { skip(); assert.equal(s[i], c, `wanted ${c} at ${i} of "${s}"`); i++; };
  const letter = (c) => { if (c === 'e') return (v) => ('e' in v ? v.e : Math.E); return (v) => { assert.ok(c in v, `no value for ${c} in "${src}"`); return v[c]; }; };
  const group = () => { skip(); if (s[i] === '{') { i++; const v = sum(); eat('}'); return v; } if (s[i] === '\\') return atom(); if (/[a-zA-Z]/.test(s[i])) return letter(s[i++]); const k = Number(s[i++]); return () => k; };
  const sum = () => { skip(); let f; if (s[i] === '-') { i++; const a = term(); f = (v) => -a(v); } else { if (s[i] === '+') i++; f = term(); } for (skip(); s[i] === '+' || s[i] === '-'; skip()) { const a = f, plus = s[i++] === '+', b = term(); f = plus ? (v) => a(v) + b(v) : (v) => a(v) - b(v); } return f; };
  const stop = () => { skip(); return i >= s.length || '+-)}],='.includes(s[i]) || (s[i] === '|' && bars > 0) || /^\\(le|ge|to|quad|text)/.test(s.slice(i)); };
  const by = (a, b) => (v) => a(v) * b(v), signed = () => { skip(); if (s[i] !== '-') return power(); i++; const a = power(); return (v) => -a(v); };
  const term = () => { let f = power(); while (!stop()) { if (s[i] === '*') { i++; f = by(f, signed()); } else if (s[i] === '/') { i++; const a = f, b = power(); f = (v) => a(v) / b(v); } else f = by(f, power()); } return f; };
  const power = () => { let f = atom(); for (skip(); s[i] === '^' || s[i] === '!'; skip()) { const a = f; if (s[i] === '!') { i++; f = (v) => { let k = 1; for (let j = 2; j <= Math.round(a(v)); j++) k *= j; return k; }; } else { i++; const b = group(); f = (v) => a(v) ** b(v); } } return f; };
  const atom = () => { skip(); const c = s[i]; if (c === '(' || c === '[') { i++; const b = bars; bars = 0; const v = sum(); eat(c === '(' ? ')' : ']'); bars = b; return v; } if (c === '{') return group(); if (c === '|') { i++; bars++; const a = sum(); eat('|'); bars--; return (v) => Math.abs(a(v)); }
    let m = s.slice(i).match(/^\d+(\.\d+)?/); if (m) { i += m[0].length; const k = Number(m[0]); return () => k; }
    if (c === '\\') { m = s.slice(i).match(/^\\([a-zA-Z]+)/); i += m[0].length; const w = m[1]; if (w === 'frac') { const a = group(), b = group(); return (v) => a(v) / b(v); } if (w === 'sqrt') { skip(); let k = () => 2; if (s[i] === '[') { i++; k = sum(); eat(']'); } const a = group(); return (v) => (k(v) === 3 ? Math.cbrt(a(v)) : a(v) ** (1 / k(v))); } if (w === 'pi') return () => Math.PI; if (['theta', 'alpha', 'beta', 'varepsilon', 'lambda', 'delta', 'xi'].includes(w)) return letter(w); if (w === 'max' || w === 'min') { eat('('); const a = sum(); eat(','); const b = sum(); eat(')'); return (v) => Math[w](a(v), b(v)); } if (FN[w]) { skip(); let k = null; if (s[i] === '^') { i++; k = group(); } skip(); const a = s[i] === '(' || s[i] === '|' ? atom() : arg(); return (v) => FN[w](a(v)) ** (k ? k(v) : 1); } throw new Error(`no \\${w} in "${src}"`); }
    i++; assert.ok(/[a-zA-Z]/.test(c ?? ''), `stuck at ${i} of "${s}"`); return letter(c); };
  const arg = () => { let f = power(); while (!stop() && s[i] !== '*' && s[i] !== '\\' && s[i] !== '(') f = by(f, power()); return f; };
  const f = sum(); skip(); assert.ok(i >= s.length, `left over at ${i} of "${s}"`); return f;
};
/** Every piece of TeX in a string. */
export const math = (t) => [...t.matchAll(/\$([^$]*)\$/g)].map((m) => m[1]);
/** Every number in a string, minus signs included when nothing is in front to subtract from. */
export const nums = (t) => [...t.replace(/−/g, '-').matchAll(/(?<![\d)}a-zA-Z] ?)-?\d+(?:\.\d+)?|\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
/** The first match's groups, or a failure that shows the text. */
export const grab = (t, re) => { const m = t.match(re); assert.ok(m, `no ${re} in "${t}"`); return m.slice(1); };
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
export const sum = (n, f, from = 1) => { let s = 0; for (let i = n; i >= from; i--) s += f(i); return s; };
/** Simpson's rule. */
export const area = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
/** Numerator and denominator of a value as asked for, found by search. */
export const asFraction = (x, max = 200000) => { for (let d = 1; d <= max; d++) { const n = Math.round(x * d); if (Math.abs(x - n / d) < 1e-11 * Math.max(1, Math.abs(x)) + 1e-12) return [n, d]; } return [NaN, NaN]; };
export const best = (f, a, b, n = 4000) => { let m = -Infinity, at = a; for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n, y = f(x); if (y > m) { m = y; at = x; } } let h = (b - a) / n; for (let k = 0; k < 40; k++, h /= 2) for (const x of [at - h, at + h]) if (x >= a && x <= b && f(x) > m) { m = f(x); at = x; } return { value: m, at }; };
/** A fraction, from a num answer or from numerator and denominator fields. */
export const same = (q, x) => (q.kind === 'num' ? x : asFraction(x));

export const PROOF = Symbol('proof');
/** Whole-number and decimal comparisons written out in full must be true. */
const plainFacts = (lines) => { for (const t of lines.flatMap(math)) { if (/[a-zA-DF-Z]/.test(t.replace(/\\[a-zA-Z]+/g, '')) || /\\(varepsilon|delta|dots|in|sup|inf|sum|int|text|theta|alpha|beta|mathbb|cup|cap|infty|to|pi)/.test(t)) continue; const m = t.match(/^([^=<>]+)(=|<|>|\\le|\\ge)([^=<>]+)$/); if (!m) continue; let a, b; try { a = ev(m[1]); b = ev(m[3]); } catch { continue; } if (!Number.isFinite(a) || !Number.isFinite(b)) continue; const e = 1e-9 * Math.max(1, Math.abs(a)); assert.ok({ '=': Math.abs(a - b) < e, '<': a < b, '>': a > b, '\\le': a <= b + e, '\\ge': a >= b - e }[m[2]], `false: ${t}`); } };
function shape(q) {
  if (q.kind === 'order') { assert.ok(q.lines.length >= 4); if (q.needs) assert.ok(q.needs.filter((n, i) => !q.needs.some((m) => m.includes(i))).length <= 2, 'more than two loose ends'); plainFacts(q.lines); }
  else if (q.kind === 'flaw') { assert.ok(q.lines.length >= 4 && q.because.length === 3); plainFacts(q.lines.slice(0, q.bad < 0 ? undefined : q.bad)); if (q.bad >= 0) assert.ok(q.steps[0].includes(q.because[q.right]) && q.steps[0].startsWith(`Line ${q.bad + 1} `)); }
  else if (q.kind === 'num') { assert.ok(q.answer >= 1 && q.answer <= q.show.table.rows.length); plainFacts(q.show.table.rows.map((x) => x[1])); }
  else { assert.equal(q.kind, 'pick'); assert.ok(q.options.length >= 3); if (q.show) plainFacts([...q.show.table.rows.map((x) => x[1]), q.options[q.right]]); }
  for (const t of [q.ask, q.claim, ...(q.lines ?? []), ...(q.options ?? []), ...q.steps].filter(Boolean)) assert.ok(!/[+-] ?-\d|\+ \+|undefined|\[object|(?<![\d._^\\frac{}])1[a-z](?![a-z])/.test(t.replace(/\\frac\d/g, '').replace(/\\[a-zA-Z]+/g, '')), `odd text: ${t}`);
}
/** Runs the checks of a list of chapters against the book, each rung on several seeds. */
export function suite(chapters, checks, { draws = 10, seeds = [1, 7, 23, 91] } = {}) {
  for (const ch of chapters) test(`chapter ${ch.n}: ${ch.title}`, () => {
    const failed = [];
    for (const s of ch.skills) { const list = checks[s.id]; assert.ok(list, `no checks for ${s.id}`); assert.equal(list.length, s.rungs.length, `${s.id}: one check per rung`);
      s.rungs.forEach(([, , make], at) => { const t0 = performance.now(); try { for (const seed of seeds) { const r = seeded(seed * 977 + at); for (let i = 0; i < draws; i++) { let q = null, n = 0; while (!q && n++ < 5000) q = make(r); assert.ok(q, `${s.id}[${at}] made nothing`);
        try { if (list[at] === PROOF) { shape(q); continue; } const right = q.kind === 'pick' ? q.options[q.right] : q.kind === 'text' ? q.answer : null, want = list[at](q, right), got = q.kind === 'nums' ? q.fields.map((f) => f.answer) : q.kind === 'num' ? [q.answer] : null;
          for (const t of [q.ask, ...q.steps]) assert.ok(!/[+-] -\d|NaN|undefined/.test(t), `odd text: ${t}`);
          if (want === true) continue; if (want === false) assert.fail('check says no'); if (!got) { assert.equal(right, want); continue; }
          const w = Array.isArray(want) ? want : [want]; assert.equal(w.length, got.length); w.forEach((x, k) => { const tol = Math.max((q.kind === 'num' ? q.near : q.fields[k].near) ?? 0, 1e-6 * Math.max(1, Math.abs(got[k]))); assert.ok(Math.abs(x - got[k]) <= tol, `part ${k}: got ${got[k]}, expected ${x}`); }); }
        catch (e) { throw new Error(`rung ${s.id}[${at}]: ${e.message}\n  ${q.ask}\n  ${JSON.stringify(q.show ?? q.claim ?? '').slice(0, 400)}\n  answer ${JSON.stringify(q.answer ?? q.fields ?? q.options?.[q.right])}`); } } } } catch (e) { failed.push(e.message); } if (process.env.SLOW && performance.now() - t0 > Number(process.env.SLOW)) console.log(`${s.id}[${at}] ${Math.round(performance.now() - t0)} ms`); }); }
    assert.ok(!failed.length, failed.join('\n\n'));
  });
}
