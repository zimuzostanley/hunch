// Checks of the deeper pass, chapters 7 to 9. Sentences and formulas are read from what the player is shown and
// tried on whole numbers, fractions and a few irrational numbers.
// Not checked by machine: the wording of the worked steps and of the reasons for wrong options; the last, purely
// verbal line of each proof to be put in order (the claim itself and every formula in it are checked).
import { assert, covered, each, get, holds, items, kit, maths, only, span, str, tf, tuples, value } from './dkit.js';

const isInt = (v) => Math.abs(v - Math.round(v)) < 1e-9, sq = (n) => n >= 0 && isInt(Math.sqrt(n));
const PROPS = [[/^even$/, () => (n) => n % 2 === 0], [/^odd$/, () => (n) => n % 2 !== 0], [/^prime$/, () => (n) => kit.prime(n)], [/^a square$/, () => sq], [/^a multiple of \$(\d+)\$$/, (k) => (n) => n % k === 0], [/^greater than \$(\d+)\$$/, (k) => (n) => n > k], [/^less than \$(\d+)\$$/, (k) => (n) => n < k]];
const prop = (s) => { for (const [re, f] of PROPS) { const m = s.match(re); if (m) return f(Number(m[1])); } throw new Error(`unknown property ${s}`); };
/** "If A, then B", "A only if B", "A if B", "necessary", "sufficient", all about n. */
function implication(s) {
  const is = (t) => prop(get(t, /^\$n\$ (?:is|to be) (.*)$/)[0]); let m;
  if ((m = s.match(/^If (.*), then (.*)$/))) return [is(m[1]), is(m[2])];
  if ((m = s.match(/^For (.*), it is necessary that (.*)$/))) return [is(m[1]), is(m[2])];
  if ((m = s.match(/^For (.*), it is sufficient that (.*)$/))) return [is(m[2]), is(m[1])];
  if ((m = s.match(/^(.*) only if (.*)$/))) return [is(m[1]), is(m[2])];
  m = s.match(/^(.*?) if (.*)$/); return [is(m[2]), is(m[1])];
}

// ---------- 7
each('truth-of-implications', (q, at) => { const [lo, hi] = at ? get(q.ask, /from \$(\d+)\$ to \$(\d+)\$/).map(Number) : [0, 0].map(() => Number(get(q.ask, /Take \$n = (\d+)\$/)[0])); str(q, tf(items(q).map(implication).map(([a, b]) => span(lo, hi).every((n) => !a(n) || b(n))))); });
const about = (s, env) => { const t = maths(s)[0], v = () => value(t, env); return / is even$/.test(s) ? v() % 2 === 0 : / is odd$/.test(s) ? v() % 2 !== 0 : / is a multiple of /.test(s) ? v() % 3 === 0 : / is not a multiple of /.test(s) ? v() % 3 !== 0 : holds(t, env); };
const compound = (s, env) => (s.includes(' or ') ? s.split(' or ').some((x) => about(x, env)) : s.split(' and ').every((x) => about(x, env)));
each('contrapositive-statements', (q) => {
  const [a, b] = get(q.ask, /^Here \$(\w)\$ and \$(\w)\$/), st = get(q.ask, /contrapositive of: "(.*)"\?$/)[0], G = tuples(span(-5, 5), 2).map(([x, y]) => ({ [a]: x, [b]: y })), cut = (s) => get(s.replace(/\.$/, ''), /^If (.*), then (.*)$/), [H, C] = cut(st);
  // the hypothesis of the contrapositive is the negation of C, and its conclusion the negation of H
  only(q, (o) => { const [h, c] = cut(o); return G.every((e) => compound(h, e) !== compound(C, e) && compound(c, e) !== compound(H, e)); });
});
const env = (q, x, v, more = {}) => ({ [x]: v, ...more });
each('direction-errors', (q, at) => {
  const L = q.lines;
  if (!at) {
    const [E, n, par] = get(q.claim, /^If \$(.*)\$ is even, then \$(\w)\$ is (even|odd)\.$/), odd = (v) => ((v % 2) + 2) % 2 === 1, other = par === 'even' ? 'odd' : 'even'; const N = span(-15, 15);
    assert.ok(N.every((v) => odd(value(E, { [n]: v })) || odd(v) === (par === 'odd')), q.claim);
    const ok = [L[0] === `We prove the contrapositive: if $${n}$ is ${other}, then $${E}$ is odd.`];
    const [form, k] = get(L[1], /so \$\w = (.*?(\w)(?: \+ 1)?)\$ for/); ok.push(span(-5, 5).every((v) => odd(value(form, { [k]: v })) === (other === 'odd')));
    const good = other === 'odd' ? `2${k} + 1` : `2${k}`; ok.push(span(-5, 5).every((v) => { const x = value(good, { [k]: v }), e = { [n]: x, [k]: v }; return maths(L[2])[0].split(' = ').every((t) => kit.near(value(t, e), value(E, e))); }));
    return assert.equal(q.bad, ok.indexOf(false), `${q.claim}\n${L.join('\n')}`);
  }
  const [x, C] = get(q.claim, /real \$(\w) > 0\$, \$(.*)\$\.$/), X = [0.1, 0.25, 0.5, 1, 1.5, 2, 3, 5, 8, 20, 40], T = (t, all = X) => all.every((v) => holds(t, env(q, x, v))); assert.ok(T(C), q.claim);
  if (/^Start from/.test(L[0])) { assert.equal(q.bad, 0); assert.ok(L[0].includes(C) && L[1].includes('Multiply') && T(maths(L[1])[1]) && T(maths(L[2])[0])); return assert.match(q.because[q.right], /assumes what/); }
  // run forwards: each line must hold and say the same as the line before it, for both signs of slack
  const eq = [maths(L[0])[0], maths(L[1])[0], maths(L[2])[1], maths(L[3])[1]]; const [mid] = get(eq[1], /^(.*) \\ge 0$/), base = get(eq[0], /^(.*) \\ge 0$/)[0];
  const ok = [true, X.every((v) => kit.near(value(mid, { [x]: v }), value(base, { [x]: v }))), T(eq[2]), eq[3] === C]; assert.equal(q.bad, ok.indexOf(false), L.join('\n'));
});

// ---------- 8
const RS = [...new Set([...span(-60, 60), ...span(1, 9).flatMap((d) => span(-90, 90).map((n) => n / d))])], IRR = [...span(1, 200).flatMap((n) => [Math.sqrt(n), -Math.sqrt(n), (1 + Math.sqrt(1 + 4 * n)) / 2, (1 - Math.sqrt(1 + 4 * n)) / 2])];
each('phantom-contradictions', (q) => {
  const [v, name] = get(q.ask, /Here \$(\w)\$ is (an integer|a rational number|a real number)/), D = name === 'an integer' ? span(-300, 300) : name === 'a rational number' ? RS : [...RS, ...IRR];
  const t = (s, x) => s.split(' and ').every((p) => { const e = { [v]: x }, m = maths(p)[0]; return / is even$/.test(p) ? value(m, e) % 2 === 0 : / is odd$/.test(p) ? value(m, e) % 2 !== 0 : holds(m, e); });
  str(q, tf(items(q).map((s) => !D.some((x) => t(s, x)))));
}, 60);
each('root-argument-reach', (q) => str(q, tf(items(q).map((s) => { const [N, p] = get(s, /N = (\d+)\$, \$p = (\d+)/).map(Number), R = span(1, 60);
  // step 1: p | Nb^2 always forces p | a, that is p | N.  step 2: p | (N/p) b^2 forces p | b for every b
  return N % p === 0 && R.every((b) => ((N / p) * b * b) % p !== 0 || b % p === 0); }))));
each('build-contradictions', (q) => {
  kit.checkOrder(q); const c = q.claim, L = q.lines.join(' '); let m;
  if ((m = c.match(/^There are no integers \$(\w)\$ and \$(\w)\$ with \$(.*)\$\.$/))) { const [, x, y, e] = m, G = span(-20, 20); for (const a of G) for (const b of G) assert.ok(!holds(e, { [x]: a, [y]: b }), c); const fac = get(L, /can be written as \$(.*?)\$/)[0]; for (const a of [1, -2, 5]) for (const b of [3, -4]) assert.ok(kit.near(value(fac, { [x]: a, [y]: b }), value(e.split(' = ')[0], { [x]: a, [y]: b }))); return; }
  if ((m = c.match(/^If \$(\w)\$ is irrational, then \$(.*)\$ is irrational\.$/))) { const [, x, s] = m, [a, b] = get(L, /with integers \$(\w)\$, \$(\w)\$ and/), fr = get(L, /this gives \$\w = (.*?)\$/)[0]; for (const [u, w] of [[3, 4], [-7, 5]]) assert.ok(kit.near(value(s, { [x]: value(fr, { [a]: u, [b]: w }) }), u / w)); return; }
  if ((m = c.match(/smallest rational number greater than \$(-?\d+)\$/))) { const [q0, mid] = [get(L, /that \$(\w)\$ is the smallest/)[0], get(L, /midpoint \$\w = (.*?)\$/)[0]]; for (const d of [1, 0.25, 0.001]) { const v = value(mid, { [q0]: Number(m[1]) + d }); assert.ok(v > Number(m[1]) && v < Number(m[1]) + d); } return; }
  if ((m = c.match(/^\$\\log_\{(\d+)\} (\d+)\$ is irrational/))) { const [a, b] = [Number(m[1]), Number(m[2])]; assert.equal(kit.gcd(a, b), 1); for (let i = 1; i <= 9; i++) for (let j = 1; j <= 9; j++) assert.notEqual(a ** i, b ** j); return; }
  if ((m = c.match(/^\$\\sqrt\{(\d+)\}\$ is irrational/))) { const N = Number(m[1]), p = Number(get(L, /multiple of the prime \$(\d+)\$/)[0]); assert.ok(!sq(N) && kit.prime(p) && N % p === 0 && (N / p) % p !== 0, c); const s = get(L, /divide by \$\d+\$: \$\d+(\w)\^2 = (\d*)\w\^2\$/); assert.equal(Number(s[1] || 1), N / p); return; }
  assert.equal(c, 'There are infinitely many primes.'); let P = 1; for (const p of [2, 3, 5, 7, 11, 13]) { P *= p; for (const z of [2, 3, 5, 7, 11, 13].filter((t) => t <= p)) assert.equal((P + 1) % z, 1); }
});

// ---------- 9
each('test-objects', (q) => { const [h, c] = get(q.ask, /whole number that is (.*) is (.*?)\. What does/).map(prop); str(q, items(q).map((s) => { const n = Number(maths(s)[0]); return !h(n) ? 'N' : c(n) ? 'E' : 'C'; }).join('')); });
const XR = [0, 0.5, 0.25, 1, 2, 3, 5, 10, 11, 20, 0.9, 1.1, 1.5, 7, 7.5].flatMap((v) => [v, -v]);
each('standard-test-cases', (q) => {
  const at = (t, e) => { try { return holds(t, e); } catch (z) { throw new Error(`${t}: ${z.message}`); } };
  str(q, tf(items(q).map((s) => tuples(XR, 2).every(([x, y]) => { const m = s.match(/^If (.*), then (.*)$/), e = { x, y }; if (/frac\{1\}/.test(s) && (!x || !y)) return true; return m ? !at(maths(m[1])[0], e) || at(maths(m[2])[0], e) : at(maths(s)[0], e); }))));
});
/** Values at points creeping up to every end of the set, to see whether the largest value is reached. */
function maximum(s) {
  let m = s.match(/on \$([[(])(.*), (.*)([\])])\$$/); const lo = m[2] === '-\\infty' ? -1e5 : Number(m[2]), hi = m[3] === '\\infty' ? 1e5 : Number(m[3]), inf = Math.abs(lo) === 1e5 || Math.abs(hi) === 1e5, openL = m[1] === '(', openR = m[4] === ')';
  const jump = s.match(/^\$f\(x\) = x\$ for \$x < -?\d+\$ and \$f\(-?\d+\) = (-?\d+)\$/), body = jump ? null : get(s, /^\$f\(x\) = (.*?)\$ on/)[0], f = (x) => (jump ? (x < hi ? x : Number(jump[1])) : value(body, { x }));
  const pts = [...(openL ? [] : [lo]), ...(openR ? [] : [hi]), ...span(1, 4000).map((i) => lo + ((hi - lo) * i) / 4001), ...[1e-3, 1e-5, 1e-7].flatMap((e) => [lo + e, hi - e]), ...span(Math.max(lo, -50) + 1, Math.min(hi, 50) - 1)].filter((x) => x >= lo && x <= hi);
  const best = Math.max(...pts.map(f)), arg = pts.find((x) => f(x) === best), end = Math.min(Math.abs(arg - lo), Math.abs(arg - hi)) <= 1e-6 && arg !== lo && arg !== hi;
  if (inf && Math.abs(arg) > 9e4) return 'B'; if (jump) return end ? 'C' : 'M'; return end ? 'E' : 'M';
}
each('drop-a-hypothesis', (q, at) => {
  if (at) return str(q, items(q).map(maximum).join(''));
  const claim = get(q.ask, /and claims: (.*?)\. What/)[0];
  str(q, items(q).map((s) => { const v = maths(s)[0].match(/\d+/g).map(Number); if (/ab\$ divides \$n\$/.test(claim)) { const [a, b, n] = v; return n % a || n % b ? 'N' : n % (a * b) ? 'R' : 'K'; } const [n, a, b] = v; if ((a * b) % n) return 'N'; return b % n === 0 || (/divides \$a\$ or/.test(claim) && a % n === 0) ? 'K' : 'R'; }).join(''));
});
const M = (s) => { const v = s.match(/-?\d+/g).map(Number); return [[v[0], v[1]], [v[2], v[3]]]; }, mul = (A, B) => [0, 1].map((i) => [0, 1].map((j) => A[i][0] * B[0][j] + A[i][1] * B[1][j])), nil = (A) => A.flat().every((x) => !x);
each('matrix-counterexamples', (q) => { const A = M(get(q.ask, /A = (.*?)\$/)[0].replace(/^.*?pmatrix\}/, '')), zero = /AB = 0\$ does not/.test(q.ask); only(q, (o) => { const B = M(o.replace(/pmatrix/g, '')); return zero ? !nil(B) && nil(mul(A, B)) && !nil(A) : String(mul(A, B)) !== String(mul(B, A)); }); });

covered(7, 9);
