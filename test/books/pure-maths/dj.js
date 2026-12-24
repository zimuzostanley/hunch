// Checks of the deeper pass, chapters 28 to 30. Quantifiers are tried over sample domains, functions are sampled for
// their worst change, definitions are tried on every small map, and types are given to a small proof search.
// Not checked by machine: which line of a proof in words is the broken one is compared with a second hand-made table.
import { assert, byTable, covered, each, get, items, kit, logic, mapsOf, only, prime, span, str, tf, tuples } from './dkit.js';
import { proofs, statement } from './model.js';

const R = String.raw, n0 = Number, digits = (s) => (s.match(/\d+/g) ?? []).map(n0);

// ---------- 28
each('swap-the-order', (q) => str(q, items(q).map((s) => {
  const [t, dom] = get(s, /^\$(.*)\$, (.*)$/), k = digits(s).at(-1) ?? 1, fin = dom.match(/from \$1\$ to \$(\d+)\$/), inD = fin ? (v) => Number.isInteger(v) && v >= 1 && v <= n0(fin[1]) : { 'real numbers': () => true, 'positive real numbers': (v) => v > 0, integers: Number.isInteger, 'positive integers': (v) => Number.isInteger(v) && v > 0 }[dom]; assert.ok(inD, dom);
  const xs = [...span(-60, 60), 0.5, -2.5, 0.1, 97.5].filter(inD), ok = t.includes('multiple of') ? null : kit.read(t.replace('\\mid', '\\mid')), mult = s.match(/^\$x \+ y\$ is a multiple of \$(\d+)\$/), P = mult ? (x, y) => (x + y) % n0(mult[1]) === 0 : (x, y) => (/\\mid/.test(t) ? (/^x/.test(t) ? (x ? y % x === 0 : y === 0) : y ? x % y === 0 : x === 0) : Boolean(ok({ x, y })) || (/ = /.test(t) && Math.abs(kit.read(t.split(' = ')[0])({ x, y }) - kit.read(t.split(' = ')[1])({ x, y })) < 1e-9));
  const reply = (x) => [x, -x, 0, 1, x + 1, x - 1, k - x, k / x, 1 / x, x / k, Math.sqrt(x), ...span(-3, 14)].filter((v) => Number.isFinite(v) && inD(v)), all = xs.every((x) => reply(x).some((y) => P(x, y))), one = span(-14, 14).concat([0.5]).filter(inD).some((y) => xs.every((x) => P(x, y))); assert.ok(!one || all, s); return one ? 'B' : all ? 'F' : 'N';
}).join('')), 90);
/** TeX with one letter x (and n) as a JavaScript function; sines included. */
const fnOf = (t) => { const js = t.replace(/\\frac\{((?:[^{}]|\{[^{}]*\})*)\}\{((?:[^{}]|\{[^{}]*\})*)\}/g, '(($1)/($2))').replace(/\\frac(\d)(\d)/g, '($1/$2)').replace(/\\sin\\frac|\\sin(\(\()/g, (m, a) => (a ? `S${a}` : 'S')).replace(/\\sin\s*(\d*[a-z]+)/g, 'S($1)').replace(/\\sin/g, 'S').replace(/\\sqrt\{(.*?)\}/g, 'Q($1)').replace(/\|x\|/g, 'A(x)').replace(/\^(\w)/g, '**$1').replace(/(\d|[xn)])(?=[xnSQA(])/g, '$1*').replace(/([xn])\*\*(\d|n)([xn])/g, '$1**$2*$3'); return new Function('S', 'Q', 'A', 'x', 'n', `return ${js}`).bind(null, Math.sin, Math.sqrt, Math.abs); };
const spots = (dom) => {
  if (dom === '\\mathbb{R}') return span(-70, 70).flatMap((k) => [10 ** (k / 10), -(10 ** (k / 10))]).concat(span(-40, 40).map((x) => x / 3));
  const [l, a, b, rr] = get(dom, /^([[(])(.*), (.*)([\])])$/), val = (s) => (/frac/.test(s) ? n0(s.match(/(\d)(\d)$/)[1]) / n0(s.match(/(\d)(\d)$/)[2]) : n0(s)), lo = val(a), up = b === '\\infty' ? Infinity : val(b), near = span(-70, up === Infinity ? 70 : 0).map((k) => 10 ** (k / 10));
  return [...(l === '[' ? [lo] : []), ...(rr === ']' ? [up] : []), ...near.map((d) => lo + d), ...near.map((d) => up - d), ...span(1, 99).map((k) => lo + ((up - lo) * k) / 100)].filter((x) => Number.isFinite(x) && x >= lo && x <= up && (l === '[' || x > lo) && (rr === ']' || x < up));
};
each('one-choice-for-all', (q, at) => str(q, items(q).map((s) => {
  const [t, dom] = get(s, /^\$(.*)\$ on \$(.*)\$$/), f = fnOf(t), X = spots(dom), hi = Math.max(...X); let worst = 0;
  if (at === 0) { const d = 1e-5; for (const x of X) for (const y of [x + d, x + d / 2, x + d / 7, x + d / 31]) if (y <= hi) { const v = Math.abs(f(x, 0) - f(y, 0)); assert.ok(!Number.isNaN(v), t); worst = Math.max(worst, v); } }
  else for (const x of X) { const v = Math.abs(f(x, 1e4) - f(x, 1e15)); assert.ok(!Number.isNaN(v), t); worst = Math.max(worst, v); }
  assert.ok(worst < 0.05 || worst > 0.3, `${t} on ${dom}: ${worst}`); return worst < 0.05 ? 'U' : 'P';
}).join('')), 90);
/** The numbers in the proofs about one choice, tried at many points. */
const tried = (q) => {
  const c = q.claim, all = q.lines.join(' '), pts = tuples([-7, -1.5, 0.3, 2, 11, 50], 2); let m;
  if ((m = c.match(/= (\d+)\w - \d+\$ is unif/))) { const d = digits(all.match(/\\varepsilon\/(\d+)\$/)[0])[0]; assert.equal(d, n0(m[1])); }
  if (/x\}\$ is unif|frac\{1\}/.test(c)) { const lo = digits(c).at(-1); for (const [a, b] of pts) { const x = lo + Math.abs(a), y = lo + Math.abs(b), k = digits(q.lines[0]).at(-1); assert.ok(Math.abs(1 / x - 1 / y) <= Math.abs(x - y) / k + 1e-12); } }
  if ((m = c.match(/= (\d*)\w\^2\$ is not unif/))) for (const d of [3, 1, 0.1, 0.001]) { const x = 1 / d, y = x + d / 2; assert.ok(Math.abs(x - y) < d && y * y - x * x > 1); }
};
each('prove-with-one-choice', (q) => { kit.checkOrder(q); assert.ok(q.needs); tried(q); if (/unif/.test(q.claim)) { const e = q.lines.findIndex((l) => l.includes('\\varepsilon')), d = q.lines.findIndex((l) => l.includes('\\delta')), x = q.lines.findIndex((l) => /\|\w - \w\| </.test(l)); assert.ok(e <= d && (x < 0 || d <= x), 'tolerance, then distance, then points'); } });
const uni = byTable([
  [/^If continuous functions/, [null, null, /^(?!For the same)/, null]],
  [/\^2\$ is uniformly/, [null, /^(?!.*serves every point)/, null]],
  [/^If every/, [null, null, /^(?!As .* arbitrary)/]],
  [/\d\w\$ is uniformly/, [null, null, null, (l) => /\\varepsilon\/\d+\$\.$/.test(l[1]), (l) => /^Let \$\\varepsilon > 0\$\.$/.test(l[0])]],
  [/\\to 0\$ uniformly/, [null, /^(?!Let \$N\$ be the largest)/, null]],
  [/not uniformly/, [null, /\\delta\/2/, / > 2/, (l) => /let any \$\\delta > 0\$ be proposed/.test(l[0])]],
]);
each('gaps-in-uniform-proofs', (q) => uni(q), 80);

// ---------- 29
const MAPS = span(1, 3).flatMap((n) => span(1, 3).flatMap((m) => mapsOf(n, m).map((f) => ({ f, X: span(0, n - 1), Y: span(0, m - 1), back: mapsOf(m, n) }))));
const IS = { injective: ({ f }) => new Set(f).size === f.length, surjective: ({ f, Y }) => Y.every((y) => f.includes(y)), constant: ({ f }) => f.every((v) => v === f[0]) }, two = (w, g) => w.X.every((x) => w.X.every((y) => g(x, y, w.f)));
const MEANS = [[/^if \$fx = fy\$, then \$x = y\$$/, (w) => two(w, (x, y, f) => f[x] !== f[y] || x === y)], [/^if \$x \\ne y\$, then \$fx \\ne fy\$$/, (w) => two(w, (x, y, f) => x === y || f[x] !== f[y])], [/^each \$b \\in B\$ has at most one \$x\$ with \$fx = b\$$/, (w) => w.Y.every((b) => w.f.filter((v) => v === b).length <= 1)], [/^no two different elements of \$A\$ have the same value$/, (w) => !w.X.some((x) => w.X.some((y) => x < y && w.f[x] === w.f[y]))], [/^some map \$g: B \\to A\$ has \$gfx = x\$ for all \$x\$$/, (w) => w.back.some((g) => w.X.every((x) => g[w.f[x]] === x))],
  [/^if \$x = y\$, then \$fx = fy\$$/, (w) => two(w, (x, y, f) => x !== y || f[x] === f[y])], [/^each \$x \\in A\$ has exactly one value \$fx\$$/, () => true], [/^if \$fx \\ne fy\$, then \$x \\ne y\$$/, (w) => two(w, (x, y, f) => f[x] === f[y] || x !== y)], [/^some \$x \\ne y\$ have \$fx \\ne fy\$$/, (w) => !two(w, (x, y, f) => x === y || f[x] === f[y])], [/^each \$b \\in B\$ has exactly one \$x\$ with \$fx = b\$$/, (w) => w.Y.every((b) => w.f.filter((v) => v === b).length === 1)], [/^some map \$g: B \\to A\$ has \$fgb = b\$ for all \$b\$$/, (w) => w.back.some((g) => w.Y.every((b) => w.f[g[b]] === b))],
  [/^each \$b \\in B\$ has at least one \$x\$ with \$fx = b\$$/, (w) => w.Y.every((b) => w.f.some((v) => v === b))], [/^\$fA = B\$$/, (w) => new Set(w.f).size === w.Y.length], [/^\$B \\subseteq fA\$$/, (w) => w.Y.every((b) => new Set(w.f).has(b))], [/^no \$b \\in B\$ has \$f\^\{-1\}\(\\\{b\\\}\) = \\emptyset\$$/, (w) => !w.Y.some((b) => !w.X.some((x) => w.f[x] === b))], [/^\$fA \\subseteq B\$$/, (w) => w.f.every((v) => w.Y.includes(v))], [/^each \$x \\in A\$ has some \$b \\in B\$ with \$fx = b\$$/, (w) => w.X.every((x) => w.Y.includes(w.f[x]))], [/^\$f\^\{-1\}\(B\) = A\$$/, (w) => w.X.every((x) => w.Y.includes(w.f[x]))], [/^some \$b \\in B\$ has at least one \$x\$ with \$fx = b\$$/, (w) => w.Y.some((b) => w.f.includes(b))],
  [/^\$fx = fy\$ for all \$x\$ and \$y\$$/, (w) => two(w, (x, y, f) => f[x] === f[y])], [/^some \$b \\in B\$ has \$fx = b\$ for all \$x\$$/, (w) => w.Y.some((b) => w.f.every((v) => v === b))], [/^\$fA\$ has exactly one element$/, (w) => new Set(w.f).size === 1], [/^no \$x\$ and \$y\$ have \$fx \\ne fy\$$/, (w) => !w.X.some((x) => w.X.some((y) => w.f[x] !== w.f[y]))], [/^for all \$x\$ some \$b \\in B\$ has \$fx = b\$$/, (w) => w.X.every((x) => w.Y.some((b) => w.f[x] === b))], [/^some \$x \\ne y\$ have \$fx = fy\$$/, (w) => w.X.some((x) => w.X.some((y) => x !== y && w.f[x] === w.f[y]))], [/^\$B\$ has exactly one element$/, (w) => w.Y.length === 1]];
each('same-definition', (q) => {
  const [A, B, f, , , p] = get(q.ask, /^\$(\w)\$ and \$(\w)\$ are sets with at least one element, and \$(\w): (\w) \\to (\w)\$\. .* is (\w+)\? /), its = items(q);
  const low = its.map((s) => s.split('$').map((t, i) => { if (i % 2 === 0) return t; return t.replace(/\\[a-z]+/g, (c) => ({ '\\to': '→', '\\in': '∈', '\\ne': '≠', '\\subseteq': '⊆', '\\emptyset': '∅' })[c] ?? c); }).join('$'));
  const names = {}; low.forEach((s) => { const e = s.match(new RegExp(`(\\w) ∈ ${B}\\$`)); if (e) names.b = e[1]; }); low.forEach((s) => { const e = s.match(/for all \$(\w)\$\.?$/); if (e && s.includes(`(${e[1]})) = ${e[1]}`) && s.includes(`${f}(g`)) names.b = e[1]; }); const rest = [...new Set(low.join('').split('$').filter((_, i) => i % 2).join(' ').match(/[a-z]/g) ?? [])].filter((c) => c !== f && c !== 'g' && c !== names.b);
  str(q, tf(low.map((s) => { const xs = [...new Set(s.split('$').filter((_, i) => i % 2).join(' ').match(/[a-z]/g) ?? [])].filter((c) => rest.includes(c)); assert.ok(xs.length <= 2, s); const M = { [A]: 'A', [B]: 'B', [f]: 'f', g: 'g', [names.b]: 'b', [xs[0]]: 'x', [xs[1]]: 'y' };
    let c = s.split('$').map((t, i) => (i % 2 ? t.replace(/[a-zA-Z]/g, (l) => M[l] ?? l) : t)).join('$').replace(/→/g, '\\to').replace(/∈/g, '\\in').replace(/≠/g, '\\ne').replace(/⊆/g, '\\subseteq').replace(/∅/g, '\\emptyset'); c = c.replace(/([fg])\(([fg])\((\w)\)\)/g, '$1$2$3').replace(/([fg])\((\w)\)/g, '$1$2'); const h = MEANS.filter(([re]) => re.test(c)); assert.equal(h.length, 1, `${c} | ${s}`); return MAPS.every((w) => h[0][1](w) === IS[p](w)); })));
}, 90);
each('drop-one-axiom', (q) => {
  const [kind, out] = get(q.ask, /every property of an? (.*) except that it is not (\w+)\?$/), X = get(q.ask, /^On \$\\\{(.*?)\\\}\$/)[0].split(', ').join(''), up = [X[0] + X[1], X[0] + X[2], X[1] + X[2]], self = [...X].map((c) => c + c), T = { reflexive: (h) => [...X].every((a) => h(a + a)), symmetric: (h) => [...X].every((a) => [...X].every((b) => h(a + b) === h(b + a))), antisymmetric: (h) => !up.some((p) => h(p) && h(p[1] + p[0])), transitive: (h) => tuples([...X], 3).every(([a, b, c]) => !h(a + b) || !h(b + c) || h(a + c)), total: (h) => [...self, ...up].every((p) => h(p) || h(p[1] + p[0])) }, need = { 'equivalence relation': ['reflexive', 'symmetric', 'transitive'], 'partial order': ['reflexive', 'antisymmetric', 'transitive'], 'total order': ['total', 'antisymmetric', 'transitive'] }[kind]; assert.ok(need.includes(out));
  only(q, (o) => { const S = o.slice(1, -1).split(', '), h = (p) => S.includes(p); return need.every((k) => T[k](h) === (k !== out)); });
});
const rels = (ok) => span(0, 511).map((b) => (i, j) => Boolean((b >> (3 * i + j)) & 1)).filter(ok), all3 = tuples([0, 1, 2], 3), symm = (h) => all3.every(([a, b]) => h(a, b) === h(b, a)), trans = (h) => all3.every(([a, b, c]) => !h(a, b) || !h(b, c) || h(a, c));
const half = span(-9, 9).map((x) => x / 2 + 0.25), dist = (min) => { const out = []; for (const [a, b, c] of tuples(span(min, 4), 3)) { const d = [[0, a, b], [a, 0, c], [b, c, 0]]; if (all3.every(([x, y, z]) => d[x][z] <= d[x][y] + d[y][z])) out.push(d); } return out; };
const withD = (t, env) => statement(t.replace(/(?<![a-zA-Z\\])d\((\w), (\w)\)/g, (_, a, b) => `(${env.dd[env[a]][env[b]]})`), env);
const magma = span(0, 400).map((i) => { let s = i * 7919 + 13; return tuples([0, 1, 2], 2).map(() => (s = (s * 1103515245 + 12345) % 2147483648) % 3); }).map((t) => (a, b) => t[3 * a + b]);
proofs('prove-from-definitions', [
  { claim: R`$f(x) = \frac{#x + #}{x - #}$ is injective on $\mathbb{R} \setminus \{#\}$.`, models: () => half.map((x) => ({ x, more: {} })), el: half, ev: (t, env, m) => { const u = t.replace(new RegExp(`${m.f}\\(${m.x}\\)`, 'g'), '1'); if (/^[a-z]\(\w\) = [a-z]\(\w\)$/.test(t)) { const y = t.match(/\((\w)\)$/)[1]; return env[y] === env[m.x]; } if (/^\w\(/.test(t)) return true; return statement(u, env); } },
  { claim: R`Let $\sim$ be an equivalence relation. If $[a]$ and $[b]$ share an element $c$, then $[b] \subseteq [a]$.`, models: () => rels((h) => symm(h) && trans(h) && [0, 1, 2].every((x) => h(x, x))).flatMap((rel) => all3.filter(([a, b, c]) => rel(a, c) && rel(b, c)).map(([a, b, c]) => ({ a, b, c, more: { rel } }))), el: [0, 1, 2], ev: (t, env) => { const m = t.match(/^(\w) \\in \[(\w)\]$/); return m ? env.rel(env[m[2]], env[m[1]]) : statement(t, env); } },
  { claim: R`If $d(x, x) = 0$, $d(x, y) = d(y, x)$ and the triangle inequality hold, then $d(x, y) \ge 0$ for all $x$ and $y$.`, models: () => dist(-3).flatMap((dd) => tuples([0, 1, 2], 2).map(([x, y]) => ({ x, y, more: { dd, d: 0 } }))), el: [], ev: withD },
  { claim: R`In a metric space, $d(x, z) - d(y, z) \le d(x, y)$ and $d(y, z) - d(x, z) \le d(x, y)$.`, models: () => dist(0).flatMap((dd) => all3.map(([x, y, z]) => ({ x, y, z, more: { dd, d: 0 } }))), el: [], ev: withD },
  { claim: R`Let $\sim$ be symmetric and transitive, and let every $x$ be related to at least one element. Then $\sim$ is reflexive.`, models: () => rels((h) => symm(h) && trans(h) && [0, 1, 2].every((x) => [0, 1, 2].some((y) => h(x, y)))).flatMap((rel) => [0, 1, 2].map((x) => ({ x, more: { rel } }))), el: [0, 1, 2] },
  { claim: R`In a set $G$ with a product, let $u$ satisfy $ux = x$ for all $x$, and let $v$ satisfy $xv = x$ for all $x$. Then $u = v$.`, models: () => { const all = magma.flatMap((g) => { const h = (a, b) => (a === 0 ? b : b === 0 ? a : g(a, b)); return tuples([0, 1, 2], 2).filter(([u, v]) => [0, 1, 2].every((x) => h(u, x) === x && h(x, v) === x)).map(([u, v]) => ({ u, v, x: 0, more: { h } })); }); assert.ok(all.length); return all; }, el: [], ev: (t, env, m) => (t.startsWith(`${m.x} =`) ? undefined : statement(t.replace(new RegExp(`${m.u}${m.v}`, 'g'), String(env.h(env[m.u], env[m.v]))), env)) },
], { n: 90 });
const defs = byTable([
  [/^A relation/, [/^(?!.*take some)/, null, null]],
  [/\^2 - .* is injective/, [/^(?!.*what injective means)/, null, null]],
  [/\d\w - \d+\$ is injective/, [/with \$\w\(\w\) = \w\(\w\)\$/, /so \$(\d+)\w = \1\w\$\.$/, /\$\d+ \\ne 0/, /^So equal values/]],
  [/^On .* let/, [null, null, /^(?!Joining)/, null]],
  [/^Euclid/, [null, /^(?!Let \$\w\$ be a point where)/, null, null]],
  [/is a metric/, [null, null, /^(?!.*squaring gives)/, null]],
]);
each('gaps-in-definitions', (q) => { defs(q); let m; if ((m = q.claim.match(/mean \$\|\w - \w\| \\le (\d+)\$/))) assert.ok(q.steps.join(' ').includes(`${2 * m[1]}`)); }, 80);

// ---------- 30
each('cases-that-cover', (q) => str(q, tf(items(q).map((s) => {
  const [what, cases] = get(s, /^(.*?); (.*)$/), L = cases.split(/, (?=\$|both)/), H = span(-140, 140).map((x) => x / 4), Z = span(-60, 60), th = (t, env) => Boolean(kit.read(t)(env));
  if (/^\$\w, \w\$|\$m, n\$/.test(what)) { const D = /integers/.test(what) ? tuples(span(-3, 3), 2) : tuples(span(-6, 6).map((x) => x / 2), 2), [a, b] = get(what, /^\$(\w), (\w)\$/), cond = what.match(/, \$(.*)\$$/)?.[1]; return D.map(([x, y]) => ({ [a]: x, [b]: y })).filter((e) => !cond || th(cond, e)).every((e) => L.some((c) => { const m = c.match(/^\$(\w)\$ even$/); if (m) return e[m[1]] % 2 === 0; if (/^both /.test(c)) return [e[a], e[b]].every({ 'both even': (v) => v % 2 === 0, 'both odd': (v) => v % 2 !== 0, 'both positive': (v) => v > 0, 'both negative': (v) => v < 0 }[c]); return th(c.slice(1, -1), e); })); }
  const [l] = get(what, /^\$(\w)/), lo = what.match(/> (\d+)\$ prime/), D = /real/.test(what) ? H : /prime/.test(what) ? span(2, 200).filter((p) => prime(p) && p > (lo ? n0(lo[1]) : 0)) : Z; return D.every((v) => L.some((c) => { const t = c.slice(1, -1), m = t.match(/^(?:\w = )?(\d+)k(?: \+ (\d+))?$/); return m ? (v - n0(m[2] ?? 0)) % n0(m[1]) === 0 : th(t, { [l]: v }); }));
}))), 120);
const scope = byTable([
  [/is even for every integer/, [/= 2\w\(/, null, /^(?!.*in both cases)/, null]],
  [/\\subseteq/, [/any element/, /^As \$S/, null].map((re, i) => (i === 2 ? null : re))],
  [/^\$\\sum/, [/= \d+\\sum/, null, null]],
  [/^Some real/, [null, null, /^(?!.*arbitrary)/]],
  [/\^2 \\ge 0/, [null, / > 0\$\.$/, /^One/]],
  [/\\mid \w\$, then/, [/an integer/, null, null]],
]);
each('letters-out-of-scope', (q) => {
  // the claims whose lines quote letters are read out below; the rest go by the table
  let m; const L = q.lines;
  if ((m = q.claim.match(/^Let \$(\w) \\in (\w)\$ and \$\2 \\subseteq (\w)\$/))) { const [, c, S, T] = m, at = new RegExp(`any element of \\$${S}\\$`).test(L[0]) && !L[0].includes(`$${c}$`) ? (L[1].startsWith(`As $${S} \\subseteq ${T}$`) ? -1 : 1) : 0; assert.equal(q.bad, at); return; }
  if ((m = q.claim.match(/^\$\\sum_\{(\w)=1\}\^\{(\w)\} (\d+)\w = (\d+)/))) { const [, i, n, c, half] = m, val = L[2].match(/= (\d+)\w/)[1], at = !L[0].includes(`= ${c}\\sum`) ? 0 : L[1].includes(`frac{${i}(`) ? 1 : val !== half || n0(c) !== 2 * n0(half) ? 2 : -1; assert.ok(L[1].includes(at === 1 ? i : `frac{${n}(`)); assert.equal(q.bad, at, L.join('\n')); return; }
  if ((m = q.claim.match(/^If \$(\d+) \\mid (\w)\$, then \$(\d+) \\mid/))) { const [, p, n, pp] = m; assert.equal(n0(pp), p * p); const k = L[0].match(new RegExp(`= ${p}(\\w)`))[1], at = /for every/.test(L[0]) ? 0 : !L[1].includes(`= ${pp}${k}^2`) ? 1 : !L[2].includes(`$${k}^2$`) ? 2 : -1; assert.ok(k !== n); assert.equal(q.bad, at, L.join('\n')); return; }
  if (/is even for every integer/.test(q.claim)) { const [n] = get(q.claim, /^\$(\w)/), k = get(L[0], /= 2(\w)\$, so/)[0], v = L[0].match(/\) = (.*)\$ is even/)[1], okV = [1, 2, 3].every((x) => kit.read(v)({ [k]: x, [n]: 2 * x }) === 2 * x * (2 * x + 1)), at = !okV ? 0 : L[2].split('$').some((t, i) => i % 2 && t.includes(k)) ? 2 : -1; assert.equal(q.bad, at, L.join('\n')); return; }
  scope(q);
}, 90);
each('proofs-by-lemmas', (q) => {
  kit.checkOrder(q); assert.ok(q.needs); let m; const L = q.lines;
  if ((m = q.claim.match(/multiple of \$(\d+)\$ and of \$(\d+)\$, then it is a multiple of \$(\d+)\$/))) { const [p, k, pk] = m.slice(1).map(n0); assert.equal(p * k, pk); for (const t of [1, 3, 5]) { const M = pk * t, a = M / p, b = M / k, names = L[0].match(/integers \$(\w)\$ and \$(\w)\$/), [f] = get(L[2], new RegExp(`(${pk}\\(.*\\))\\$\\.$`)); assert.equal(kit.read(f)({ [names[1]]: a, [names[2]]: b }), M, f); const [w, x] = get(L[1], /= (\d+)\w - (\d+)\w\$/).map(n0); assert.equal(w - x, 1); assert.equal(w % p, 0); assert.ok(x % k === 0); } }
  if (/n\^5/.test(q.claim.replace(/\w\^5/, 'n^5')) && /30/.test(q.claim)) for (const n of span(-9, 40)) { assert.ok((n ** 5 - n) % 30 === 0); assert.ok((n - 1) * n * (n + 1) * (n * n + 1) === n ** 5 - n); assert.ok([n - 1, n, n + 1].some((x) => x % 5 === 0) || (n * n + 1) % 5 === 0); }
  if ((m = q.claim.match(/^\$(\w)\^3 \+ (\d+)\w\$ is a multiple of \$6\$/))) { const f = kit.read(get(L[1], /= (.*)\$, with/)[0]); for (const n of span(2, 30)) { const v = n ** 3 + m[2] * n; assert.ok(v % 6 === 0); assert.equal(f({ [m[1]]: n }), v); } }
  if (/irrational numbers/.test(q.claim)) { const [s, tt, t] = get(L.join(' '), /sqrt\{(\d+)\}.*log_\{\d+\} (\d+)\$.*= (\d+)\$, an integer/).map(n0); assert.ok(Math.abs(Math.sqrt(s) ** (Math.log(tt) / Math.log(s)) - t) < 1e-9); assert.ok(prime(t) && t !== s && !Number.isInteger(Math.sqrt(s))); for (let a = 1; a < 25; a++) for (let b = 1; b < 25; b++) assert.ok(Math.abs(a * Math.log(s) - b * Math.log(tt)) > 1e-6); }
  if ((m = q.claim.match(/^If \$\w\^2\$ is a multiple of \$(\d+)\$/))) { const p = n0(m[1]); assert.ok(prime(p)); const [n, k, e] = get(L[3], /^With \$(\w) = \d+(\w)\$ the sum is \$.* = (\d+\(.*\))\$, a multiple/); for (const x of [1, 2, 5]) assert.equal(kit.read(e)({ [k]: x }), (p * x) ** 2 + p * p * x, n); }
}, 90);
/** Is there a program? Proof search for the logic of functions, pairs and tagged choices (Dyckhoff's rules, which always end). */
const parseType = (src) => { const T = src.match(/\\to|\\times|[A-Z()+]/g); let i = 0; const atom = () => { if (T[i] === '(') { i++; const v = arrow(); assert.equal(T[i++], ')'); return v; } assert.match(T[i], /[A-Z]/); return T[i++]; }, prod = () => { let v = atom(); while (T[i] === '\\times') { i++; v = ['*', v, atom()]; } return v; }, plus = () => { let v = prod(); while (T[i] === '+') { i++; v = ['+', v, prod()]; } return v; }, arrow = () => { const v = plus(); if (T[i] !== '\\to') return v; i++; return ['>', v, arrow()]; }, v = arrow(); assert.equal(i, T.length, src); return v; };
const key = JSON.stringify, provable = (G, C) => {
  const rest = (i) => G.filter((_, j) => j !== i); if (G.some((g) => key(g) === key(C) && typeof g === 'string')) return true;
  for (const [i, g] of G.entries()) { if (g[0] === '*') return provable([...rest(i), g[1], g[2]], C); if (g[0] === '+') return provable([...rest(i), g[1]], C) && provable([...rest(i), g[2]], C); if (g[0] === '>') { const [, a, b] = g; if (typeof a === 'string') { if (G.includes(a)) return provable([...rest(i), b], C); } else if (a[0] === '*') return provable([...rest(i), ['>', a[1], ['>', a[2], b]]], C); else if (a[0] === '+') return provable([...rest(i), ['>', a[1], b], ['>', a[2], b]], C); } }
  if (C[0] === '>') return provable([...G, C[1]], C[2]); if (C[0] === '*') return provable(G, C[1]) && provable(G, C[2]); if (C[0] === '+' && (provable(G, C[1]) || provable(G, C[2]))) return true;
  return G.some((g, i) => g[0] === '>' && g[1][0] === '>' && provable([...rest(i), ['>', g[1][2], g[2]]], g[1]) && provable([...rest(i), g[2]], C));
};
const classical = (t, e) => (typeof t === 'string' ? e[t] : t[0] === '*' ? classical(t[1], e) && classical(t[2], e) : t[0] === '+' ? classical(t[1], e) || classical(t[2], e) : !classical(t[1], e) || classical(t[2], e));
each('proofs-as-programs', (q, at) => str(q, items(q).map((s) => { const t = parseType(s.slice(1, -1)), V = [...new Set(s.match(/[A-Z]/g))], always = tuples([true, false], V.length).every((v) => classical(t, Object.fromEntries(V.map((x, i) => [x, v[i]])))), p = provable([], t); assert.ok(always || !p); return at === 0 ? (p ? 'T' : 'F') : p ? 'Y' : always ? 'K' : 'N'; }).join('')), 90);
void logic; covered(28, 30);
