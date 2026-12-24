// Checks of the deeper pass, chapters 17 to 20. Numbered statements are evaluated for many values; recursions and hotels
// are run; contracts are tested on the terms of the sequence.
// Not checked by machine: wording of steps and reasons, and the lines of the proofs about lists, primes, polygons,
// bars and limits that only say something in words (their order is checked for links between the lines).
import { assert, covered, each, get, items, kit, maths, only, span, str } from './dkit.js';

const n0 = (s) => Number(s), isEq = (t) => /=|<|>|\\ge|\\le/.test(t) && !/varepsilon|delta|lim|\\to/.test(t);

// ---------- 17
each('steps-with-spare-algebra', (q) => {
  kit.checkOrder(q); const [k] = get(q.claim, /\b(?:divides|Let) \$(?:\d+\^)?\(?(\w)/), T = q.lines.flatMap(maths).filter(isEq), first = maths(q.lines[0]).find(isEq), m = first.match(/^(.*) = (\d+)(\w)$/), c = q.claim.match(/then \$(\d+)\$ divides \$(.*)\$\.$/);
  for (const kv of span(1, 6)) { const e = { [k]: kv }; if (m) { const v = kit.read(m[1], '')(e) / n0(m[2]); if (!Number.isInteger(v)) continue; e[m[3]] = v; } else if (!kit.read(first, '')(e)) continue; T.forEach((t) => assert.ok(kit.read(t, '')(e), `${t} at ${kv}: ${q.lines.join('\n')}`)); if (c) assert.equal(kit.read(c[2], '')(e) % n0(c[1]), 0); }
  // the line of pure algebra must hold even where the assumption fails
  if (m) { const id = maths(q.lines[1]).find(isEq); for (const kv of span(1, 5)) assert.ok(kit.read(id, '')({ [k]: kv }), id); assert.ok(kit.read(m[1], '')({ [k]: 3 }) !== undefined); } else { const f = maths(q.lines[2]).filter(isEq); for (const kv of span(1, 60)) f.forEach((t) => assert.ok(kit.read(t, '')({ [k]: kv }), t)); }
}, 60);
// the first line that fails, found from what the claim says: every claim is false except the bound
const FALSE17 = [
  [/^In any group of/, /^The two groups of/, () => true], [/^If \$(\w)\$ and \$(\w)\$ are positive integers and the larger/, /are positive integers, and the larger/, () => true], [/ = 0\$ for every integer/, /^Write \$(\w) \+ 1 = (\w) \+ (\w)\$/, (q) => kit.read(get(q.claim, /^\$(.*) = 0/)[0], '')({ [get(q.claim, /(\w) = 0/)[0]]: 1 }) !== 0],
  [/ is even for every/, /^So the claim holds for every/, (q) => { const t = get(q.claim, /^\$(.*)\$ is even/)[0], v = t[0]; return span(1, 9).every((x) => kit.read(t, '')({ [v]: x }) % 2 === 1); }],
];
each('false-inductions', (q) => {
  const hit = FALSE17.find(([re]) => re.test(q.claim)); if (hit) { assert.ok(hit[2](q)); return assert.deepEqual(q.lines.map((l) => hit[1].test(l)).indexOf(true), q.bad, q.claim); }
  const v = get(q.claim, /> (\w)\$/)[0], w = get(q.lines[1], /> (\w)\$/)[0], bad = q.lines.map((l) => span(1, 7).every((x) => maths(l).filter((t) => isEq(t) && !/\\ge 1$|= 1$/.test(t)).every((t) => kit.read(t, '')({ [v]: x, [w]: x })))).indexOf(false); assert.equal(q.bad, bad, q.lines.join('\n'));
}, 80);

// ---------- 18
each('strong-steps', (q) => {
  kit.checkOrder(q); const L = q.lines, num = (t, e) => { let v; try { v = kit.read(t, '')(e); } catch { return true; } return typeof v === 'boolean' ? v : true; }, all = (envs) => envs.forEach((e) => L.forEach((l) => maths(l).filter(isEq).forEach((t) => assert.ok(num(t, e), `${t} fails for ${JSON.stringify(e)}: ${L.join('\n')}`))));
  if (/product of primes/.test(q.claim)) { const [k] = get(q.claim, /number \$(\w) \+ 1/), [a, b] = get(L[1], /= (\w)(\w)\$/); all(span(2, 9).flatMap((x) => span(2, 9).map((y) => ({ [a]: x, [b]: y, [k]: x * y - 1 })))); }
  else if (/powers of/.test(q.claim)) { const [m, r, k] = get(L[0], /\$2\^(\w)\$.*\$(\w) = (\w) \+ 1/); all(span(3, 60).filter((n) => Math.log2(n) % 1).map((n) => { const e = Math.floor(Math.log2(n)); return { [k]: n - 1, [m]: e, [r]: n - 2 ** e }; })); }
  else if (/polygon/.test(q.claim)) { const [a, b] = get(L[0], /\$(\w)\$ and \$(\w)\$ corners/), [k] = get(q.claim, /step for \$(\w) \+ 1/); all(span(4, 12).flatMap((n) => span(2, n - 2).map((j) => ({ [k]: n - 1, [a]: j + 1, [b]: n - j + 1 })))); const s = get(L[3], /get \$(.*)\$ alto/)[0]; assert.equal(kit.read(s, '')({ [a]: 5, [b]: 6 }), 3 + 4); }
  else if (/chocolate/.test(q.claim)) { const [a, b, n] = get(L[0], /(\w) \+ (\w) = (\w)\$/); all(span(1, 6).flatMap((x) => span(1, 6).map((y) => ({ [a]: x, [b]: y, [n]: x + y })))); assert.ok(L[3].endsWith(`which is $${n} - 1$.`)); }
});
// Count by trying: the first cases that the step cannot reach
each('cases-by-hand', (q) => str(q, items(q).map((s) => { const refs = maths(s).slice(1).filter((t) => t[0] === 'P' || /P\(/.test(t)).flatMap((t) => (/dots/.test(t) ? ['all'] : [t])), v = get(s, /^\$P\((\w)\)/)[0]; const ok = (n) => refs.every((t) => { if (t === 'all') return n > 1; const x = kit.read(t.slice(2, -1).replace(/\\lfloor (.*) \/ (\d+) \\rfloor/, '$1 / $2').replace(/\\lceil (.*) \/ (\d+) \\rceil/, '$1 / $2'), '')({ [v]: n }), y = /lfloor/.test(t) ? Math.floor(x) : /lceil/.test(t) ? Math.ceil(x) : x; return y >= 1 && y < n; }); const bad = span(1, 60).filter((n) => !ok(n)); assert.deepEqual(bad, span(1, bad.length)); return bad.length; }).join('')));
each('does-it-stop', (q) => str(q, items(q).map((s) => {
  const v = get(q.ask, /number \$(\w) \\ge 0/)[0], c = s.match(/^\$\w\(\w\)\$ is given for \$\w (<|\\le|\\ge) (\d+)\$/), given = c ? (n) => ({ '<': n < n0(c[2]), '\\le': n <= n0(c[2]), '\\ge': n >= n0(c[2]) })[c[1]] : (assert.match(s, /^\$\w\(0\)\$ is given/), (n) => n === 0);
  const val = (t, n) => { const m = t.match(/^\\l(floor|ceil) \w \/ (\d+) \\r/); return m ? Math[m[1]](n / n0(m[2])) : kit.read(t.replace(' / ', ' \\cdot 1 / '), '')({ [v]: n }); };
  const two = s.match(/calls \$\w\((.*?)\)\$ for even .* and \$\w\((.*?)\)\$ for odd/), one = s.match(/calls \$\w\((.*)\)\$$/), next = (n) => (two ? val(n % 2 ? two[2] : `${v} / 2`, n) : val(one[1], n));
  const ends = (n) => { for (let i = 0; i < 400; i++) { if (given(n)) return true; if (n < 0) return false; n = next(n); } return false; }; return span(0, 60).every(ends) ? 'S' : 'N';
}).join('')));

// ---------- 19
each('prove-countability', (q) => kit.checkOrder(q));
// A digit rule is safe when its new digit never agrees with the old one and it cannot write only 9s or only 0s.
each('safe-diagonal-rules', (q) => only(q, (o) => { const f = (d) => { let m = o.match(/_n = (\d)\$ if \$d_\{nn\} = (\d)\$, and \$\w_n = (\d)\$/); if (m) return d === n0(m[2]) ? n0(m[1]) : n0(m[3]); m = o.match(/9 - d_/); return m ? 9 - d : (assert.match(o, /d_\{nn\} \+ 1/), (d + 1) % 10); }, out = span(0, 9).map(f); return out.every((x, d) => x !== d) && !out.includes(9) && !out.includes(0); }));
each('full-hotel', (q) => {
  const v = get(q.options[0], /^Room \$(\w)\$/)[0], some = q.ask.match(/all taken\. \$(\d+)\$ new guests/), wants = q.ask.match(/guest \$j\$ will take room \$(.*?)\$/), N = 2500, gone = q.ask.match(/rooms \$1\$ to \$(\d+)\$ leave/);
  only(q, (o) => { const t = get(o, /moves to room \$(.*)\$$/)[0], fl = t.match(/^(?:\w \+ )?\\lfloor (.*) \/ (\d+) \\rfloor$/), f = (n0_) => ((n) => (fl ? (/\+ \\l/.test(t) ? n : 0) + Math.floor(kit.read(fl[1], '')({ [v]: n }) / n0(fl[2])) : kit.read(t, '')({ [v]: n })))(gone ? n0_ + n0(gone[1]) : n0_), got = span(1, N).map(f); if (got.some((x) => x < 1) || new Set(got).size < N) return false; const free = span(1, N).filter((x) => !got.includes(x)), take = gone ? [] : some ? null : span(1, N).map((j) => kit.read(wants[1], '')({ j })).filter((x) => x <= N); return some ? free.length === n0(some[1]) : String(free) === String(take); });
});

// ---------- 20
each('limit-proofs-in-order', (q) => {
  kit.checkOrder(q); const L = q.lines; let m;
  const lines = (env) => L.forEach((l) => maths(l).filter((t) => /=|<|>/.test(t) && !/^\\varepsilon > 0$|^\\delta = /.test(t) && !/f\(x\)/.test(t)).forEach((t) => assert.ok(kit.read(t.replace(/\\varepsilon/g, 'E').replace(/\\delta/g, 'D'), '')(env), `${t} at ${JSON.stringify(env)}: ${L.join('\n')}`)));
  if ((m = q.claim.match(/^\$\\frac\{(\d*)n \+ (\d+)\}\{n \+ (\d+)\} \\to (\d+)\$/))) { const [a, b, c, lim] = [m[1] === '' ? 1 : n0(m[1]), ...m.slice(2).map(n0)]; assert.equal(a, lim); for (const E of [2, 0.3, 0.01]) { const N = Math.floor(kit.read(get(L[1], /N > (.*)\$\.$/)[0].replace(/\\varepsilon/g, 'E'), '')({ E })) + 1; for (const n of [N, N + 1, 3 * N + 7]) { assert.ok(Math.abs((a * n + b) / (n + c) - lim) < E); lines({ E, N, n }); } } return; }
  if ((m = q.claim.match(/^\$f\(x\) = (.*)\$ is continuous at \$(-?\d+)\$/))) { const f = kit.read(m[1], ''), c = n0(m[2]), sq = /x\^2/.test(m[1]); for (const E of [30, 1, 0.02]) { const D = sq ? Math.min(1, E / n0(get(L[0], /\{\\varepsilon\}\{(\d+)\}/)[0])) : E / n0(get(L[1], /\{\\varepsilon\}\{(\d+)\}/)[0]); for (const s of [-0.999, -0.4, 0.3, 0.999]) { const x = c + s * D; assert.ok(Math.abs(f({ x }) - f({ x: c })) < E); lines({ E, D, x }); if (!sq) { const [r, k] = get(L[3], /\| = (\d+)(\|.*\|)\$\.$/); assert.ok(kit.near(Math.abs(f({ x }) - f({ x: c })), n0(r) * kit.read(k, '')({ x }))); } } } return; }
});
// Contracts on the terms themselves: "small for ever", "zero for ever", "small again and again", "bounded".
each('which-contract', (q) => {
  const body = q.ask.slice(4, q.ask.indexOf('. Which')), a = get(body, /^\$(\w)_n/)[0], P = [...body.matchAll(/\$\w_n = ([^$]*?)\$(?: for (?:(even|odd) \$n\$|\$n (<|\\ge) (\d+)\$))?/g)].map((m) => [kit.read(m[1], ''), m[2], m[3], n0(m[4] ?? 0)]);
  const f = (n) => { const p = P.find(([, par, c, s]) => (par ? (par === 'even') === (n % 2 === 0) : c ? (c === '<' ? n < s : n >= s) : true)); return Math.abs(p[0]({ n })); }, late = [...span(1000, 1050), ...span(100000, 100050), ...span(1e7, 1e7 + 50)].map((n) => [n, f(n)]), end = late.slice(-51).map((x) => x[1]);
  const kinds = { AEA: end.every((v) => v < 1e-5), EAA: end.every((v) => v === 0), AAE: end.some((v) => v < 1e-5), EEA: Math.max(...end) <= Math.max(...late.slice(0, 51).map((x) => x[1])) + 1, AEB: [1, 7, 60, 900].every((N) => Number.isFinite(Math.max(...span(1, N).map(f)))) };
  assert.ok(q.ask.includes(`with $e > 0$ and $S$ short for $|${a}_n| < e$`));
  str(q, items(q).map((s) => { const t = maths(s)[0].replace(/\\forall e/, 'A').replace(/\\exists e/, 'E').replace(/\\exists N/, 'E').replace(/\\forall N/, 'A').replace(/\\forall n \\ge N/, 'A').replace(/\\exists n \\ge N/, 'E').replace(/\\forall n \\le N/, 'B'), key = t.split(':')[0].replace(/\\;|\s/g, ''); assert.ok(key in kinds && t.endsWith(': S'), t); return kinds[key] ? 'T' : 'F'; }).join(''));
}, 80);
covered(17, 20);
