// Independent tools for checking the topology book: nothing here is shared with the generators.
import assert from 'node:assert/strict';
export { assert };
export const R = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), md = (a, m) => ((a % m) + m) % m, hcf = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }, tot = (a) => a.reduce((x, y) => x + y, 0);
/** The groups caught by a pattern; fails loudly when the words are not as expected. */
export const cap = (s, re) => { const m = String(s).match(re); assert.ok(m, `${re} is not in: ${s}`); return m.slice(1); }, caps = (s, re) => cap(s, re).map(Number), has = (s, re) => re.test(s), nums = (s) => (String(s).replace(/−/g, '-').match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number), pieces = (s) => [...String(s).matchAll(/\$([^$]*)\$/g)].map((m) => m[1]);
export const memo = (f) => { const m = new Map(); return (...a) => { const k = JSON.stringify(a); if (!m.has(k)) m.set(k, f(...a)); return m.get(k); }; };
// ---------- Finite spaces as lists of open sets; a set is a sorted string of point names.
export const str = (a) => [...new Set(a)].sort().join(''), un = (a, b) => str([...a, ...b]), cut = (a, b) => [...a].filter((x) => b.includes(x)).join(''), less = (a, b) => [...a].filter((x) => !b.includes(x)).join(''), within = (a, b) => [...a].every((x) => b.includes(x));
/** The set a piece of TeX such as \{a, b\} names. */
export const setOf = (t) => (/varnothing/.test(t) ? '' : str(cap(t, /\\\{(.*?)\\\}/)[0].split(',').map((x) => x.trim())));
export const setsIn = (s) => [...s.matchAll(/\\varnothing|\\\{[a-z0-9](?:, [a-z0-9])*\\\}/g)].map((m) => setOf(m[0])), wall = (code) => [...code.matchAll(/∅|\{([^}]*)\}/g)].map((m) => str((m[1] ?? '').split(',').filter(Boolean)));
export const closeUp = (F) => { const s = new Set(F); let n = -1; while (n !== s.size) { n = s.size; const l = [...s]; for (const a of l) for (const b of l) { s.add(un(a, b)); s.add(cut(a, b)); } } return [...s]; };
export const subsets = (X) => R(2 ** X.length, (k) => [...X].filter((_, i) => (k >> i) & 1).join(''));
export const topology = (X, F) => { const o = new Set(F); return o.has('') && o.has(X) && closeUp(F).length === o.size; };
export const cl = (X, F, A) => F.map((U) => less(X, U)).filter((C) => within(A, C)).reduce((a, b) => cut(a, b), X), inn = (F, A) => F.filter((U) => within(U, A)).reduce(un, ''), bd = (X, F, A) => less(cl(X, F, A), inn(F, A));
export const allTops = memo((X) => { const S = subsets(X).filter((A) => A && A !== X), out = new Map(), go = (F) => { const k = F.join('|'); if (out.has(k)) return; out.set(k, F); for (const A of S) if (!F.includes(A)) go(closeUp([...F, A]).sort()); }; go(['', X].sort()); return [...out.values()]; });
export const maps = (X, Y) => R(Y.length ** X.length, (k) => Object.fromEntries([...X].map((x, i) => [x, Y[Math.floor(k / Y.length ** i) % Y.length]]))), pre = (X, f, B) => [...X].filter((x) => B.includes(f[x])).join(''), image = (f, A) => str([...A].map((x) => f[x])), cont = (X, F, f, G) => G.every((B) => F.includes(pre(X, f, B))), bijective = (X, f) => new Set([...X].map((x) => f[x])).size === X.length;
export const homeo = (X, F, Y, G) => X.length === Y.length && F.length === G.length && maps(X, Y).some((f) => bijective(X, f) && cont(X, F, f, G) && F.every((U) => G.includes(image(f, U))));
export const count = (list, f) => list.filter(f).length;
/** Splits a question made of two short ones. */
export const split = (q) => { const [, a, b] = q.ask.match(/\(1\) (.*) \(2\) (.*)/s); return [a, b].map((ask, i) => ({ ask, answer: q.fields[i].answer, near: q.fields[i].near })); };
/** Integer row reduction: rank over Q or over a prime. */
export const rank = (M, p = 0) => { const A = M.map((r) => r.map((x) => (p ? md(x, p) : x))); let k = 0; for (let c = 0; c < (A[0]?.length ?? 0) && k < A.length; c++) { let i = k; while (i < A.length && Math.abs(A[i][c]) < 1e-9) i++; if (i === A.length) continue; [A[k], A[i]] = [A[i], A[k]]; for (let j = 0; j < A.length; j++) { if (j === k || Math.abs(A[j][c]) < 1e-9) continue; if (p) { const a = A[j][c], b = A[k][c]; A[j] = A[j].map((x, l) => md(b * x - a * A[k][l], p)); } else { const f = A[j][c] / A[k][c]; A[j] = A[j].map((x, l) => x - f * A[k][l]); } } k++; } return k; };
export const det = (M) => (M.length === 0 ? 1 : M.length === 1 ? M[0][0] : tot(M[0].map((x, j) => (x ? (j % 2 ? -1 : 1) * x * det(M.slice(1).map((r) => r.filter((_, l) => l !== j))) : 0))));
export const combos = (n, k) => { const out = [], go = (s, a) => { if (a.length === k) return out.push(a); for (let i = s; i < n; i++) go(i + 1, [...a, i]); }; go(0, []); return out; };
/** Invariant factors by greatest common divisors of minors, the slow and safe way. */
export const smith = (M) => { const m = M.length, n = M[0]?.length ?? 0, out = []; let last = 1; for (let k = 1; k <= Math.min(m, n); k++) { let g = 0; for (const r of combos(m, k)) for (const c of combos(n, k)) g = hcf(g, det(r.map((i) => c.map((j) => M[i][j])))); if (!g) break; out.push(g / last); last = g; } return out; };
export const matrices = (s) => [...s.matchAll(/\\begin\{pmatrix\}(.*?)\\end\{pmatrix\}/gs)].map((m) => m[1].split('\\\\').map((w) => w.split('&').map((x) => Number(x.trim()))));
export const perms = (n) => { const out = [], go = (a) => { if (a.length === n) return out.push(a); for (let i = 0; i < n; i++) if (!a.includes(i)) go([...a, i]); }; go([]); return out; };
/** A TeX formula as a function of the named letters. */
export const fn = (s, ...vars) => {
  let t = s.replace(/\\left|\\right|\\,|\\!/g, '').replace(/°/g, '*D'); for (let i = 0; i < 6; i++) t = t.replace(/\\[td]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\[td]?frac(\d)(\d)/g, '($1/$2)').replace(/\\sqrt\{([^{}]*)\}/g, '√($1)').replace(/\^\{([^{}]*)\}/g, '**($1)').replace(/\^(\w)/g, '**$1');
  t = t.replace(/\\cdot/g, '*').replace(/\\(sin|cos|theta|pi)/g, (_, x) => ({ sin: '§', cos: '¤', theta: 'θ', pi: 'π' })[x]).replace(/\{|\}/g, ' '); t = t.replace(/([§¤]) ?(\d*[a-zθ])/g, '$1($2)').replace(/ /g, '').replace(/([\da-zθπD)])(?=[a-zθπ(√§¤])/g, '$1*'); for (let i = 0; i < 2; i++) t = t.replace(/([a-zθπ)D\d])(?=[a-zθπ(√§¤])/g, '$1*'); t = t.replace(/√/g, 'Math.sqrt').replace(/§/g, 'Math.sin').replace(/¤/g, 'Math.cos').replace(/π/g, 'Math.PI').replace(/(^|[(+\-*/])-(\w+)\*\*/g, '$1-1*$2**').replace(/(?<![\w.])e\*\*/g, 'Math.E**').replace(/D/g, '(Math.PI/180)');
  try { return new Function(...vars.map((v) => (v === '\\theta' ? 'θ' : v)), `return ${t}`); } catch { throw new Error(`${s} became ${t}`); }
};
export const tex = (s) => s.replace(/\\,|\\ |\\;|\\left|\\right/g, '').trim();
