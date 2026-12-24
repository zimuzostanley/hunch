// Checks for the second-pass skills of chapter 33: machines run again, tours and covers found by trying everything.
import assert from 'node:assert/strict';
import { closure, dice, grab, graphOf, judgeFlaw, marked, once, only, plain, proved, rows, upto } from './b-kit.js';

const big = (s) => plain(s).replace(/\$/g, '').replace(/(\d),(?=\d{3}(\D|$))/g, '$1');
const flat = (q) => ({ ...q, claim: big(q.claim), lines: q.lines.map(big) });
const all = (n) => upto(2 ** n).map((m) => Array.from({ length: n }, (_, i) => Boolean(Math.floor(m / 2 ** i) % 2)));
const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
/** "(a ∨ ¬b ∨ y₁)" as lists of [name, is it positive]. */
const brackets = (s) => [...s.matchAll(/\(([^()]*∨[^()]*)\)/g)].map((m) => m[1].split(' ∨ ').map((x) => [x.replace('¬', ''), !x.startsWith('¬')]));
const holds = (F, v) => F.every((c) => c.some(([x, s]) => v[x] === s));
const given = (s) => Object.fromEntries([...s.matchAll(/([a-h]) = ([TF])/g)].map((m) => [m[1], m[2] === 'T']));
const joined = (E, a, b) => E.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

/** The machine again, on a string with a cursor. */
function simulate(q, max) {
  const rule = new Map(rows(q).map((x) => [x[0] + x[1], x])); let left = '', here = plain(q.ask).match(/symbol of ([01]+)/)[1], state = 'A', steps = 0; const way = [];
  while (state !== 'stop' && steps < max) { const c = here[0] ?? '_', [, , w, go, next] = rule.get(state + c); here = w + here.slice(1); if (go === 'right') { left += here[0]; here = here.slice(1) || '_'; } else { here = (left.at(-1) ?? '_') + here; left = left.slice(0, -1); } way.push(go); state = next; steps++; }
  return { state, tape: (left + here).replace(/^_+|_+$/g, ''), way, steps };
}
const tours = (V) => perms(V.slice(1)).map((p) => [V[0], ...p]);
const coverSize = (V, E) => Math.min(...all(V.length).map((m) => (E.every(([a, b]) => m[V.indexOf(a)] || m[V.indexOf(b)]) ? m.filter(Boolean).length : 99)));

const structure = () => once('np', () => { const r = dice(5);
  // The gadget graph has a cover of n + 2m exactly if the formula can be made true, and there are as many as the ways to choose.
  for (let t = 0; t < 12; t++) { const v = ['a', 'b', 'c'], m = 2, F = upto(m).map(() => v.map((x) => [x, r() < 0.5])), V = [...v.flatMap((x) => [`${x}+`, `${x}-`]), ...upto(m).flatMap((j) => [0, 1, 2].map((i) => `${j}${i}`))], E = [...v.map((x) => [`${x}+`, `${x}-`]), ...F.flatMap((c, j) => [[`${j}0`, `${j}1`], [`${j}1`, `${j}2`], [`${j}0`, `${j}2`], ...c.map(([x, s], i) => [`${j}${i}`, x + (s ? '+' : '-')])])]; const S = all(V.length).filter((m1) => m1.filter(Boolean).length <= 3 + 2 * m && E.every(([a, b]) => m1[V.indexOf(a)] || m1[V.indexOf(b)])).length, W = all(3).reduce((s, x) => s + F.reduce((p, c) => p * c.filter(([, g], i) => g === x[i]).length, 1), 0); assert.equal(S, W); }
  // Two-literal formulas: satisfiable exactly if no variable and its opposite reach each other.
  for (let t = 0; t < 300; t++) { const n = 4, F = upto(8).map(() => { const i = Math.floor(r() * n), j = (i + 1 + Math.floor(r() * (n - 1))) % n; return [[i, r() < 0.5], [j, r() < 0.5]]; }), name = ([i, s]) => (s ? '+' : '-') + i, not = ([i, s]) => [i, !s], V = upto(n).flatMap((i) => [`+${i}`, `-${i}`]), R = closure(V, F.flatMap(([a, b]) => [[name(not(a)), name(b)], [name(not(b)), name(a)]])); assert.equal(all(n).some((v) => F.every((c) => c.some(([i, s]) => v[i] === s))), !upto(n).some((i) => R(`+${i}`, `-${i}`) && R(`-${i}`, `+${i}`))); }
  // Hamiltonian cycle in G exactly if a Hamiltonian path in the graph with s, t and the copy.
  for (let t = 0; t < 40; t++) { const V = ['v', 'b', 'c', 'd'], E = V.flatMap((a, i) => V.slice(i + 1).filter(() => r() < 0.65).map((b) => [a, b])), W = [...V, 'w', 's', 't'], X = [...E, ...E.filter((e) => e.includes('v')).map((e) => ['w', e.find((x) => x !== 'v')]), ['s', 'v'], ['t', 'w']]; assert.equal(tours(V).some((p) => p.every((a, i) => joined(E, a, p[(i + 1) % 4]))), perms(W).some((p) => p.slice(1).every((a, i) => joined(X, p[i], a)))); }
});

export default {
  'yes-or-no': [
    (q) => { const [n, w] = grab(big(q.ask), /^(\d+) cities lie from 1 to (\d+) km/); let k = 0, left = n * w - n + 1; const c = left; while (left > 1) { left = Math.ceil(left / 2); k++; } return [c, k]; },
    (q) => { const [n] = grab(big(q.ask), /^(\d+) cities/); let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) c++; return [c, n]; },
    (q) => { const [k, f] = grab(big(q.ask), /gets (\d+) more digits?\?.*at least (\d+)-fold/); let d = 0; while (2 ** d < f) d++; return [2 ** k, d]; },
    (q) => { const p = flat(q), [n, w] = grab(p.claim, /through (\d+) cities, at most (\d+) km/); return judgeFlaw(p, [[/whole number up to \d+ \* \d+ = (\d+)/, (m) => +m[1] === n * w], [/halves the lengths/, true], [/rules out one length/, false, /half of what is left/], [/that is (\d+)\.$/, (m) => 2 ** m[1] >= n * w && 2 ** (m[1] - 1) < n * w], [/at most about as large as the number of digits/, true], [/polynomial, as it would be/, false, /exponential in the number of digits/], [/^The other way round/, true], [/says nothing about the other/, false, /with the help of the other/]]); },
  ],
  'tape-machine': [
    (q) => { const R = simulate(q, 40); assert.equal(R.state, 'stop'); return R.tape; },
    (q) => { const R = simulate(q, 300); if (R.state === 'stop') return 0; const last = new Set(R.way.slice(-60)); return last.size === 2 ? 1 : last.has('left') ? 2 : 3; },
    (q) => { const p = flat(q); if (/yes-or-no/.test(p.claim)) return proved(p); const [s, k, c, N] = grab(p.claim, /(\d+) states, (\d+) symbols and only (\d+) squares.*than (\d+) steps/); assert.equal(N, s * c * k ** c); return proved(p, [[/= (\d+) different/, (m) => +m[1] === N], [/after more than (\d+)/, (m) => +m[1] === N]]); },
  ],
  'the-contrarian': [
    (q) => rows(q).map((x, i) => (String(x[i]) === 'H' ? 'L' : 'H')).join(''),
    (q) => proved(flat(q)),
    (q) => judgeFlaw(q, [[/^The tool runs/, true], [/That is always right/, true], [/says “don’t know”/, true], [/says “loops for ever”/, false, /one step later/], [/only get a “don’t know”/, true], [/every program that halts is recognised/, false, /more steps than the limit/], [/^A larger limit/, true], [/^If the limit is large enough/, false, /count up to the limit/]]),
  ],
  'no-perfect-checker': [
    (q) => marked(q, [[/text have more than/, true], [/within \d+ steps/, true], [/a “while” in/, true], [/variables\?/, true], [/during the first \d+ steps/, true], [/stop on input \d+\?/, false], [/give the result \d+ for some/, false], [/result below/, false], [/same result for every/, false], [/get to its line/, false], [/return its input/, false]].map(([a, b]) => [new RegExp(a.source.replace(/\\d\+/g, '[\\d,]+')), b])),
    (q) => proved(flat(q)),
    (q) => judgeFlaw(q, [[/^Take any P without/, true], [/exactly if P halts/, true], [/exactly if P doesn’t halt/, false, /comes after P/], [/^If the tool warned only/, true], [/^If the tool warns about Q/, false, /single warning/], [/false alarm at least once/, true], [/no such tool at all/, false, /warns about every program/], [/have to choose/, true], [/good enough tool/, false, /was ruled out/]]),
  ],
  certificates: [
    (q) => { const { V, E } = graphOf(q); return only(q, (o) => { const t = o.split(' '); return t.length === V.length + 1 && t[0] === t.at(-1) && new Set(t).size === V.length && t.slice(1).every((x, i) => joined(E, t[i], x)); }); },
    (q) => { const s = big(q.ask); if (/coloured/.test(s)) { const [n, m] = grab(s, /has (\d+) vertices and (\d+)/); let c = 1; for (let i = 0; i < n; i++) c += 2 * c; return [c, m]; } if (/parcels/.test(s)) { const [n] = grab(s, /^(\d+)/); let c = 1; for (let i = 0; i < n; i++) c += c; return [c, n - 1]; } if (/people/.test(s)) { const [n] = grab(s, /^(\d+)/), [k] = grab(s, /Are there (\d+) who/), C = (a, b) => (b === 0 || a === b ? 1 : C(a - 1, b - 1) + C(a - 1, b)); return [C(n, k), C(k, 2)]; } const [n] = grab(s, /^(\d+)/); let c = 1; for (let i = 2; i < n; i++) c *= i; return [c, n]; },
    (q) => marked(q, [[/^A list of \d+ such vertices/, true], [/outside such a group/, true], [/^The number of edges/, false], [/^A list of all groups/, false], [/^The number of neighbours/, false], [/neighbours each$/, false], [/^One of the two/, true], [/^Both numbers/, true], [/^The last digit/, false], [/^A list of all primes/, false], [/found no factor/, false], [/^A colour for each/, true], [/^Three groups/, true], [/^A list of all colourings/, false], [/more than 3 neighbours/, false], [/no triangle/, false], [/^A list of such numbers/, true], [/must be left out/, true], [/^The sum of all/, false], [/^All sums/, false], [/^Two sums/, false], [/^A value for each/, true], [/variables that are true/, true], [/^The table of all/, false], [/^For each bracket/, false], [/^The number of brackets/, false]]),
    (q) => judgeFlaw(q, [[/^Use the method/, true], [/even an empty one/, true], [/one that fools it/, false, /can mislead it/], [/^So the question is in NP/, true], [/exchange yes and no at the end/, true], [/try all certificates one after/, false, /exponentially many/], [/this doesn’t work/, true], [/^The same exchange/, false, /this certificate was a bad one/]]),
  ],
  'which-way': [
    (q) => { const [, A, B] = plain(q.ask).match(/type ([A-Z]) can be translated into one of type ([A-Z])/); // Hardness goes from A to B, ease from B to A.
      return marked(q, [[/^If ([A-Z]) is in N?P, so is ([A-Z])\.$/, (m) => m[1] === B && m[2] === A], [/^If ([A-Z]) isn’t in P, ([A-Z]) isn’t either/, (m) => m[1] === A && m[2] === B], [/^If ([A-Z]) is NP-hard/, (m) => m[1] === A], [/^If ([A-Z]) is NP-complete/, (m) => m[1] === A]]); },
    (q) => { const s = big(q.ask), pow = (m) => (m ? +m : 1), m = s.match(/translated in n(?:\^\{(\d+)\})? steps into one of length n(?:\^\{(\d+)\})?\. .* in m(?:\^\{(\d+)\})? steps.* for n = (\d+)/), [a, b, c, n] = [pow(m[1]), pow(m[2]), pow(m[3]), +m[4]]; let L = 1; for (let i = 0; i < b; i++) L *= n; const x = 1e6, t = Math.log(x ** a + (x ** b) ** c) / Math.log(x); return [L, Math.round(t)]; },
    (q) => { const p = flat(q); if (/^So the method|needs at most/.test(p.lines.join())) { const m = p.lines[4].match(/n\^\{(\d+)\} \+ n\^\{(\d+)\}/), [a] = grab(p.claim, /at most n\^\{(\d+)\}/), [c] = grab(p.claim, /in m\^\{(\d+)\}/); assert.deepEqual([+m[1], +m[2]], [a, a * c]); } return proved(p); },
    (q) => judgeFlaw(q, [[/^If the answer is yes, a plan/, true], [/^Take any “.*translated into a (?!“)/, false, /no harder than/], [/^Take any [^“]*question\. It is translated into an? “/, true], [/has the answer no, so has/, true], [/That is enough\.$/, false, /A no could turn/], [/^So a quick method/, true], [/^Everything in NP/, true], [/^So nobody will ever/, false, /nobody has proved/]]),
  ],
  'three-to-a-bracket': [
    (q) => { structure(); const s = plain(q.ask), [long, ...F] = brackets(s), v = given(s), names = [...new Set(F.flat().map((x) => x[0]).filter((x) => /^y/.test(x)))], good = all(names.length).filter((m) => holds(F, { ...v, ...Object.fromEntries(names.map((n, i) => [n, m[i]])) })); assert.ok(holds([long], v)); assert.equal(good.length, 1); return good[0].map((x) => (x ? 'T' : 'F')).join(''); },
    (q) => { const s = plain(q.ask), w = s.match(/groups of (.*?) variables/)[1].match(/\d+/g).map(Number); let p = 1, g = -1; for (const x of w) { p *= x; g += x; } return [p, 1 + 3 * g]; },
    (q) => { const p = flat(q); const m = p.claim.match(/with (\d+) entries is split into a chain of (\d+) .* with (\d+) new/); if (m) assert.deepEqual([+m[2], +m[3]], [m[1] - 2, m[1] - 3]); else if (/single entry/.test(p.claim)) once('pad', () => { const F = brackets(p.claim); for (const a of [true, false]) assert.equal(all(2).some(([x, y]) => holds(F, { a, p: x, q: y })), a); }); return proved(p); },
    (q) => { structure(); const p = flat(q), [n] = grab(p.claim, /with (\d+) variables/); return judgeFlaw(p, [[/^The bracket .* if a is false, b is true/, true], [/^The bracket .* if a is true, b is false/, false, /rules out that both/], [/between (\d+) points/, (m) => +m[1] === 2 * n], [/leads to a, the formula/, true], [/^If a leads to ¬a, the/, false, /that may be possible/], [/^If that happens for no/, true], [/no arrow\.$/, true], [/the same works/, false, /must be true, but not both|b or c is true|one of b and c/]]); },
  ],
  covers: [
    (q) => { const [n, m] = grab(plain(q.ask), /has (\d+) variables and (\d+)/); structure(); return [n + n + m + m + m, n + m * 3 + m * 3, n + m + m]; },
    (q) => { const { V, E } = graphOf(q); return [E.length, Math.max(...V.map((v) => E.flat().filter((x) => x === v).length)), coverSize(V, E)]; },
    (q) => { structure(); const s = plain(q.ask), F = brackets(s), v = given(s); let n = 0; const go = (i) => { if (i === F.length) { n++; return; } for (const [x, t] of F[i]) if (v[x] === t) go(i + 1); }; go(0); return n; },
    (q) => { const p = plain(q.claim); if (/In H there/.test(p)) { const [n, k, m] = grab(p, /has (\d+) vertices.* set of (\d+) .* other (\d+)/); assert.equal(n, k + m); } else { const [k, n, m] = grab(p, /set of (\d+) of the (\d+) .* other (\d+)/); assert.equal(n, k + m); } return proved(q); },
  ],
  'round-trips': [
    (q) => { const s = plain(q.ask), [n, m] = grab(s, /has (\d+) vertices and (\d+)/), [j] = grab(s, /uses (\d+) of/); let c = -m; for (let i = 1; i < n; i++) c += i; return [c, 2 * j + (n - j), n]; },
    (q) => { const { V, E } = graphOf(q); return Math.min(...tours(V).map((p) => p.reduce((s, a, i) => s + (joined(E, a, p[(i + 1) % p.length]) ? 1 : 2), 0))); },
    (q) => { structure(); const p = plain(q.claim); if (/copy v/.test(p)) { const [n, m] = grab(p, /has (\d+) vertices.* all (\d+) vertices/); assert.equal(m, n + 3); } else { const [n, m] = grab(p, /has (\d+) vertices.* at most (\d+)/); assert.equal(n, m); } return proved(q); },
    (q) => { const [n] = grab(plain(q.claim), /has (\d+) vertices/); return judgeFlaw(q, [[/^Suppose there is a Ham/, true], [/^It has (\d+) edges/, (m) => +m[1] === n, /last leg leads back/], [/^Now suppose/, true], [/settles both/, false, /only one direction/], [/^So no leg/, true], [/^So at most one leg/, false, /too long/], [/^So the tour is/, true]]); },
  ],
  'digit-columns': [
    (q) => { const s = plain(q.ask), F = brackets(s), x = s.match(/is “([abc]) true”/)[1], y = s.match(/is “([abc]) false”/)[1], make = (z, t) => { let n = 0; for (const v of ['a', 'b', 'c']) n = 10 * n + (v === z ? 1 : 0); for (const c of F) n = 10 * n + c.filter(([v, g]) => v === z && g === t).length; return n; }; return [make(x, true), make(y, false)]; },
    (q) => { const s = plain(q.ask), F = brackets(s), v = given(s), c = F.map((b) => b.filter(([x, t]) => v[x] === t).length); return [111000 + c[0] * 100 + c[1] * 10 + c[2], (4 - c[0]) * 100 + (4 - c[1]) * 10 + 4 - c[2]]; },
    (q) => { const p = flat(q), [n, d] = grab(p.claim, /for (\d+) numbers of (\d+) digits/); return judgeFlaw(p, [[/^The table has a row/, true], [/about (\d+) digits\. So it has about (\d+) digits/, (m) => +m[1] === d && +m[2] === n * d], [/its length is about t/, false, /exponentially larger/], [/^But t can/, true], [/is a product of two/, false, /not a length/], [/^For numbers with few/, true], [/useless in practice/, false, /If t is small/], [/polynomial in the value/, true]]); },
  ],
  'class-map': [
    (q) => { const s = plain(q.ask); return /longer than the shortest|twice as many people|is unknown/.test(s) ? 0 : /one took \d+ days|mostly done|without an answer/.test(s) ? 1 : /must form a tree|only two entries|all numbers are below/.test(s) ? 2 : assert.fail(s); },
    (q) => marked(q, [[/edges from u to v\?” is in N?P/, true], [/a prime\?” is in P/, true], [/^3-SAT is in NP/, true], [/translated into Clique/, true], [/halting problem is NP-hard/, true], [/shortest tour is NP-hard/, true], [/co-NP/, true], [/neither in P nor/, true], [/12 variables/, true], [/not polynomial/, false], [/halting problem is NP-complete/, false], [/^No problem in NP/, false], [/^Each NP-hard/, false], [/^Factoring is known/, false], [/^3-SAT is in P\./, false], [/any large input/, false], [/^2-colouring/, false], [/known short proof/, false], [/^SAT is harder/, false]]),
    (q) => { const s = big(q.ask), hard = !/that factoring can/.test(s), [c] = grab(s, /in n\^\{(\d+)\} steps/); const same = (m) => +m[1].replace(/,/g, '') === 2 ** c;
      return marked(q, [[/^P = NP\./, hard], [/^Factoring can be done/, true], [/a no can be checked/, true], [/RSA/, true], [/^Each NP-complete problem is in P/, true], [/about ([\d,]+) times/, same], [/^The halting problem/, false], [/same number of steps/, false], [/^Each NP-hard/, false], [/are different/, false], [/^Each problem can be solved/, false], [/from 2 to k\?” is in P/, true], [/still open/, true], [/^3-SAT can/, false], [/^Each problem in NP is in P/, false], [/travelling salesman/, false]]); },
    (q) => { const p = flat(q), m = p.claim.match(/with (\d+) digits/); if (m) { const e = +p.lines.join(' ').match(/at most (\d+) entries/)[1], d = BigInt(m[1]); assert.ok(2n ** BigInt(e) >= 10n ** d && 2n ** BigInt(e - 1) < 10n ** d); } return proved(p); },
  ],
};
