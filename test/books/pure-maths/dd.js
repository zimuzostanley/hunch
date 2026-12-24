// Checks of the deeper pass, chapters 10 to 12. Proofs are tried in small models by ./model.js; laws are tried on every
// choice of small sets. Not checked by machine: the wording of steps and reasons, and purely verbal last lines.
import { assert, covered, each, get, items, maths, only, span, str, tf } from './dkit.js';
import { S, els, evalSet, fnsBetween, laws, power, proofs, subsetsOf } from './model.js';

const R = String.raw, U2 = [0, 1], U3 = [0, 1, 2], sub3 = subsetsOf(U3), sub2 = subsetsOf(U2);
const sets = (names, subs = sub3) => names.reduce((a, l) => a.flatMap((e) => subs.map((s) => ({ ...e, [l]: s }))), [{ U: S(U3) }]);
const when = (names, given, subs) => () => sets(names, subs).filter((e) => given.every((g) => evalSet(g, e)));

// ---------- 10
const roster = (t) => { const m = t.match(/^\\\{(\w) \\in \\mathbb\{Z\} : (\d+) \\mid \1 \\text\{ and \} (.*)\\\}$|^\\\{(\w) \\in \\mathbb\{Z\} : (.*)\\\}$/); if (!m) return evalSet(t, {}); const d = Number(m[2] ?? 1), [lo, l, , h, hi] = get(m[3] ?? m[5], /^(-?\d+) (<|\\le) (\w) (<|\\le) (-?\d+)$/); return S(span(-60, 60).filter((n) => n % d === 0 && (l === '<' ? n > lo : n >= Number(lo)) && (h === '<' ? n < hi : n <= Number(hi)))); };
const neg = (t) => t.replace(/-(\d+)/g, '9$1'); // the set reader has no minus sign: -4 is read as 94, consistently
each('equal-sets', (q) => { const main = get(q.ask, /are the set \$(.*?)\$\?/)[0], T = evalSet(neg(main), {}); str(q, tf(items(q).map((s) => { const t = maths(s)[0]; if (/mathbb/.test(t)) { const want = roster(t); return els(T).length === els(want).length && els(want).every((v) => T.m.has(v < 0 ? `9${-v}` : String(v))); } return evalSet(neg(t), {}).k === T.k; }))); });
each('power-set-statements', (q) => { const A = evalSet(get(q.ask, /^Let \$A = (.*?)\$\. Which/)[0], {}); str(q, tf(items(q).map((s) => evalSet(maths(s)[0], { A })))); });
laws('laws-for-all-sets', (names) => sets(names, names.length > 3 ? sub2 : sub3));
const table10 = [
  { claim: R`For all sets $A$ and $B$, $A \cap B \subseteq A \setminus (A \setminus B)$.`, models: () => sets(['A', 'B']), el: U3 },
  { claim: R`For all sets $A$ and $B$, $A \setminus (A \setminus B) \subseteq A \cap B$.`, models: () => sets(['A', 'B']), el: U3 },
  { claim: R`For all sets $A$, $B$ and $C$, $A \setminus (B \cup C) \subseteq (A \setminus B) \cap (A \setminus C)$.`, models: () => sets(['A', 'B', 'C']), el: U3 },
  { claim: R`For all sets $A$, $B$ and $C$, $A \cap (B \setminus C) \subseteq (A \cap B) \setminus C$.`, models: () => sets(['A', 'B', 'C']), el: U3 },
  { claim: R`If $A \cup B = B$, then $A \subseteq B$.`, models: when(['A', 'B'], [R`A \cup B = B`]), el: U3 },
  { claim: R`If $A \setminus B = \emptyset$, then $A \subseteq B$.`, models: when(['A', 'B'], [R`A \setminus B = \emptyset`]), el: U3 },
  { claim: R`If $A \subseteq B$, then $\mathcal P(A) \subseteq \mathcal P(B)$.`, models: when(['A', 'B'], [R`A \subseteq B`]), el: U3 },
  { claim: R`If $\mathcal P(A) \subseteq \mathcal P(B)$, then $A \subseteq B$.`, models: when(['A', 'B'], [R`\mathcal P(A) \subseteq \mathcal P(B)`]), el: U3 },
  { claim: R`For all sets $A$ and $B$, $\mathcal P(A) \cup \mathcal P(B) \subseteq \mathcal P(A \cup B)$.`, models: () => sets(['A', 'B']), el: U3 },
  { claim: R`For all sets, $(A \times B) \cap (C \times D) \subseteq (A \cap C) \times (B \cap D)$.`, models: () => sets(['A', 'B', 'C', 'D'], sub2), el: U2 },
  { claim: R`If $A \cap C = B \cap C$ and $A \cup C = B \cup C$, then $A \subseteq B$.`, models: when(['A', 'B', 'C'], [R`A \cap C = B \cap C`, R`A \cup C = B \cup C`]), el: U3 },
  { claim: R`If $C \ne \emptyset$ and $A \times C \subseteq B \times C$, then $A \subseteq B$.`, models: when(['A', 'B', 'C'], [R`C \ne \emptyset`, R`A \times C \subseteq B \times C`]), el: U3 },
];
proofs('double-containment', table10);
// A function into the power set, with the diagonal set (or its opposite), and the bare rule for Russell's set.
const diagonal = (inside) => () => fnsBetween(U2, sub2).flatMap((f) => [{ A: S(U2), f, D: S(U2.filter((x) => inside === f.at.get(String(x)).m.has(String(x)))) }]);
const words = (id) => each(id, (q, at) => {
  if (!at) { const n = Number(get(q.ask, /from \$1\$ to \$(\d)\$/)[0]), M = maths(q.ask).filter((t) => /_\d = /.test(t)).map((t) => evalSet(t.split(' = ')[1], {})); assert.equal(M.length, n); return str(q, span(1, n).filter((i) => !M[i - 1].m.has(String(i))).join('')); }
  // work out by cases what each line should say: rule(d) is the condition for being in the set
  const L = q.lines, russell = /^For every set/.test(q.claim), plain = !russell && / : (\w) \\in \w\(\1\)\\\}/.test(q.claim), s = russell ? get(q.claim, /the set \$(\w) = /)[0] : get(q.claim, /and \$(\w) = /)[0];
  if (russell) { const A = get(q.claim, /every set \$(\w)\$/)[0], ok = [true, L[1].endsWith(`gives $${s} \\notin ${s}$.`), L[2].includes(`because $${s} \\in ${A}$ as well`), true]; return assert.equal(q.bad, ok.indexOf(false)); }
  const d = get(L[0], /some \$(\w) \\in/)[0], f = get(q.claim, /Let \$(\w):/)[0], In = `$${d} \\in ${s}$`, Out = `$${d} \\notin ${s}$`, inf = `$${d} \\in ${f}(${d})$`, outf = `$${d} \\notin ${f}(${d})$`;
  const ok = [true, L[1].includes(`If ${In}`) && L[1].endsWith(plain ? `${inf}, that is ${In}.` : `${outf}, that is ${Out}.`), L[2].includes(`If ${Out}`) && L[2].endsWith(plain ? `${outf}, that is ${Out}.` : `${inf}, that is ${In}.`), !plain || !/contradicts itself/.test(L[3])];
  assert.equal(q.bad, ok.indexOf(false), L.join('\n'));
  // the claim itself, on every function from a two-element set to its power set
  const hit = diagonal(plain)().some((e) => [...e.f.at.values()].some((v) => v.k === e.D.k)); assert.equal(hit, plain);
});
words('self-membership');

// ---------- 11
each('break-a-set-claim', (q) => { const claim = get(q.ask, /^"For all sets, \$(.*)\$\."/)[0]; only(q, (o) => !evalSet(claim, Object.fromEntries(o.split('$, $').map((p) => { const [, l, t] = p.replace(/\$/g, '').match(/^(\w) = (.*)$/); return [l, evalSet(t, {})]; })))); });
proofs('one-way-steps', [
  { claim: R`For all sets $A$ and $B$, $\mathcal P(A \cup B) \subseteq \mathcal P(A) \cup \mathcal P(B)$.`, models: () => sets(['A', 'B']), el: U3 },
  { claim: R`If $A \times C = B \times C$, then $A \subseteq B$.`, models: when(['A', 'B', 'C'], [R`A \times C = B \times C`]), el: U3 },
  { claim: R`If $A \cup C = B \cup C$, then $A \subseteq B$.`, models: when(['A', 'B', 'C'], [R`A \cup C = B \cup C`]), el: U3 },
  { claim: R`If $A \subseteq B \cup C$ and $A \cap C = \emptyset$, then $A \subseteq B$.`, models: when(['A', 'B', 'C'], [R`A \subseteq B \cup C`, R`A \cap C = \emptyset`]), el: U3 },
  { claim: R`For all sets $A$ and $B$, if $A \cup B = A \cap B$, then $A \subseteq B$.`, models: when(['A', 'B'], [R`A \cup B = A \cap B`]), el: U3 },
  { claim: R`If $\mathcal P(A) = \mathcal P(B)$, then $A \subseteq B$.`, models: when(['A', 'B'], [R`\mathcal P(A) = \mathcal P(B)`]), el: U3 },
  { claim: R`For all sets, $A \setminus (B \cap C) \subseteq (A \setminus B) \cup (A \setminus C)$.`, models: () => sets(['A', 'B', 'C']), el: U3 },
]);

// ---------- 12
import { kit } from './dkit.js';
const reals = [...span(-60, 60).map((n) => n / 4), ...span(2, 40).flatMap((n) => [Math.sqrt(n), -Math.sqrt(n), Math.cbrt(n)])], isInt = (v) => Math.abs(v - Math.round(v)) < 1e-9;
const kindOf = (s) => {
  const [, dom, cod] = get(s, /\$(\w): (.*?) \\to (.*?)\$,/), rule = get(s, /, (\$.*)$/)[0], ints = /Z/.test(dom), lo = cod.match(/^\[(\d+), /)?.[1], okOut = (v) => Number.isFinite(v) && (!/Z/.test(cod) || isInt(v)) && (lo === undefined || v >= lo - 1e-9);
  const rel = rule.match(/= y\$ where \$y\^(\d) = (\d*)(\w)\$/); if (rel) { const c = Number(rel[2] || 1), X = /0, \\infty/.test(dom) ? reals.filter((x) => x >= 0) : reals, sizes = X.map((x) => (rel[1] === '2' ? (c * x < 0 ? 0 : x === 0 ? 1 : 2) : 1)); return sizes.includes(0) ? 'M' : sizes.includes(2) ? 'S' : 'F'; }
  const fr = rule.match(/\(\\frac\{p\}\{q\}\) = (.*)\$$/); if (fr) { const f = kit.read(fr[1], ''); for (const [p, q] of kit.tuples(span(1, 5), 2)) for (const k of [1, 2, -3]) { const a = f({ p, q }), b = f({ p: k * p, q: k * q }); if (!okOut(a)) return 'M'; if (!kit.near(a, b)) return 'S'; } return 'F'; }
  const [, x, body] = rule.match(/^\$\w\((\w)\) = (.*)\$$/), f = kit.read(body, ''); return (ints ? span(-30, 30) : reals).every((v) => okOut(f({ [x]: v }))) ? 'F' : 'M';
};
each('is-it-a-function', (q) => str(q, items(q).map(kindOf).join('')));
each('equal-functions', (q) => str(q, tf(items(q).map((s) => {
  const [f, F, g, G] = (s.match(/^\$f\(x\) = (.*?)\$ on \$(.*?)\$ and \$g\(x\) = (.*?)\$ on \$(.*?)\$$/) ?? (([, a, b, d]) => [0, a, d, b, d])(s.match(/^\$f\(x\) = (.*?)\$ and \$g\(x\) = (.*?)\$, both on \$(.*?)\$$/))).slice(1);
  if (F !== G) return false; const D = F.startsWith('\\{') ? kit.ints(F) : F.startsWith('[') ? reals.filter((x) => x >= Number(get(F, /^\[(\d+)/)[0])) : reals.filter((x) => !(F.includes('setminus') && x === Number(get(F, /\\\{(\d+)\\\}/)[0]))); return D.every((x) => kit.near(kit.read(f, '')({ x }), kit.read(g, '')({ x })));
}))));
each('rules-on-fractions', (q) => {
  const [P, Q, rule] = get(q.ask, /\(\\frac\{(\w)\}\{(\w)\}\) = (.*)\$, for whole/), f0 = kit.read(rule, ''), f = ({ p, q: s }) => f0({ [P]: p, [Q]: s }), ok = kit.tuples(span(1, 6), 2).every(([p, s]) => [2, 3, 5].every((k) => kit.near(f({ p, q: s }), f({ p: k * p, q: k * s }))));
  only(q, (o) => { if (/^It is well defined/.test(o)) return ok; const m = o.match(/the inputs \$\\frac\{(\d+)\}\{(\d+)\}\$ and \$\\frac\{(\d+)\}\{(\d+)\}\$ give \$(.*)\$ and \$(.*)\$/); if (!m) return false; const [a, b, c, d] = m.slice(1, 5).map(Number), v = [f({ p: a, q: b }), f({ p: c, q: d })]; assert.ok(kit.near(v[0], kit.read(m[5])({})) && kit.near(v[1], kit.read(m[6])({}))); return a * d === b * c && !kit.near(...v); });
});
each('prove-the-image', (q) => {
  kit.checkOrder(q); const [, f, x, body] = q.claim.match(/\$(\w)\((\w)\) = (.*?)\$, (?:reaches|never)/), F = kit.read(body, ''), L = q.lines, stmts = (l) => maths(l).filter((t) => /=|\\ne|\\ge/.test(t) && !new RegExp(`^${f}\\(`).test(t));
  if (/never/.test(q.claim)) { const v = Number(get(q.claim, /value \$(\d+)\$/)[0]); for (const t of span(-40, 40)) { const y = F({ [x]: t + 0.5 }); if (Number.isFinite(y)) assert.ok(!kit.near(y, v)); } const [l, r] = get(L[2], /leaves \$(-?\d+) = (-?\d+)\$/).map(Number); assert.notEqual(l, r); const [e, g] = get(L[1], /gives \$([^$]*) = ([^$]*)\$\.$/).map((t) => kit.read(t, '')); assert.ok(kit.near(e({ [x]: 0 }), l) && kit.near(g({ [x]: 0 }), r)); return; }
  const cond = get(q.claim, /reaches every \$(.*)\$\.$/)[0], y = cond[0], def = kit.read(get(L[1], new RegExp(`define \\$${x} = (.*)\\$\\.$`))[0], '');
  for (const v of [-7.5, -2, 0, 1.25, 3.5, 9.75, 12, 20.5]) { if (!kit.read(cond)({ [y]: v })) continue; const env = { [y]: v }; env[x] = def(env); assert.ok(kit.near(F(env), v), `${q.claim} at ${v}`); for (const l of L) for (const t of stmts(l)) assert.ok(kit.read(t, '')(env), `${t} in ${l}`); }
});
covered(10, 12);
void power;
