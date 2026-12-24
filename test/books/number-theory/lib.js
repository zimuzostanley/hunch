// Tools for checking the number theory book. Nothing here is shared with the generators; most of it is brute force.
import assert from 'node:assert/strict';
export { assert };
export const R = (n, f = (i) => i) => Array.from({ length: Math.max(0, n) }, (_, i) => f(i)), I = (a, b) => R(b - a + 1, (i) => a + i), md = (a, m) => ((a % m) + m) % m, hcf = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }, big = (n) => BigInt(n);
/** The pieces captured by a pattern; fails loudly when the words are not as expected. */
export const cap = (s, re) => { const m = s.match(re); assert.ok(m, `${re} is not in: ${s}`); return m.slice(1); }, caps = (s, re) => cap(s, re).map(Number), has = (s, re) => re.test(s), nums = (s) => (s.match(/-?\d+/g) ?? []).map(Number);
/** Removes braces and spaces, so that patterns stay short. */
export const bare = (s) => s.replace(/[{}\s]|\\,|\\ /g, '');
export const prime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }, primes = (n) => R(n + 1).filter(prime), divs = (n) => { const o = []; for (let d = 1; d * d <= n; d++) if (n % d === 0) o.push(d, ...(d * d < n ? [n / d] : [])); return o.sort((a, b) => a - b); };
/** Prime factors with repetition. */
export const pf = (n) => { const o = []; for (let d = 2; d * d <= n; d++) while (n % d === 0) { o.push(d); n /= d; } if (n > 1) o.push(n); return o; };
export const tot = (n) => R(n, (i) => i + 1).filter((k) => hcf(k, n) === 1).length, units = (n) => R(n).filter((k) => hcf(k, n) === 1);
/** Powers by BigInt, and the exponent of p in a BigInt. */
export const bpow = (a, k, m) => { if (typeof k === 'number' && typeof a === 'number' && Number(m) < 9e7) { const M = Number(m); let y = 1 % M, c = md(a, M); for (let e = k; e > 0; e = Math.floor(e / 2)) { if (e % 2) y = (y * c) % M; c = (c * c) % M; } return y; } let x = 1n, b = ((big(a) % big(m)) + big(m)) % big(m), e = big(k); while (e > 0n) { if (e & 1n) x = (x * b) % big(m); b = (b * b) % big(m); e >>= 1n; } return Number(x % big(m)); }, bv = (n, p) => { n = big(n); p = big(p); let k = 0; if (n < 0n) n = -n; assert.ok(n > 0n); while (n % p === 0n) { n /= p; k++; } return k; };
export const ord = (a, m) => { const a0 = md(a, m), small = m < 9e7; let x = a0, k = 1; while (x !== 1 % m) { x = small ? (x * a0) % m : Number((big(x) * big(a0)) % big(m)); k++; assert.ok(k <= m, 'no order'); } return k; }, square = (a, m) => R(m).some((x) => (x * x - a) % m === 0), prod = (a) => a.reduce((x, y) => x * y, 1), sum = (a) => a.reduce((x, y) => x + y, 0);
/** Turns printed TeX for a polynomial or an arithmetic expression into a function of the named letters. */
export const fn = (s, ...v) => { let t = s.replace(/\\left|\\right|\\,|\\ /g, '').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\frac(\d)(\d)/g, '($1/$2)').replace(/\\cdot|\\times/g, '*').replace(/\^\{([^{}]*)\}/g, '**($1)').replace(/\^(\w)/g, '**($1)').replace(/[{}]/g, (c) => (c === '{' ? '(' : ')')).replace(/\s/g, ''); t = t.replace(/(\d|\))(?=[a-zA-Z(])/g, '$1*').replace(/([a-zA-Z])(?=[a-zA-Z(\d])/g, '$1*').replace(/\)\*?(?=\()/g, ')*'); assert.ok(/^[\w+\-*/().,]*$/.test(t), `cannot read ${s} as ${t}`); return new Function(...v, `return ${t.replace(/(^|[(+\-*/])-(\w+|\([^()]*\))\*\*/g, '$1-1*$2**')}`); };
/** Counts solutions of f(x, y) = 0 by trying everything. */
export const count = (f, ...rs) => { let c = 0; const go = (i, a) => { if (i === rs.length) { if (f(...a)) c++; return; } for (const x of rs[i]) go(i + 1, [...a, x]); }; go(0, []); return c; };
/** Splits a question that asks (1) and (2) into two. */
export const split = (q) => { const [, lead, a, b] = q.ask.match(/^(.*?)\(1\) (.*) \(2\) (.*)$/s); return [{ ...q, lead, ask: a, answer: q.fields[0].answer }, { ...q, lead, ask: b, answer: q.fields[1].answer }]; };
