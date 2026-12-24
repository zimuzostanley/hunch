// Checks of the deeper pass, chapters 4 to 6. Everything is read from the words and TeX shown to the player,
// except the winning strategies of who-wins, which come as data and are played here against every move of the
// other side from a sample of the domain (whole numbers, halves, thirds, quarters and a few irrationals).
// Not checked by machine: the wording of the worked steps and of the reasons offered for wrong options.
import { assert, covered, each, get, holds, items, kit, maths, num, only, span, str, tf, tuples, value } from './dkit.js';

const Zs = span(-24, 24), Rs = [...new Set([...Zs, ...span(-48, 48).flatMap((n) => [n / 2, n / 3, n / 4]), Math.SQRT2, -Math.SQRT2, Math.PI, -Math.E])];
const SAMPLE = { N: span(1, 40), Z: Zs, R: Rs }, inDom = (D, v) => typeof v === 'number' && Number.isFinite(v) && (D === 'R' || (Number.isInteger(v) && (D === 'Z' || v >= 1)));
const lettersOf = (t) => [...new Set(t.replace(/\\[a-zA-Z]+/g, ' ').match(/[a-z]/g) ?? [])];
/** Play a game: prefix is [[letter, 'forall' | 'exists']...], moves the winner's replies as TeX. True if the winner wins against every sampled play. */
function plays(D, prefix, body, win, moves) {
  const mine = win === 'P' ? 'exists' : 'forall', small = prefix.length > 2 ? SAMPLE[D].filter((v) => Math.abs(v) <= 6) : SAMPLE[D];
  const go = (k, env) => {
    if (k === prefix.length) return holds(body, env) === (win === 'P');
    const [v, kind] = prefix[k];
    if (kind !== mine) return small.every((x) => go(k + 1, { ...env, [v]: x }));
    if (moves[v] === undefined || lettersOf(moves[v]).some((l) => !(l in env))) return false;
    const x = value(moves[v], env); return inDom(D, x) && go(k + 1, { ...env, [v]: x });
  };
  return go(0, {});
}
const prefixOf = (t) => [...t.matchAll(/\\(forall|exists) (\w)/g)].map((m) => [m[2], m[1]]), bodyOf = (t) => t.slice(t.lastIndexOf('\\;') + 2).trim();

// ---------- 4
each('who-wins', (q) => {
  const D = get(q.ask, /over \$\\mathbb\{(\w)\}\$/)[0], its = items(q); assert.equal(D, q.data.D);
  its.forEach((s, i) => { const t = maths(s)[0], c = q.data.certs[i]; assert.ok(plays(D, prefixOf(t), bodyOf(t), c.win, c.moves), `the strategy fails: ${t} ${JSON.stringify(c)}`); });
  str(q, tf(q.data.certs.map((c) => c.win === 'P')));
});
each('winning-replies', (q) => {
  const [D, t, truth, who] = get(q.ask, /over \$\\mathbb\{(\w)\}\$\. The statement \$(.*)\$ is (true|false)\. Which move for the (\w+)/), win = who === 'Prover' ? 'P' : 'C';
  assert.equal(truth === 'true', win === 'P');
  only(q, (o) => { const [v, m] = get(o, /^\$(\w) = (.*)\$$/); return plays(D, prefixOf(t), bodyOf(t), win, { [v]: m }); });
});
each('proof-skeletons', (q) => {
  kit.checkOrder(q);
  const ae = q.claim.match(/^For every real \$(\w)\$ there is a real \$(\w)\$ with \$(.*)\$\.$/), ea = q.claim.match(/^There is a real \$(\w)\$ such that for every real \$(\w)\$, \$(.*)\$\.$/);
  if (ae) { const [, x, y, cond] = ae, w = get(q.lines[1], /the number \$\w = (.*?)\$ is real/)[0]; assert.ok(Rs.every((t) => holds(cond, { [x]: t, [y]: value(w, { [x]: t }) })), q.claim); }
  else if (ea) { const [, y, x, cond] = ea, w = Number(get(q.lines[0], /Choose \$\w = (-?\d+)\$/)[0]); assert.ok(Rs.every((t) => holds(cond, { [x]: t, [y]: w })), q.claim); }
  else assert.match(q.claim, /^If \$\\exists (\w)\\,\\forall (\w)\\; (\w)\(\2, \1\)\$, then \$\\forall \2\\,\\exists \1\\; \3\(\2, \1\)\$\.$/);
});

// ---------- 5
const XS = span(-160, 160).map((n) => n / 4);
/** A sentence about one real number, built from comparisons with and, or, if-then. */
function wordsTruth(s, x) {
  const env = { [lettersOf(maths(s).join(' '))[0]]: x }, atom = (p) => holds(maths(p)[0], env);
  const flat = (p) => (p.includes(' or ') ? p.split(' or ').some(atom) : p.split(' and ').every(atom));
  const m = s.match(/^If (.*), then (.*)$/); return m ? !flat(m[1]) || flat(m[2]) : flat(s);
}
each('negate-in-words', (q) => { const st = get(q.ask, /when "(.*)" is false\?$/)[0]; only(q, (o) => XS.every((x) => wordsTruth(o.replace(/\.$/, ''), x) !== wordsTruth(st, x))); });
const DOM3 = [0, 1, 2], FUNS = tuples([-1, 0, 1, 2, 3], 3), FN = 'fghFG';
const truths = (t) => { const f = kit.read(t.replace(/\\varphi/g, 'f').replace(/\\varepsilon/g, 'e'), FN); return FUNS.map((im) => { const fn = (x) => im[x]; return Boolean(f({ $dom: { all: DOM3 }, f: fn, g: fn, h: fn, F: fn, G: fn })); }); };
each('negate-definitions', (q) => {
  const def = truths(get(q.ask, /if \$(.*)\$\. Which/)[0]); assert.ok(def.some(Boolean) && !def.every(Boolean), `the definition does not tell the test functions apart: ${q.ask}`);
  only(q, (o) => truths(o.slice(1, -1)).every((v, i) => v !== def[i]));
}, 60);
const PROP = { even: (n) => n % 2 === 0, odd: (n) => n % 2 === 1, prime: (n) => n > 1 && span(2, n - 1).every((d) => n % d), 'a multiple of $3$': (n) => n % 3 === 0, 'greater than $4$': (n) => n > 4, 'less than $4$': (n) => n < 4, 'a square': (n) => Number.isInteger(Math.sqrt(n)), 'a power of $2$': (n) => Number.isInteger(Math.log2(n)), 'greater than $6$': (n) => n > 6, 'less than $3$': (n) => n < 3 };
const propOf = (p) => { const neg = p.startsWith('not '), f = PROP[neg ? p.slice(4) : p]; assert.ok(f, `unknown property: ${p}`); return (n) => f(n) !== neg; };
const both = (p) => { const or = p.includes(' or '), fs = p.replace(/^both /, '').split(or ? ' or ' : ' and ').map(propOf); return (n) => (or ? fs.some((f) => f(n)) : fs.every((f) => f(n))); };
/** A sentence about a set of numbers, as a test of the set. */
function about(s) {
  let m;
  if ((m = s.match(/^Every element of \$\w\$ that is (.*?) is (.*)$/))) { const a = propOf(m[1]), b = propOf(m[2]); return (S) => S.every((n) => !a(n) || b(n)); }
  if ((m = s.match(/^(Every|Some|No) element of \$\w\$ is (.*)$/))) { const f = both(m[2]); return m[1] === 'Every' ? (S) => S.every(f) : m[1] === 'Some' ? (S) => S.some(f) : (S) => !S.some(f); }
  throw new Error(`cannot read: ${s}`);
}
const SETS = Object.fromEntries([8, 9, 10].map((n) => [n, span(0, 2 ** n - 1).map((m) => span(1, n).filter((k) => (m >> (k - 1)) & 1))]));
each('what-refutes', (q) => { const [top, claim] = get(q.ask, /from \$1\$ to \$(\d+)\$\. Someone claims: "(.*)\." Which/), c = about(claim), sets = SETS[top]; only(q, (o) => { const f = about(o.replace(/\.$/, '')); return sets.every((S) => f(S) !== c(S)); }); });

// ---------- 6
const isInt = (v) => Math.abs(v - Math.round(v)) < 1e-9;
const GATE = [
  [/composite/, (n) => span(2, Math.abs(n)).some((a) => a < n && n % a === 0)], [/called even/, (n) => n % 2 === 0], [/called prime/, (n) => n > 1 && span(2, n - 1).every((d) => n % d)],
  [/perfect square/, (n) => n >= 0 && isInt(Math.sqrt(n))], [/multiple of \$(\d+)\$/, (n, m) => n % m === 0],
];
each('definition-gates', (q) => {
  const dy = /dyadic/.test(q.ask), g = GATE.find(([re]) => re.test(q.ask)), m = g ? Number(q.ask.match(g[0])[1]) : 0;
  str(q, items(q).map((s) => { const t = maths(s)[0], v = value(t); if (dy) return /sqrt|pi/.test(t) ? 'O' : isInt(v * 1024) ? 'A' : 'R'; return !isInt(v) ? 'O' : g[1](Math.round(v), m) ? 'A' : 'R'; }).join(''));
});
const INTS = [[3, 5], [-2, 7], [4, -1], [0, 6], [-5, -3]];
/** Every equation in these lines holds, and every bare expression among them that contains all of the letters in must equals want(env). */
const linesHold = (lines, env) => lines.forEach((l) => maths(l).forEach((t) => { if (/\\pm|\\in\b/.test(t)) return; if (kit.said(`$${t}$`).length) assert.ok(holds(t, env), `false: ${t} in "${l}" with ${JSON.stringify(env)}`); }));
each('unpack-then-package', (q, at) => {
  kit.checkOrder(q); const L = q.lines; let m;
  if (at) {
    const [a0, b] = get(q.claim, /^Let \$(\w)\$ and \$(\w)\$ be integers/), [lhs, rhs] = get(q.claim, /If \$(.*) \\mid (.*)\$ and \$/), [j, k] = get(L[0], /integers \$(\w)\$ and \$(\w)\$\.$/), c0 = value(lhs, { [a0]: 1 }), c = value(rhs, { [b]: 1 });
    for (const n of [1, -2, 3]) for (const s of [1, -1]) { const env = { [a0]: c * n, [b]: s * c0 * n, [j]: s, [k]: s }; assert.ok(kit.read(`${lhs} \\mid ${rhs}`)(env) && kit.read(`${rhs} \\mid ${lhs}`)(env)); linesHold(L.slice(0, 4), env); assert.ok(Math.abs(value(lhs, env)) === Math.abs(value(rhs, env))); }
    // the cancellation step is the only one that needs the hypothesis, and the conclusion fails without "integer": nothing to compute there
    return;
  }
  if ((m = q.claim.match(/^If \$(\w)\$ leaves remainder \$(\d+)\$ and \$(\w)\$ leaves remainder \$(\d+)\$ on division by \$(\d+)\$, then \$\w+\$ leaves remainder \$(\d+)\$\.$/))) {
    const [, x, s, y, t, mod, rem] = m, [j, k] = get(L[0], /integers \$(\w)\$ and \$(\w)\$\.$/); assert.equal((s * t) % mod, Number(rem)); assert.ok(Number(rem) < mod);
    for (const [a, b] of INTS) { const env = { [j]: a, [k]: b, [x]: mod * a + Number(s), [y]: mod * b + Number(t) }; linesHold(L, env); assert.ok(kit.near(value(get(L[2], /gives \$(.*)\$\.$/)[0], env), env[x] * env[y])); }
    return;
  }
  if ((m = q.claim.match(/^If \$(\w) \\mid (\w)\$ and \$\1 \\mid (\w)\$, then \$\1 \\mid \((.*)\)\$\.$/))) {
    const [, d, x, y, tgt] = m, [j, k] = get(L[0], /integers \$(\w)\$ and \$(\w)\$\.$/);
    for (const [a, b] of INTS) for (const dv of [2, -3, 7]) { const env = { [d]: dv, [j]: a, [k]: b, [x]: dv * a, [y]: dv * b }, want = value(tgt, env); linesHold(L.slice(0, 2), env); for (const e of [get(L[1], /= ([^=$]*)\$\.$/)[0], get(L[2], /it equals \$(.*)\$\.$/)[0]]) assert.ok(kit.near(value(e, env), want), e); }
    return;
  }
  const [x, y, tgt] = get(q.claim, /^If \$(\w)\$ and \$(\w)\$ are rational, then \$(.*)\$ is rational\.$/), [a, b, c, e] = get(L[0], /integers \$(\w), (\w), (\w), (\w)\$/);
  for (const [p, s] of INTS) for (const [u, w] of [[2, 3], [-1, 4]]) { const env = { [a]: p, [b]: u, [c]: s, [e]: w, [x]: p / u, [y]: s / w, z: u * w }; linesHold(L, env); const fr = maths(L[1]).at(-1); assert.ok(kit.near(value(fr, env), value(tgt, env)), fr); }
});
each('package-the-witness', (q) => {
  const [d, x, y, j, k, tgt] = get(q.ask, /^Suppose \$(\w) \\mid (\w)\$ and \$\w \\mid (\w)\$, unpacked as \$\w = \w(\w)\$ and \$\w = \w(\w)\$ .* you must write \$(.*) = \w+\$ for/);
  only(q, (o) => [[2, 3, 5], [-3, 4, 1], [5, -2, 7], [4, 1, -1]].every(([dv, a, b]) => { const env = { [d]: dv, [j]: a, [k]: b, [x]: dv * a, [y]: dv * b }; return kit.near(dv * value(get(o, /^\$w = (.*)\$$/)[0], env), value(tgt, env)); }));
});
const NS = span(-3000, 3000), condOf = (s) => { const f = kit.read(maths(s)[0]); return (n) => Boolean(f({ n })); };
each('redundant-conditions', (q, at) => {
  if (!at) { const cs = items(q).map(condOf); return str(q, tf(cs.map((c, i) => NS.every((n) => c(n) || !cs.every((d, j) => j === i || d(n)))))); }
  const cs = [...q.ask.matchAll(/\(\d\) (\$[^$]*\$)/g)].map((m) => condOf(m[1])), fine = NS.map((n) => cs.every((c) => c(n))); assert.equal(cs.length, 4);
  let best = 4; for (let m = 0; m < 16; m++) { const S = cs.filter((_, i) => (m >> i) & 1); if (S.length < best && NS.every((n, i) => S.every((c) => c(n)) === fine[i])) best = S.length; }
  num(q, best);
});

covered(4, 6);
