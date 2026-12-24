// The harness shared by the cryptography checks, and tools written afresh for them (nothing comes from the book's helpers).
import test from 'node:test';
import assert from 'node:assert/strict';
import book from '../../../site/books/cryptography.js';
import { seeded } from '../../../site/books/kit.js';
export { test, assert };

const DRAWS = 60;
export const seen = new Set();
export const makers = new Map(book.chapters.flatMap((c) => c.skills.flatMap((s) => s.rungs.map((g, i) => [`${s.id}:${g[0]}`, g[2]]))));
export const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} should be ${b}`);
export const eq = assert.equal;

/** What a check is given: the problem, its answers, and ways to read the question. */
export const read = (p) => {
  const ask = p.ask.replace(/(\d),(?=\d{3}\b)/g, '$1');
  const v = { p, ask, data: p.data };
  v.a = p.kind === 'nums' ? p.fields.map((f) => f.answer) : p.answer;
  v.g = (re) => { const m = re.exec(ask); if (!m) throw new Error(`${re} not in: ${ask}`); return m.slice(1).map((x) => (x !== undefined && /^-?\d+(\.\d+)?$/.test(x) ? Number(x) : x)); };
  v.all = (re) => [...ask.matchAll(re)].map((m) => (m.length > 2 ? m.slice(1).map(Number) : Number(m[1])));
  v.has = (re) => re.test(ask);
  v.table = () => p.show.table.rows;
  v.S = () => { const row = p.show.code.split('\n').find((l) => l.startsWith('S[x]')); return row.slice(4).trim().split(/\s+/).map((x) => parseInt(x, 16)); };
  return v;
};
/** SEED=7 draws other problems; ONLY=21,22 checks just those chapters. */
const SEED = Number(process.env.SEED ?? 0) * 1000003, ONLY = process.env.ONLY?.split(',').map(Number), chapterOf = new Map(book.chapters.flatMap((c) => c.skills.map((s) => [s.id, c.n])));
/** One check for a level, 'skill:rating'. The full subject's files are read first, so theirs win; a level that is gone needs no check. */
export const check = (id, f, draws = DRAWS) => { if (seen.has(id) || !makers.has(id)) return; seen.add(id); if (ONLY && !ONLY.includes(chapterOf.get(id.split(':')[0]))) return; test(id, () => { let done = 0; for (let k = 1; k < 4000 && done < draws; k++) { const p = makers.get(id)(seeded(k * 131 + 7 + SEED)); if (!p) continue; done++; try { f(read(p)); } catch (e) { e.message = `${e.message}\n  ${p.ask}\n  answer ${JSON.stringify(p.answer ?? p.fields)}`; throw e; } } eq(done, draws); }); };


// ---------- Tools
export const md = (a, m) => ((a % m) + m) % m;
export const pw = (a, k, m) => { let r = 1n; const M = BigInt(m); let b = ((BigInt(a) % M) + M) % M, e = BigInt(k); while (e) { if (e & 1n) r = r * b % M; b = b * b % M; e >>= 1n; } return Number(r % M); };
export const mul = (m, ...xs) => Number(((xs.reduce((t, x) => t * BigInt(x), 1n) % BigInt(m)) + BigInt(m)) % BigInt(m));
export const find = (n, ok, from = 0) => { for (let x = from; x < n; x++) if (ok(x)) return x; throw new Error('nothing found'); };
export const all = (n, ok, from = 0) => { const o = []; for (let x = from; x < n; x++) if (ok(x)) o.push(x); return o; };
export const only = (l) => { eq(l.length, 1, `${l.length} solutions`); return l[0]; };
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const ord = (a, m) => { let k = 1, x = md(a, m); while (x !== 1) { x = mul(m, x, a); k++; } return k; };
export const prime = (n) => n > 1 && !all(Math.floor(Math.sqrt(n)) + 1, (d) => n % d === 0, 2).length;
export const phi = (n) => all(n + 1, (x) => gcd(x, n) === 1, 1).length;
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
export const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', at = (c) => AZ.indexOf(c);
/** The letters a tick problem should have, from each statement's truth worked out by `truth(k, statement)`. */
export const ticks = (v, truth) => { const st = v.data.st; const want = st.map((x, i) => (truth(x.k, x) ? 'ABCDE'[i] : '')).join('') || 'NONE'; eq(v.a, want); st.forEach((x, i) => eq(v.p.show.table.rows[i][1], x.s)); };
/** A flaw problem is well formed: the reason marked right is the first one given by the generator's own reasons list. */
export const flawed = (v, bad) => { eq(v.p.bad, bad); eq(v.p.right >= 0, bad >= 0); };
