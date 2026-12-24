// Checks of the hard levels in o.js. Statements about one another, quantifiers, sets, maps and divisibility are worked
// out again from the words of the question by trying every small case. The proofs in words are compared with a table of
// what each sound line must say, and their numbers are calculated again.
import test from 'node:test';
import { assert, each, get, items, kit, logic, maths, span, str, tf, tuples } from './dkit.js';

const N = Number, rd = (s) => kit.read(s), bools = (n) => tuples([false, true], n);

each('statements-about-statements', (q) => {
  const S = items(q), fact = (n) => { let p = n > 1; for (let d = 2; d < n; d++) if (n % d === 0) p = false; return p; };
  const says = (s, v) => { let m; const T = (k) => v[N(k) - 1], count = v.filter(Boolean).length; if ((m = s.match(/^statement (\d) is false$/))) return !T(m[1]); if ((m = s.match(/^exactly (\d) of these statements (?:is|are) true$/))) return count === N(m[1]); if ((m = s.match(/^at least (\d) of these statements (?:is|are) false$/))) return v.length - count >= N(m[1]); if ((m = s.match(/^statement (\d) is true or statement (\d) is false$/))) return T(m[1]) || !T(m[2]); if ((m = s.match(/^if statement (\d) is true, then so is statement (\d)$/))) return T(m[1]) ? T(m[2]) : true; if ((m = s.match(/^statements (\d) and (\d) are both true or both false$/))) return T(m[1]) === T(m[2]); return fact(N(get(s, /^\$(\d+)\$ is a prime number$/)[0])); };
  const good = bools(S.length).filter((v) => S.every((s, i) => says(s, v) === v[i])); assert.equal(good.length, 1, q.ask); str(q, tf(good[0]));
}, 120);

/** A statement with its bound letters replaced by the number of their quantifier. */
const nameless = (s) => { const [, q1, a, q2, b, body] = s.match(/^(\\forall|\\exists) (\w)\\, (\\forall|\\exists) (\w)\\; \((.*)\)$/); return `${q1} ${q2} ${body.replace(/\\ne|\\ge|[a-z]/g, (c) => (c === b ? '#2' : c === a ? '#1' : c))}`; };
each('same-up-to-names', (q) => { const base = nameless(maths(q.ask.split(' Which ')[0])[0]); str(q, tf(items(q).map((s) => nameless(maths(s)[0]) === base))); }, 200);

each('three-quantifiers', (q) => {
  const D = get(q.ask, /elements of \$\\\{(.*?)\\\}\$/)[0].split(', ').map(N);
  str(q, tf(items(q).map((s) => { const [, a, x, b, y, c, z, body] = maths(s)[0].match(/^\\(forall|exists) (\w)\\, \\(forall|exists) (\w)\\, \\(forall|exists) (\w)\\,\\; \((.*)\)$/), f = rd(body), on = (k, g) => (k === 'forall' ? D.every(g) : D.some(g)); return on(a, (i) => on(b, (j) => on(c, (l) => f({ [x]: i, [y]: j, [z]: l })))); })));
}, 120);

each('deny-three-deep', (q) => {
  const parse = (s) => { const [, a, x, b, y, c, z, body] = s.match(/^\\(forall|exists) (\w)\\, \\(forall|exists) (\w)\\, \\(forall|exists) (\w)\\,\\; \((.*)\)$/); return { Q: [a, b, c], L: [x, y, z], body }; }, base = parse(maths(q.ask.split('? (1)')[0])[0]), P = [...new Set(base.body.match(/[A-Z](?=\()/g))];
  const truth = (T, M) => { const on = (k, g) => (k === 'forall' ? g(0) && g(1) : g(0) || g(1)), at = {}; const go = (i) => (i === 3 ? logic(T.body, (t) => { const [, p, u, v] = t.match(/^([A-Z])\((\w), (\w)\)$/); return Boolean((M[P.indexOf(p)] >> (2 * at[u] + at[v])) & 1); }) : on(T.Q[i], (d) => { at[T.L[i]] = d; return go(i + 1); })); return go(0); };
  const Ms = tuples(span(0, 15), 2), T0 = Ms.map((M) => truth(base, M)); str(q, tf(items(q).map((s) => { const T = parse(maths(s)[0]); return Ms.every((M, i) => truth(T, M) === !T0[i]); })));
}, 60);

each('definitions-in-layers', (q) => {
  const [w, one, two] = get(q.ask, /^Call an element \$a\$ of a set \$S\$ (\w+) if (.*?)\. Call \$S\$ calm if (.*?)\. Which/); let m;
  const has = (a, S) => { if ((m = one.match(/^no other element of \$S\$ is within \$(\d+)\$ of it$/))) return !S.some((b) => b !== a && b >= a - N(m[1]) && b <= a + N(m[1])); if ((m = one.match(/^\$a \+ (\d+)\$ is in \$S\$ as well$/))) return S.some((b) => b - a === N(m[1])); if (/^it divides another/.test(one)) return S.some((b) => b > a && Number.isInteger(b / a)); return !S.some((b) => b === N(get(one, /^\$(\d+)a\$ is not in \$S\$$/)[0]) * a); };
  str(q, tf(items(q).map((s) => { const S = /emptyset/.test(s) ? [] : s.match(/\d+/g).map(N), yes = S.filter((a) => has(a, S)), no = S.filter((a) => !has(a, S)); if (two === `every ${w} element of $S$ is even`) return !yes.some((a) => a % 2); if (two === `exactly one element of $S$ is ${w}`) return yes.length === 1; if (two === `at most one element of $S$ is not ${w}`) return no.length < 2; assert.equal(two, `no ${w} element of $S$ is smaller than an element that is not ${w}`); return !yes.length || !no.length || Math.min(...yes) > Math.max(...no); })));
}, 200);

each('what-must-follow', (q) => {
  const [F] = get(q.ask, /^Known: (.*?)\. Which/), L = (s) => (v) => { const p = v['PQRST'.indexOf(s.at(-1))]; return s.startsWith('\\lnot') ? !p : p; }, read = (s) => { let m; if ((m = s.match(/^\$(.*) \\Rightarrow (.*)\$$/))) return (v) => !L(m[1])(v) || L(m[2])(v); m = s.match(/^\$(.*)\$ (only if|if|or) \$(.*)\$$/); assert.ok(m, s); return (v) => { const a = L(m[1])(v), b = L(m[3])(v); return m[2] === 'or' ? a || b : m[2] === 'if' ? !b || a : !a || b; }; }, facts = F.split('; ').map(read), W = bools(5).filter((v) => facts.every((f) => f(v))); assert.ok(W.length);
  str(q, tf(items(q).map((s) => W.every(read(s)))));
}, 200);

each('gaps-in-contradictions', (q) => {
  const [c, L] = [q.claim, q.lines]; let at = -1, m;
  if (/^If \$\w_1/.test(c)) at = 2; // 30031 = 59 · 509
  else if (/are irrational/.test(c)) at = 2;
  else if ((m = c.match(/log_\{(\d+)\} (\d+)/))) { const [p, k] = [N(m[1]), N(m[2])], [l, , r, y] = get(L[1], /\$(\d+)\^\{(\w)\} = (\d+)\^\{(\w)\}\$/), [x] = get(L[1], /\^\{(\w)\}/); const top = get(L[0], /\\frac\{(\w)\}\{(\w)\}/); void r; const [rr] = get(L[1], /= (\d+)\^/); assert.ok(x === top[0] && y === top[1]); const t = Math.log(k) / Math.log(p); at = Math.abs(N(l) ** t - N(rr)) > 1e-6 ? 1 : /two sides are different, because/.test(L[2]) ? 2 : -1; }
  else if ((m = c.match(/^If \$(\d+)\$ divides \$\w\^2\$/))) at = span(1, N(m[1]) - 1).some((x) => (x * x) % N(m[1]) === 0) ? 2 : -1;
  else if (/smallest element/.test(c)) { const [k, e, v] = get(c, /\$(\d+) \+ \\frac\{(\d+)\}\{(\w)\}\$/), f = maths(L[1])[0]; at = !f.includes('frac') ? 1 : maths(L[2])[1].includes('>') || !rd(maths(L[2]).at(-1))({ [v]: 3 }) ? 2 : -1; if (at !== 1) assert.ok(Math.abs(rd(f)({ [v]: 3 }) - (N(k) + N(e) / 4)) < 1e-9); }
  else { const [x, y, t] = get(c, /with \$(\d+)\w \+ (\d+)\w = (\d+)\$/).map(N); assert.ok(t % 2 && x % 2 === 0 && y % 2 === 0); const [k] = get(L[1], /\$2\((\d*)\w \+/); assert.equal(N(k || 1) * 2, x); at = !L[2].includes(`$${t}$ would be even`) ? 2 : /may be odd/.test(L[3]) ? 3 : -1; }
  assert.equal(q.bad, at, `${c}\n${L.join('\n')}`);
}, 250);

each('hunt-a-counterexample', (q) => {
  const small = span(1, 26), two = span(0, 26).map((k) => 2n ** BigInt(k));
  str(q, tf(items(q).map((s) => {
    const [H, C] = get(s, /^if (.*), then (.*)$/), say = (t) => { const alt = t.split(' or '); if (alt.length > 1) { const P = alt.map(say); return (e) => P.some((p) => p(e)); } const P = t.split(' and ').map((u) => { const [l, r] = maths(u)[0].split(' \\mid ').map((w) => (e) => evalB(w, e)); return (e) => r(e) % l(e) === 0n; }); return (e) => P.every((p) => p(e)); }, h = say(H), c = say(C), used = ['a', 'b', 'c'].filter((l) => new RegExp(`[${l}]`).test(maths(s).join(' ').replace(/\\mid/g, '')));
    const pools = used.length === 1 ? [span(1, 900).map(BigInt)] : used.length === 2 ? [[...small.map(BigInt), ...two], [...small.map(BigInt), ...two]] : [small, small, small].map((p) => p.map(BigInt)), go = (i, e) => (i === used.length ? !h(e) || c(e) : pools[i].every((x) => go(i + 1, { ...e, [used[i]]: x }))); return go(0, {});
  })));
}, 40);
/** A product or sum of whole numbers and letters, with powers, over the big integers. */
function evalB(t, e) { return t.split(' + ').reduce((s, u) => s + (u.match(/\d+|[a-c](?:\^\d)?/g) ?? []).reduce((p, f) => p * (/^\d/.test(f) ? BigInt(f) : e[f[0]] ** BigInt(f.slice(2) || 1)), 1n), 0n); }

each('what-inclusions-force', (q) => {
  const E = (s) => { let t = s.trim(); if (t === '\\emptyset') return () => false; const p = t.split(/ \\(cap|cup|setminus) /); const f = (l) => (v) => v['ABC'.indexOf(l)]; if (p.length === 1) return f(p[0]); return (v) => { const a = f(p[0])(v), b = f(p[2])(v); return p[1] === 'cap' ? a && b : p[1] === 'cup' ? a || b : a && !b; }; }, read = (s) => { const [l, o, r] = get(s, /^(.*?) (\\subseteq|=) (.*)$/), a = E(l), b = E(r); return (P) => P.every((v) => (o === '=' ? a(v) === b(v) : !a(v) || b(v))); };
  const H = maths(q.ask.split('. Which')[0]).map(read), worlds = span(0, 255).map((m) => bools(3).filter((_, i) => (m >> i) & 1)).filter((P) => H.every((h) => h(P))); str(q, tf(items(q).map((s) => { const c = read(maths(s)[0]); return worlds.every(c); })));
}, 200);

// maps from a set to itself: every map on at most three points, and tails of up to 6 points running into cycles of up to 12
const SELF = [1, 2, 3].flatMap((n) => tuples(span(0, n - 1), n)).concat(span(0, 6).flatMap((t) => span(1, 12).map((c) => span(0, t + c - 1).map((i) => (i === t + c - 1 ? t : i + 1))))).concat(span(1, 6).flatMap((a) => span(1, 6).map((b) => [...span(0, a - 1).map((i) => (i + 1) % a), ...span(0, b - 1).map((i) => a + ((i + 1) % b))])));
const POW = SELF.map((f) => { const out = [f.map((_, i) => i)]; for (let k = 1; k <= 14; k++) out.push(out[k - 1].map((x) => f[x])); return out; });
each('map-again-and-again', (q) => {
  const ex = (s) => (s === 'f' ? 1 : N(get(s, /^f\^\{(\d+)\}$/)[0])), eq = (a, b) => a.every((x, i) => x === b[i]);
  const cond = (s) => { let m; if ((m = s.match(/^\$(f\S*) = \\mathrm\{id\}\$$/))) return (P) => eq(P[ex(m[1])], P[0]); if ((m = s.match(/^\$(f\S*) = (f\S*)\$$/))) return (P) => eq(P[ex(m[1])], P[ex(m[2])]); if ((m = s.match(/^\$(f\S*)\$ is (injective|surjective)$/))) return (P) => new Set(P[ex(m[1])]).size === P[0].length; if ((m = s.match(/^\$(f\S*)\$ is constant$/))) return (P) => new Set(P[ex(m[1])]).size === 1; m = s.match(/^\$(f\S*?)\((\w)\) = \2\$ for some \$\2\$$/); assert.ok(m, s); return (P) => P[ex(m[1])].some((x, i) => x === i); };
  str(q, tf(items(q).map((s) => {
    let [H, C] = get(s, /^if (.*), then (.*)$/), m; if (/for this \$x\$/.test(C)) { const [a, b] = [ex(get(H, /^\$(f\S*?)\(x\)/)[0]), ex(get(C, /^\$(f\S*?)\(x\)/)[0])]; return POW.every((P) => P[0].every((i) => P[a][i] !== i || P[b][i] === i)); }
    if ((m = C.match(/^so is \$(.*)\$$/))) C = `$${m[1]}$ is ${get(H, / is (\w+)$/)[0]}`; const hs = H.split(' and ').map(cond), c = cond(C); return POW.every((P) => !hs.every((h) => h(P)) || c(P)); // on a finite set injective and surjective are the same; the claims with these words follow for every set by cancelling
  })));
}, 200);

let SIG = null; const NAMES = ['f', 'g', 'h', 'g \\circ f', 'h \\circ g', 'h \\circ g \\circ f'];
const signatures = () => (SIG ??= (() => { const S = new Set(), sizes = tuples([1, 2, 3], 4).filter((z) => z.filter((x) => x === 3).length <= 3); for (const [A, B, C, D] of sizes) { const fs = tuples(span(0, B - 1), A), gs = tuples(span(0, C - 1), B), hs = tuples(span(0, D - 1), C); if (fs.length * gs.length * hs.length > 8000) continue; for (const f of fs) for (const g of gs) for (const h of hs) { const gf = f.map((x) => g[x]), hg = g.map((x) => h[x]), hgf = gf.map((x) => h[x]); S.add([[f, B], [g, C], [h, D], [gf, C], [hg, D], [hgf, D]].map(([m, b]) => { const n = new Set(m).size; return `${Number(n === m.length)}${Number(n === b)}`; }).join('')); } } return [...S]; })());
each('three-maps-in-a-row', (q) => {
  const prop = (s) => { const [m, w] = get(s, /^\$(.*)\$ is (\w+)$/), i = NAMES.indexOf(m); assert.ok(i >= 0); return (z) => (w === 'surjective' || z[2 * i] === '1') && (w === 'injective' || z[2 * i + 1] === '1'); };
  str(q, tf(items(q).map((s) => { const [a, b, c] = get(s, /^if (.*) and (.*), then (.*)$/).map(prop); return signatures().every((z) => !a(z) || !b(z) || c(z)); })));
}, 200);

each('does-every-path-end', (q) => {
  const [p] = get(q.ask, /if \$(\d+) \\mid n\$/).map(N); str(q, tf(items(q).map((s) => { const [k] = get(s, /^\$k = (\d+)\$$/).map(N); return span(2, 400).every((n) => { let x = n; for (let i = 0; i < 400 && x > 1; i++) x = x % p ? x + k : x / p; return x === 1; }); })));
}, 60);

each('gaps-about-infinite-sets', (q) => {
  const c = q.claim, L = q.lines; let at = -1;
  if (/^If \$\w_1, /.test(c)) at = /row by row/.test(L[1]) ? 1 : -1;
  else if (/endless sequences/.test(c)) at = 2;
  else if (/rational numbers/.test(c)) at = 3;
  else if (/sends different pairs/.test(c)) { const [x, y] = get(c, /mapsto (\d+)\^\{\w\} \\cdot (\d+)\^/).map(N), hits = new Map(); at = -1; for (const i of span(1, 9)) for (const j of span(1, 9)) { const v = i * Math.log(x) + j * Math.log(y), k = v.toFixed(8); if (hits.has(k)) at = 1; hits.set(k, 1); } }
  else if (/shows that the set of pairs/.test(c)) { const [x, y] = get(c, /mapsto (\d+)\^\{\w\} \\cdot (\d+)\^/).map(N); assert.ok(kit.prime(x) && kit.prime(y) && x !== y); at = /sums/.test(L[1]) ? 1 : /Every positive integer is the number/.test(L[3]) ? 3 : -1; }
  else { const [a, b] = get(c, /interval \$\((-?\d+), (-?\d+)\)\$/).map(N), [u, v] = get(c, /as \$\((-?\d+), (-?\d+)\)\$/).map(N), [, k, m] = L[0].match(/to \$(\d+)\w \+ (\d+)\$/).map(N), [m2, k2] = get(L[3], /\\frac\{\w - (\d+)\}\{(\d+)\}/).map(N); at = k * a + m !== u || k * b + m !== v ? 0 : /infinitely many of them/.test(L[2]) ? 2 : -1; assert.ok(k2 * a + m2 === u && k2 * b + m2 === v); }
  assert.equal(q.bad, at, `${c}\n${L.join('\n')}`);
}, 250);

each('gaps-in-limit-laws', (q) => {
  const c = q.claim, L = q.lines; let at = -1;
  if (/\\frac\{\d+n\}/.test(c)) { const [k, s] = get(c, /\\frac\{(\d+)n\}\{n \+ (\d+)\}/).map(N), n = 1000, [d] = get(L[1], /= \\frac\{(\d+)\}\{n/).map(N), true1 = Math.abs((k * n) / (n + s) - k); at = Math.abs(d / (n + s) - true1) > 1e-9 ? 1 : /more than/.test(L[2]) ? 2 : /n > \\varepsilon/.test(L[3]) ? 3 : -1; assert.equal(N(get(L[2], /\\frac\{(\d+)\}\{n\}/)[0]), k * s); }
  else if (/ or \$/.test(c)) at = 2;
  else if (/for every \$n\$, then \$\w < /.test(c)) at = 3;
  else if (/cannot tend/.test(c)) at = /^For every/.test(L[1]) ? 1 : /\\ge \|/.test(L[2]) ? 2 : -1;
  else if (/\\le \d+\$ for every/.test(c)) at = !/\\frac/.test(L[1]) ? 1 : /\| \+ \|/.test(L[2]) ? 2 : -1;
  else at = /\)\| = \|/.test(L[2]) ? 2 : /smaller/.test(L[1]) ? 3 : -1;
  assert.equal(q.bad, at, `${c}\n${L.join('\n')}`);
}, 250);

each('continuous-both-ways', (q) => {
  str(q, tf(items(q).map((s) => { // the domain as intervals, the map, and points of the domain close to the ends and all over
    const iv = (t) => t.split(' \\cup ').map((u) => { if (u === '\\mathbb{R}') return [-1e3, 1e3, true, true]; const [, a, b, c, d] = u.match(/^([[(])(.*), (.*)([\])])$/); return [rd(b)({}), c === '\\infty' ? 1e4 : rd(c)({}), a === '[', d === ']']; }), M = maths(s), circle = /circle/.test(s), D = iv(M[/^\$x/.test(s) ? 1 : 0]), e = 1e-6, pts = D.flatMap(([a, b, x, y]) => [...(x ? [a] : []), a + e, ...span(1, 199).map((i) => a + ((b - a) * i) / 200), b - e, ...(y ? [b] : [])]);
    let f; if (circle) f = (x) => { const t = (2 * Math.PI * (x - D[0][0])) / (D[0][1] - D[0][0]); return [Math.cos(t), Math.sin(t)]; }; else if (/second piece/.test(s)) { const k = N(M.at(-1)); f = (x) => [x >= D[1][0] ? x - k : x, 0]; } else { const g = rd(M[0].replace(/^x \\mapsto /, '')); f = (x) => [g({ x }), 0]; }
    const V = pts.map((x) => [x, f(x)]), span1 = Math.max(...pts) - Math.min(...pts); if (!circle && !/to \$\\mathbb/.test(s)) { const T = iv(M[/^\$x/.test(s) ? 2 : 1])[0], ys = V.map((v) => v[1][0]); assert.ok(Math.abs(Math.min(...ys) - T[0]) < 0.01 * (1 + Math.abs(T[0])), s); if (Math.abs(T[1]) < 1e3) assert.ok(Math.abs(Math.max(...ys) - T[1]) < 1e-3 * (1 + Math.abs(T[1])), s); }
    return !V.some(([x, u]) => V.some(([y, w]) => Math.abs(x - y) > 0.02 * span1 && Math.hypot(u[0] - w[0], u[1] - w[1]) < 1e-5)); // equal or nearly equal values from points that are far apart
  })));
}, 60);

// The levels of the first pass that got more kinds of argument: the old kinds go to the first pass's own check.
const isP = (n) => n > 1 && span(2, n - 1).every((d) => n % d), old = (check) => (q, at, r) => (q.data?.sem ? kit.check(q, r) : check(q)), same = (q, at) => assert.equal(q.bad, at, `${q.claim}\n${q.lines.join('\n')}`);
each('check-ideals', old((q) => {
  const c = q.claim, L = q.lines; let m;
  if (/contains every/.test(c)) { const [p, w] = get(c, /generated by \$(x [+-] \d+)\$ and \$(x [+-] \d+)\$/).map(rd), [l, d] = get(L[0], /difference \$(.*) = (\d+)\$/), D = N(d); assert.ok(Math.abs(p({ x: 0 }) - w({ x: 0 })) > 1); return same(q, rd(l)({ x: 5 }) !== D || rd(l)({ x: 0 }) !== D ? 0 : /mathbb\{Z\}/.test(c) ? 1 : /f \+ 1|\w \+ 1\$/.test(L[2]) ? 2 : -1); }
  if ((m = c.match(/^\$x\^4 ([+-]) (\d+)\$ lies in .* by \$x\^2 \+ (\d+)\$/))) { const k = N(m[3]), t = (m[1] === '+' ? 1 : -1) * N(m[2]), said = N(get(L[1], /x\^4 = (-?\d+)\$/)[0]); if (k * k + t !== 0) assert.equal(q.bad, 1); return same(q, said !== k * k ? 1 : /some point/.test(L[2]) ? 2 : -1); }
  if (/contains \$1\$/.test(c)) return same(q, 2);
  if ((m = c.match(/generated by \$\((x [+-] \d+)\)\((x [+-] \d+)\)\$/))) { assert.notEqual(m[1], m[2]); return same(q, /is a square/.test(L[1]) ? 1 : /always/.test(L[2]) ? 2 : -1); }
  if (/generated by \$\(x [+-] \d+\)\^2\$/.test(c)) return same(q, 2);
  if ((m = c.match(/^If \$(\w) \\subseteq (\w)\$/))) { const [f, t] = get(L[1], /^Let \$\w \\in (\w)\$.*also \$\w \\in (\w)\$/); return same(q, f === m[1] && t === m[2] ? -1 : 1); }
  assert.match(c, /^If \$V\(\w\) = V\(\w\)\$/); same(q, 2);
}), 220);

each('check-well-defined', old((q) => {
  const c = q.claim, L = q.lines; let m;
  if (/to \$\\mathbb\{Z\}\$\.$/.test(c)) return same(q, 1);
  if (/to \$\\mathbb\{Q\}\$\.$/.test(c)) { const [p, w] = get(c, /\\frac\{(\w)\}\{(\w)\} \\mapsto/), [, s, t] = L[0].match(/= \\frac\{(\w)\}\{(\w)\}\$/), e = { [p]: 1, [w]: 2, [s]: 3, [t]: 6 }, z = { [p]: 0, [w]: 2, [s]: 0, [t]: 5 }, ok = (l, v) => maths(l).at(-1).split(' = ').map((u) => rd(u)(v)).every((x, _, a) => x === a[0]); return same(q, !ok(L[0], e) ? 0 : !ok(L[1], e) ? 1 : rd(get(L[2], /Divide by \$(.*?)\$/)[0])(z) === 0 ? 2 : -1); }
  if ((m = c.match(/from \$\\mathbb\{Z\}_\{(\d+)\}\$ to \$\\mathbb\{Z\}_\{(\d+)\}\$/))) { const [a, b] = [N(m[1]), N(m[2])]; return same(q, a % b ? 1 : / < /.test(L[1]) ? 1 : /^So \$\w = \w\$/.test(L[2]) ? 2 : -1); }
  const [v, s] = [c.match(/at \$(\w)\$ degrees/)[1], L[0].match(/^Let \$(\w)\$/)[1]], rule = rd(c.match(/point at \$(.*?)\$ degrees gives/)[1]), val = (x) => rule({ [v]: x }), eq = maths(L[1])[0], n = 1, e = { [v]: 40, [s]: 400, n }; assert.ok(L[0].includes(`$${s} = ${v} + 360n$`) || L[0].includes(`$${v} = ${s} + 360n$`)); const e2 = L[0].includes(`$${s} = ${v} + 360n$`) ? e : { [s]: 40, [v]: 400, n }; same(q, !rd(eq)(e2) ? 1 : (val(400) - val(40)) % 360 ? 2 : /are equal/.test(L[2]) ? 2 : -1);
}), 220);

const later = (f, mine = 1) => (q, at) => (at === mine ? f(q) : undefined); // the other levels are still the first pass's, and are checked there
each('truth-sets', later((q) => {
  const [s] = get(q.ask, /integers \$x\$: (.*)\. For which/), P = (t) => { let m; if ((m = t.match(/^\$x\$ is (even|odd)$/))) return (x) => (x % 2 ? 'odd' : 'even') === m[1]; if (/prime/.test(t)) return isP; if (/square/.test(t)) return (x) => span(1, x).some((y) => y * y === x); if ((m = t.match(/^\$x\$ is a multiple of \$(\d+)\$$/))) return (x) => x % N(m[1]) === 0; if ((m = t.match(/^\$(\d+)\$ is a multiple of \$x\$$/))) return (x) => N(m[1]) % x === 0; const f = rd(get(t, /^\$(x [<>] \d+)\$$/)[0]); return (x) => f({ x }); };
  let m, f; if ((m = s.match(/^(.*) if and only if (.*)$/))) f = (a, b) => a === b; else if ((m = s.match(/^if (.*), then (.*)$/)) || (m = s.match(/^(.*) only if (.*)$/))) f = (a, b) => !(a && !b); else if ((m = s.match(/^(.*), but not: (.*)$/))) f = (a, b) => a && !b; else { m = s.match(/^(.*) or (.*)$/); f = (a, b) => a || b; }
  const [a, b] = [P(m[1]), P(m[2])]; str(q, tf(items(q).map((t) => { const x = N(get(t, /= (\d+)/)[0]); return f(a(x), b(x)); })));
}), 200);
each('bound-variables', later((q) => {
  const V = (t, env) => { const [, k, v, lo, hi, body, more] = t.match(/^(\d*)\\sum_\{(\w)=(-?\d+)\}\^\{(-?\d+)\} (\(.*\)|\w)(?: \+ (\d+))?$/), f = rd(body); return N(k || 1) * span(N(lo), N(hi)).reduce((s, x) => s + f({ ...env, [v]: x }), 0) + N(more || 0); }, E = [3, 8].map((d) => Object.fromEntries([...'ijkmnst'].map((l, i) => [l, 5 * d + i * i]))), [base] = maths(q.ask.split('$, whatever')[0] + '$');
  str(q, tf(items(q).map((t) => E.every((e) => V(maths(t)[0], e) === V(base, e)))));
}, 1), 200);
each('truth-tables', later((q) => { const [t, l] = get(q.ask, /table is \$(.*?)\$ true\? .*values of \$(.*?)\$/), L = l.split(', '); str(q, tf(items(q).map((s) => logic(t, Object.fromEntries(L.map((x, i) => [x, s[i] === 'T'])))))); }), 200);
each('recursive-sets', later((q) => {
  const [s, f, g] = get(q.ask, /rules\. \$(\d+) \\in S\$\. If \$x \\in S\$, then \$(.*?) \\in S\$ and \$(.*?) \\in S\$/), F = [rd(f), rd(g)], S = new Set([N(s)]); for (let k = 0; k < 70; k++) for (const x of [...S]) for (const h of F) { const y = h({ x }); if (y <= 60) S.add(y); } str(q, tf(items(q).map((t) => S.has(N(maths(t)[0])))));
}, 1), 200);
test('which-axiom-fails: every rule that can be asked, against a search', async () => {
  const { axiomsOf, DIST } = await import('../../../site/books/pure-maths/v1.js'), { hunt } = await import('./v1.js'), abs = Math.abs;
  // the parts once more, read from their TeX by hand
  const F = { '|x - y|': (x, y) => abs(x - y), '(x - y)^2': (x, y) => (x - y) * (x - y), '|x - y| + 1': (x, y) => 1 + abs(y - x), '|x^2 - y^2|': (x, y) => abs((x - y) * (x + y)), '|x^3 - y^3|': (x, y) => abs((x - y) * (x * x + x * y + y * y)), '\\sqrt{|x - y|}': (x, y) => abs(x - y) ** 0.5, '\\max(x - y, 0)': (x, y) => (x > y ? x - y : 0), '|x| + |y|': (x, y) => abs(x) + abs(y), '\\min(|x - y|, 1)': (x, y) => (abs(x - y) < 1 ? abs(x - y) : 1), '|x - 2y|': (x, y) => abs(2 * y - x), '\\frac{|x - y|}{1 + |x - y|}': (x, y) => 1 - 1 / (1 + abs(x - y)) };
  let asked = 0, left = 0; assert.equal(DIST.length, Object.keys(F).length);
  for (const P of DIST) for (const Q of DIST) for (const how of P === Q ? [1] : [2, 3]) for (let c = 2; c <= 20; c++) {
    const p = axiomsOf(how, P, c, Q); if (!p) { left++; continue; } asked++; const f = F[P.tex], g = F[Q.tex], d = how === 1 ? (x, y) => c * f(x, y) : how === 2 ? (x, y) => f(x, y) + c * g(x, y) : (x, y) => Math.max(f(x, y), c * g(x, y)), seen = hunt(d, 0.2);
    p.forEach((x, i) => assert.ok(!x.ok || !seen['ZST'[i]], `${'ZST'[i]} is said to hold: ${how} ${P.tex} ${c} ${Q.tex}`));
  }
  assert.ok(asked > 4000 && left < 200, `${asked} asked, ${left} left out`);
});
test('the first pass’s dummy variable and counting levels are all still in the book', async () => {
  const load = async (p) => (await import(p)).default.chapters.flatMap((c) => c.skills), now = await load('../../../site/books/pure-maths.js'), old = await load('../../../site/books/pure-maths/v1.js');
  for (const id of ['bound-variables', 'recursive-sets', 'truth-sets', 'truth-tables']) for (const [, , make] of old.find((s) => s.id === id).rungs) assert.ok(now.find((s) => s.id === id).rungs.some((x) => x[2] === make), id);
});

const choose = (n, k) => { let v = 1n; for (let i = 1; i <= k; i++) v = (v * BigInt(n - k + i)) / BigInt(i); return v; };
each('check-modular-algebra', old((q) => {
  const c = q.claim, L = q.lines, [n] = get(c, /\\mathbb\{Z\}_\{(\d+)\}/).map(N), all = span(0, n - 1);
  if (/\^\{\d+\} = /.test(c)) { const yes = span(1, n - 1).every((k) => choose(n, k) % BigInt(n) === 0n); if (!yes) { const [d] = get(q.steps.join(' '), /\\binom\{\d+\}\{(\d+)\}\$ is not/).map(N); assert.ok(choose(n, d) % BigInt(n) !== 0n); } return same(q, !yes || /^Each binomial/.test(L[1]) ? 1 : -1); }
  if (/has an inverse/.test(c)) { const yes = all.every((a) => !a || all.some((x) => (a * x) % n === 1)); return same(q, !yes || /divides both/.test(L[0]) ? 0 : /^So \$0\$/.test(L[2]) ? 2 : -1); }
  if (/ = \w\$ are \$0\$ and \$1\$/.test(c)) { const S = all.filter((x) => (x * x - x) % n === 0); if (S.length > 2) { const [e] = get(q.steps[0], /For \$\w = (\d+)\$/).map(N); assert.ok(S.includes(e) && e > 1); } return same(q, S.length > 2 ? 2 : /both primes/.test(L[1]) ? 1 : /one of them is \$0\$/.test(L[2]) ? 2 : -1); }
  const S = all.filter((x) => (x * x) % n === 0); if (S.length > 1) { const [e] = get(q.steps[0], /For \$\w = (\d+)\$/).map(N); assert.ok(S.includes(e) && e); } same(q, S.length > 1 ? 2 : /^A number/.test(L[1]) ? 1 : /any product/.test(L[2]) ? 2 : -1);
}), 220);

// The three uses of a definition are matters of wording: a move that delivers under arbitrary data proves, one that puts in what is at hand uses.
const PROVES = [/^let .* = .*f?.*, and work towards \$\w = \w\$$/, /^let \$\w \\ne \w\$, and work towards \$\w\(\w\) \\ne/, /^let \$\w \\in [A-Z]\$ be arbitrary, and find an? \$\\varepsilon/, /^name an? /, /be arbitrary, and work towards/, /^let \$\\varepsilon > 0\$ be arbitrary, and find an \$N/, /\\sim \w\$, and work towards/, /contradiction$/], USES = [/^from \$\w\((\w)\) = \w\((\w)\)\$ conclude \$\1 = \2\$/, /^from \$(\w) \\ne (\w)\$ conclude/, /at hand, take/, /^take an? /, /with some integer/, /^from \$\w \\in (\w)\$ conclude/, /^from \$\w \\notin (\w)\$ conclude \$\w \\notin/, /^from \$(\w) \\sim (\w)\$ and \$\2 \\sim (\w)\$ conclude \$\1 \\sim \3\$/];
each('given-or-to-be-shown', (q) => {
  const [d] = get(q.ask, /^Definition: (.*?)\. Which moves/), its = items(q); str(q, its.map((s) => {
    let m; if ((m = d.match(/^\$\w: (\w) \\to (\w)\$ is surjective$/)) && /arbitrary/.test(s)) { const [y, Y, x, X, a, b] = get(s, /^let \$(\w) \\in (\w)\$ be arbitrary, and find an? \$(\w) \\in (\w)\$ with \$\w\((\w)\) = (\w)\$$/); return Y === m[2] && X === m[1] && a === x && b === y ? 'P' : 'N'; }
    if ((m = d.match(/^\$(\w) \\mid (\w)\$/))) { const ok = s.includes(`$${m[2]} = ${m[1]}`), p = /^find/.test(s); return !ok || /arbitrary/.test(s) ? 'N' : p ? 'P' : 'G'; }
    if ((m = d.match(/^\$(\w) \\subseteq (\w)\$$/))) { const e = maths(s), a = `\\in ${m[1]}`, b = `\\in ${m[2]}`; if (/^find/.test(s)) return 'N'; if (/work towards/.test(s)) return e[0].endsWith(a) && e[1].endsWith(b) ? 'P' : 'N'; return (e[0].endsWith(a) && e[1].endsWith(b)) || (e[0].endsWith(`\\notin ${m[2]}`) && e[1].endsWith(`\\notin ${m[1]}`)) ? 'G' : 'N'; }
    if ((m = d.match(/^\$(\w)\$ and \$(\w)\$ are disjoint$/))) return /contradiction/.test(s) ? 'P' : /^from \$\w \\in \w\$ conclude \$\w \\notin/.test(s) ? 'G' : 'N';
    return PROVES.some((re) => re.test(s)) && !/^let \$(\w) = (\w)\$/.test(s) && !/^let \$N/.test(s) ? 'P' : USES.some((re) => re.test(s)) ? 'G' : 'N';
  }).join(''));
}, 300);

each('what-is-it-for', (q) => {
  const [m, s, b] = get(q.ask, /f\(x\) = (\d+)x ([+-]) (\d+)\$/), M = N(m), B = N(b) * (s === '-' ? -1 : 1), f = (x) => M * x + B, [c] = get(q.ask, /only of this: “(.*?)” Which/), e = maths(c);
  let want; if (/^Let \$[^$<]*= [^$]*\$\. Then .*, so \$\w = \w\$\.$/.test(c)) want = /injective/;
  else if (/^Let \$\w \\in \\mathbb\{R\}\$/.test(c)) { want = /surjective/; const [y] = get(e[0], /^(\w) /), x = rd(e[1].split(' = ')[1])({ [y]: 7 }); assert.ok(Math.abs(f(x) - 7) < 1e-9, c); }
  else if (/ < .*so \$.* < /.test(c)) want = /increasing/;
  else if (/varepsilon/.test(c)) { want = /continuous/; assert.equal(N(get(c, /varepsilon\}\{(\d+)\}/)[0]), M); }
  else if (/f\(0\)/.test(c)) { want = /addition/; assert.ok(N(e[0].split(' = ')[1]) === 2 * f(0) && N(e[1].split(' = ')[1]) === f(0) && f(0)); }
  else if (/any number/.test(c)) { want = /upper bound/; assert.ok(Math.abs(f(rd(e[1].split(' = ')[1])({ M: 50 })) - 51) < 1e-9, c); }
  else { want = /in place/; const [l, v] = get(e[1], /^(\d*)\w = (-?\d+)$/), x = N(v) / N(l || 1); assert.ok(Math.abs(f(x) - x) < 1e-9, c); }
  assert.equal(q.options.filter((o) => want.test(o)).length, 1); assert.match(q.options[q.right], want);
}, 200);

each('does-it-need-a-basis', (q) => {
  const v = get(q.ask, /\$v = \((-?\d+), (-?\d+)\)\$/).map(N), use = maths(q.ask).find((t) => t.startsWith('x \\mapsto')); for (const [i, p] of [[0, [1, 0]], [1, [0, 1]]]) assert.equal(rd(use.replace('x \\mapsto ', '').replace(/x_1/g, 'a').replace(/x_2/g, 'b'))({ a: p[0], b: p[1] }), v[i]);
  str(q, tf(items(q).map((s) => { const [[a, c], [b, d]] = maths(s).map((t) => get(t, /^\((.*), (.*)\)$/).map((x) => rd(x)({}))), solve = ([x, y]) => { const D = a * d - b * c; return [(x * d - b * y) / D, (a * y - c * x) / D]; }, V = solve(v); return [[1, 0], [0, 1], [2, -7]].every((w) => { const W = solve(w); return Math.abs(V[0] * W[0] + V[1] * W[1] - v[0] * w[0] - v[1] * w[1]) < 1e-9; }); })));
}, 200);
