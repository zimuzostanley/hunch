// Tools for checking "Binary, hex and memory" a second way. Nothing here comes from the book's own helpers.
// A chapter's checks are `export default { 'skill-id': [check, check, ...] }`, one per rung. A check reads the question's own
// words and pictures and returns the answer: a number or BigInt, a list of them, a byte string, or the words of the right option.
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../../../site/books/kit.js';
export { assert };
export const plain = (s) => String(s).replace(/−/g, '-').replace(/\$/g, '');
/** The first match's groups, or a failure that shows the text. */
export const grab = (t, re) => { const m = plain(t).match(re); assert.ok(m, `no ${re} in "${plain(t)}"`); return m.slice(1); };
/** Every hex number in a string, as BigInts. */
export const hexes = (t) => [...plain(t).matchAll(/0x[0-9a-fA-F]+/g)].map((m) => BigInt(m[0]));
export const ints = (t) => [...plain(t).matchAll(/(?<![\w.])-?\d+(?![\w])/g)].map((m) => Number(m[0]));
/** A C or prompt literal: 0x.., 0b.., 0o.., 017, 17. */
export const lit = (s) => { s = plain(s).trim(); const neg = s[0] === '-'; if (neg) s = s.slice(1); const v = /^0[0-7]+$/.test(s) ? BigInt(`0o${s}`) : BigInt(s); return neg ? -v : v; };
export const pow = (k) => { let v = 1n; for (let i = 0; i < Number(k); i++) v += v; return v; };
/** Signed value of w bits, straight from the definition: the top place is negative. */
export const signedOf = (n, w) => { let v = 0n; for (let i = 0; i < w; i++) if ((BigInt(n) / pow(i)) % 2n === 1n) v += i === w - 1 ? -pow(i) : pow(i); return v; };
export const modp = (n, w) => { const m = pow(w); return ((BigInt(n) % m) + m) % m; };
export const bitsOf = (n, w) => Array.from({ length: w }, (_, i) => Number((BigInt(n) / pow(i)) % 2n));
export const fromBits = (b) => b.reduce((t, x, i) => t + (x ? pow(i) : 0n), 0n);
export const zip = (a, b, w, f) => { const [x, y] = [bitsOf(a, w), bitsOf(b, w)]; return fromBits(x.map((p, i) => f(p, y[i]))); };
export const ones = (n) => { let c = 0; for (let v = BigInt(n); v; v /= 2n) c += Number(v % 2n); return c; };
/** Runs a small piece of C as BigInt JavaScript, wrapping each variable to its type. Only for code the questions print. */
export function runC(code) {
  const vars = {}, W = { int: [32, 1], int8_t: [8, 1], uint8_t: [8, 0], int16_t: [16, 1], uint16_t: [16, 0], int32_t: [32, 1], uint32_t: [32, 0], int64_t: [64, 1], uint64_t: [64, 0] }, fit = (v, [w, s]) => (s ? signedOf(modp(v, w), w) : modp(v, w));
  // Precedence climbing over BigInts carrying [value, type].
  const ev = (src) => {
    const toks = src.match(/0x[0-9a-fA-F]+u?|\d+u?|\w+|<<|>>|[-+*/&|^~()<]/g); let i = 0;
    const prom = (a) => (a[1][0] < 32 ? [a[0], [32, 1]] : a), join = (a, b) => { a = prom(a); b = prom(b); const t = a[1][0] > b[1][0] ? a[1] : b[1][0] > a[1][0] ? b[1] : [a[1][0], a[1][1] && b[1][1]]; return [fit(a[0], t), fit(b[0], t), t]; };
    const LEVEL = { '|': 1, '^': 2, '&': 3, '<': 4, '<<': 5, '>>': 5, '+': 6, '-': 6, '*': 7, '/': 7 };
    const unary = () => { const t = toks[i++]; if (t === '(') { if (W[toks[i]]) { const k = W[toks[i]]; i += 2; return [fit(unary()[0], k), k]; } const v = bin(0); i++; return v; } if (t === '~') { const v = prom(unary()); return [fit(-v[0] - 1n, v[1]), v[1]]; } if (t === '-') { const v = prom(unary()); return [fit(-v[0], v[1]), v[1]]; } if (/^\d/.test(t)) { const u = t.endsWith('u'), v = lit(t.replace('u', '')); return [v, u || (t.startsWith('0x') && v >= pow(31) && v < pow(32)) ? [v < pow(32) ? 32 : 64, 0] : v < pow(31) ? [32, 1] : [64, 1]]; } assert.ok(t in vars, `no ${t}`); return vars[t]; };
    const bin = (min) => { let a = unary(); while (LEVEL[toks[i]] > min) { const op = toks[i++], b = bin(LEVEL[op]); if (op === '<<' || op === '>>') { const p = prom(a), k = pow(b[0]); a = [op === '<<' ? fit(p[0] * k, p[1]) : (p[0] - (((p[0] % k) + k) % k)) / k, p[1]]; continue; } const [x, y, t] = join(a, b), w = t[0]; if (op === '<') { a = [x < y ? 1n : 0n, [32, 1]]; continue; } a = [fit(op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : zip(modp(x, w), modp(y, w), w, { '&': (p, q) => p && q, '|': (p, q) => p || q, '^': (p, q) => p !== q }[op]), t), t]; } return a; };
    return bin(0);
  };
  const line = (s) => { let m; if ((m = s.match(/^#define (\w+) (\w+)$/))) { vars[m[1]] = [lit(m[2]), [32, 1]]; return; } if (/^printf/.test(s)) { vars.printed = ev(s.match(/", (.*)\);$/)[1]); return; } s = s.replace(/;$/, ''); if ((m = s.match(/^(\w+) (\w+) = (.*)$/)) && W[m[1]]) { const t = W[m[1]]; for (const part of `${m[2]} = ${m[3]}`.split(/, (?=\w+ = )/)) { const [, n, e] = part.match(/^(\w+) = (.*)$/); vars[n] = [fit(ev(e)[0], t), t]; } return; } if ((m = s.match(/^(\w+) ([&|^+-])?= (.*)$/))) { const v = ev(m[2] ? `${m[1]} ${m[2]} (${m[3]})` : m[3]); vars[m[1]] = [fit(v[0], vars[m[1]][1]), vars[m[1]][1]]; return; } if ((m = s.match(/^(\w+)\+\+$/))) { vars[m[1]][0]++; return; } assert.fail(`cannot run "${s}"`); };
  code.split('\n').map((s) => s.trim()).filter(Boolean).forEach(line); return Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, v[0]]));
}
const digits = (s) => s.replace(/^0[xbo]/, '').replace(/ /g, '');
/** The problem without its backticks, which only change how it looks. */
const bare = (x) => (typeof x === 'string' ? x.replace(/`/g, '') : Array.isArray(x) ? x.map(bare) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === 'show' ? v : bare(v)])) : x);
/** Runs every rung under several seeds and compares. */
export function suite(chapters, checks, { seeds = [1, 2, 3], draws = Number(process.env.DRAWS) || 40 } = {}) {
  for (const ch of chapters) for (const s of ch.skills) test(`${ch.n} ${s.id}`, () => {
    const list = checks[s.id]; assert.ok(list, `no check for ${s.id}`); assert.equal(list.length, s.rungs.length, `${s.id} has ${s.rungs.length} rungs and ${list.length} checks`);
    s.rungs.forEach(([, , make], at) => { for (const seed of seeds) for (let i = 0; i < (ch.n > 6 ? Math.ceil(draws / 2) : draws); i++) {
      const r = seeded(seed * 100003 + i * 131 + at); let q = null, n = 0; while (!q && n++ < 5000) q = make(r); if (q) q = bare(q); assert.ok(q, `${s.id}[${at}] made nothing`);
      const want = list[at](q), where = `${s.id}[${at}] ${plain(q.ask)}\n${q.show ? q.show.code ?? JSON.stringify(q.show) : ''}\n`;
      if (q.kind === 'num') assert.equal(q.answer, Number(want), where);
      else if (q.kind === 'nums') assert.deepEqual(q.fields.map((f) => f.answer), want.map(Number), where);
      else if (q.kind === 'pick') { assert.equal(plain(q.options[q.right]), plain(want), where); assert.equal(q.options.filter((o) => plain(o) === plain(want)).length, 1, where); }
      else if (q.kind === 'text' && q.bytes) assert.equal(digits(q.answer), digits(String(want)), where);
      else if (q.kind === 'text' && q.base) { assert.equal(BigInt(q.answer), BigInt(want), `${where}want 0x${BigInt(want).toString(16)}`); assert.match(q.answer, { 16: /^0x[0-9a-fA-F]+$/, 8: /^0o[0-7]+$/, 2: /^0b[01]+$/ }[q.base]); if (q.base === 16) assert.ok(BigInt(q.answer) < pow(64)); }
      else if (q.kind === 'text') assert.equal(q.answer, want, where);
      else assert.equal(want, true, where);
    } });
  });
}
