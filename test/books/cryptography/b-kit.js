// The checks of chapters 21 to 41: the shared harness, run over several seeds, and a few tools written afresh.
import { assert, eq, makers, md, read, seen, test } from './kit.js';
import { seeded } from '../../../site/books/kit.js';
export * from './kit.js';

/** f gets the problem as in kit.js. It must work the answer out from the words of the question. */
export const check = (id, f, draws = 25) => { seen.add(id); test(id, () => { if (!makers.has(id)) throw new Error(`no level ${id}`); for (const seed of [9001, 71, 50505]) { const r = seeded(seed); let done = 0; for (let k = 0; k < 60000 && done < draws; k++) { const p = makers.get(id)(r); if (!p) continue; done++; try { f(read(p)); } catch (e) { e.message = `${e.message}\n  ${p.ask}\n  ${p.claim ?? ''} ${JSON.stringify(p.show ?? '')}\n  answer ${JSON.stringify(p.answer ?? p.fields ?? p.right)}`; throw e; } } eq(done, draws); } }); };
/** Letters of the rows of a table question that hold, worked out from the text of each row. */
export const rows = (v, holds, col = 1) => { const t = v.table(); eq(v.a, t.filter((x) => holds(String(x[col]), x)).map((x) => x[0]).join('') || 'NONE'); };
/** The option of a pick question that alone passes. */
export const option = (v, ok) => { const l = v.p.options.map((o, i) => (ok(o) ? i : -1)).filter((i) => i >= 0); eq(l.length, 1, `${l.length} options pass`); eq(l[0], v.p.right); };
/** Every order the needs allow, as arrays of line indexes. */
export const orders = (p) => { const out = [], go = (done) => { if (done.length === p.lines.length) return out.push(done); p.lines.forEach((_, i) => { if (!done.includes(i) && p.needs[i].every((j) => done.includes(j))) go([...done, i]); }); }; go([]); return out; };
/** Everything an attacker can work out. rules: [[things needed], thing gained]. */
export const closure = (start, rules) => { const k = new Set(start); for (let more = true; more;) { more = false; for (const [need, got] of rules) if (!k.has(got) && need.every((x) => k.has(x))) { k.add(got); more = true; } } return k; };
export const inv = (a, m) => { for (let x = 1; x < m; x++) if (md(a * x, m) === 1) return x; throw new Error(`no inverse of ${a} mod ${m}`); };
/** Points on y^2 = x^3 + ax + b mod p by search, and addition by the rule "three points on a line add to nothing". */
export const onCurve = (P, a, b, p) => P === null || md(P[1] ** 2 - P[0] ** 3 - a * P[0] - b, p) === 0;
export const add = (P, Q, a, p) => { if (!P) return Q; if (!Q) return P; if (P[0] === Q[0] && md(P[1] + Q[1], p) === 0) return null; const top = P[0] === Q[0] ? 3 * P[0] ** 2 + a : Q[1] - P[1], bot = P[0] === Q[0] ? 2 * P[1] : Q[0] - P[0], m = md(md(top, p) * inv(md(bot, p), p), p), c = md(P[1] - m * P[0], p), x = md(m * m - P[0] - Q[0], p); return [x, md(-(m * x + c), p)]; };
export const times = (k, P, a, p) => { let R = null; for (let i = 0; i < k; i++) R = add(R, P, a, p); return R; };
export const same = assert.deepEqual;
