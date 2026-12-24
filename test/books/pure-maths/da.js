// Checks of the deeper pass, chapters 1 to 3. Everything is read from the words and TeX shown to the player.
// Not checked by machine: the wording of the worked steps and of the reasons offered for a flaw.
// classify-expressions and jobs-of-is are checked against rules written here (free letters, relation signs, the
// grammar of the sentence), which is a second opinion and not a proof.
import { assert, bad, covered, each, get, holds, items, kit, maths, num, only, right, span, str, tf, value } from './dkit.js';

// ---------- 1
const sumClaim = (q) => { const [i, term, F] = get(q.claim, /\\sum_\{(\w)=1\}\^\{n\} \((.*?)\) = (.*?)\$ for/); let S = 0; const T = (n) => value(F, { n }); for (let n = 1; n <= 8; n++) { S += value(term, { [i]: n }); assert.ok(Math.abs(S - T(n)) < 1e-9, q.claim); } return { i, term, T }; };
each('telescope-a-sum', (q, at) => {
  const { i, T } = sumClaim(q), gapIs = (t) => span(1, 6).every((n) => Math.abs(value(t, { [i]: n }) - (T(n) - T(n - 1))) < 1e-9);
  if (!at) { kit.checkOrder(q); assert.ok(gapIs(get(q.lines[1], /= ([^$=]+)\$\.$/)[0]), q.lines[1]); assert.equal(T(0), 0); return; }
  if (/^For \$n = 1\$/.test(q.lines[0])) { q.lines.slice(0, 3).forEach((l, k) => { const [n, a, b] = kit.ints(l); assert.deepEqual([n, a, b], [k + 1, T(k + 1), T(k + 1)]); }); return bad(q, 3); }
  if (!gapIs(get(q.lines[1], /= ([^$=]+)\$ for every/)[0])) return bad(q, 1);
  if (!/leaving \$\w\(n\) - \w\(0\)\$\.$/.test(q.lines[3])) return bad(q, 3);
  bad(q, -1);
});
each('hidden-gap', (q, at) => {
  if (!at) { const p = kit.pairsIn(q.ask).slice(-4); let s = 0; p.forEach(([x, y], k) => { const [u, v] = p[(k + 1) % 4]; s += x * v - y * u; }); return num(q, Math.abs(s) / 2); }
  const [p, g2, k] = get(q.ask, /g_1 = (\d+)\$, \$g_2 = (\d+)\$.*side \$g_\{(\d+)\}\$/).map(BigInt), g = [0n, p, g2]; for (let n = 3n; n <= k + 1n; n++) g.push(g[n - 1n] + g[n - 2n]);
  num(q, Number(g[k - 1n] * g[k + 1n] - g[k] * g[k]));
});

// ---------- 2
const kindOf = (s) => {
  if (/^(Let|Solve|Choose|Suppose|Simplify)\b/.test(s)) return 'I';
  if (/^\$\d+ \\(subseteq|cap)|^If \$\d+ \/ \d+\$|is (true|false)$|\\mid \d+\) \+|\\\} < \d+\$$/.test(s)) return 'E';
  const t = s.replace(/\\\{[a-z] \\in[^}]*\}[^}]*\\\}/g, 'SET').replace(/_\{[^}]*\}/g, '');
  if (!/=|<|>|\\mid|\\in|\\subseteq|\\ge|is prime|is a square number|is odd|For every|There is/.test(t)) return 'T';
  const bound = [...t.matchAll(/(?:For every real|There is an integer) \$([a-z])\$/g)].map((m) => m[1]), letters = maths(t).join(' ').replace(/\\[a-zA-Z]+/g, '').match(/[a-z]/g) ?? [];
  return letters.some((l) => !bound.includes(l)) ? 'P' : 'S';
};
each('classify-expressions', (q) => str(q, items(q).map(kindOf).join('')));
const Qs = span(1, 12).flatMap((d) => span(-240, 240).map((n) => n / d)), WORLD = { N: span(1, 200), Z: span(-200, 200), Q: Qs, R: [...Qs, ...span(1, 60).flatMap((k) => [Math.sqrt(k), -Math.sqrt(k), Math.cbrt(k), -Math.cbrt(k)])] };
each('quantify-over-domains', (q) => str(q, tf(items(q).map((s) => { const [quant, d, p] = get(s, /^\$\\(exists|forall) x \\in \\mathbb\{(\w)\},\\; (.*)\$$/), f = read1(p); return quant === 'exists' ? WORLD[d].some(f) : WORLD[d].every(f); }))));
const read1 = (p) => (x) => holds(p, { x });
each('jobs-of-is', (q) => str(q, items(q).map((s) => (/^(Every|A|An) /.test(s) ? 'S' : / is the |^The largest|^\$[^$]*\$ is \$[^$]*\$$/.test(s) ? 'E' : 'M')).join('')));

// ---------- 3
/** The free letters of a TeX expression, by following the scope of each binder. */
function freeOf(src) {
  const s = src.replace(/\\left|\\right/g, ''), out = new Set(); let i = 0;
  const add = (set, minus) => { for (const x of set) if (x !== minus) out.add(x); };
  const close = (j, open, shut) => { let d = 0; for (let k = j; k < s.length; k++) { if (s[k] === open) d++; else if (s[k] === shut && --d === 0) return k; } throw new Error(`unbalanced: ${s}`); };
  const brace = (j) => { assert.equal(s[j], '{', s); const e = close(j, '{', '}'); return [s.slice(j + 1, e), e + 1]; };
  while (i < s.length) {
    const rest = s.slice(i); let m;
    if ((m = /^\\(forall|exists) ([a-z]) \\in \\mathbb\{R\},\\; /.exec(rest))) { add(freeOf(rest.slice(m[0].length)), m[2]); return out; }
    if ((m = /^\\(sum|lim)_/.exec(rest))) {
      const [sub, j] = brace(i + m[0].length), v = sub[0]; let k = j;
      if (m[1] === 'sum') { const [top, j2] = brace(j + 1); add(freeOf(top)); k = j2; }
      while (s[k] === ' ') k++;
      let end = s.length;
      if (s[k] === '(') end = close(k, '(', ')') + 1; else { let d = 0; for (let p = k; p < s.length; p++) { if ('{(['.includes(s[p])) d++; else if ('})]'.includes(s[p])) { if (!d) { end = p; break; } d--; } else if (!d && /^ [+=<] /.test(s.slice(p, p + 3))) { end = p; break; } } }
      add(freeOf(s.slice(k, end)), v); i = end; continue;
    }
    if (/^\\int_/.test(rest)) { const [lo, j] = brace(i + 5), [hi, k] = brace(j + 1), e = s.indexOf('\\,d', k); add(freeOf(lo)); add(freeOf(hi)); add(freeOf(s.slice(k, e)), s[e + 3]); i = e + 4; continue; }
    if ((m = /^\\\{([a-z]) \\in \\mathbb\{R\} : /.exec(rest))) { const e = s.indexOf('\\}', i); add(freeOf(s.slice(i + m[0].length, e)), m[1]); i = e + 2; continue; }
    if (s[i] === '[') { const e = close(i, '[', ']'); add(freeOf(s.slice(i + 1, e))); i = e + 1; continue; }
    if (s[i] === '\\') { i += /^\\[a-zA-Z]+|^\\./.exec(rest)[0].length; continue; }
    if (/[a-z]/.test(s[i])) out.add(s[i]); i++;
  }
  return out;
}
each('free-letters', (q) => { const f = [...freeOf(get(q.ask, /free in \$(.*)\$\?$/)[0])].sort(); str(q, f.length ? f.join(' ') : 'none'); }, 80);
const prefix = (s) => [...s.matchAll(/\\(forall|exists) (\w)/g)].map((m) => [m[2], m[1]]);
const lettersIn = (o) => maths(o).sort().join('');
each('variable-roles', (q, at) => {
  const c = get(q.ask, /Let \$(\w)\$ be/)[0], pre = prefix(q.ask);
  if (!at) { const v = get(q.ask, /must choose \$(\w)\$/)[0], k = pre.findIndex((p) => p[0] === v); assert.equal(pre[k][1], 'exists'); const want = [c, ...pre.slice(0, k).map((p) => p[0])].sort().join(''); return only(q, (o) => lettersIn(o) === want); }
  const v = get(q.ask, /role of \$(\w)\$/)[0], quant = pre.find((p) => p[0] === v)[1], given = /You are given/.test(q.ask);
  right(q, given ? (quant === 'forall' ? /^You choose/ : /^It is handed/) : quant === 'forall' ? /^It is arbitrary/ : /^You choose/);
});
each('scope-errors', (q, at) => {
  const L = q.lines, d = { kind: / \+ \w = -?\d+\$\.$/.test(q.claim) ? (/^For every/.test(q.claim) ? 'each' : 'late') : /\\subseteq/.test(q.claim) ? 'leak' : 'share' };
  if (d.kind === 'late') { const [x, y, c] = get(q.claim, /every real number \$(\w)\$, \$\w \+ (\w) = (-?\d+)\$/); assert.notEqual(Number(c) - 0, Number(c) - 1); assert.ok(L[1].includes(`$${y} = `) && L[1].includes(x)); return bad(q, 3); }
  if (d.kind === 'each') {
    const [lhs, y, c] = get(q.claim, /with \$(.*) \+ (\w) = (-?\d+)\$\.$/), x = get(q.claim, /real number \$(\w)\$ there/)[0];
    const w = L[1].match(/[Cc]hoose \$\w = ([^$]+)\$/)[1], extra = (w.match(/[a-z]/g) ?? []).filter((l) => l !== x);
    const one = L[1].match(/take \$\w = (\d+)\$/); if (one) { assert.equal(value(lhs, { [x]: Number(one[1]) }) + Number(w), Number(c)); return bad(q, 3); } // one value: the lines hold for it, until "arbitrary"
    if (extra.length) return bad(q, 1);
    const ok = span(-3, 3).every((t) => kit.said(L[2]).every((st) => holds(st, { [x]: t, [y]: value(w, { [x]: t }) })));
    return bad(q, ok ? -1 : 2);
  }
  if (d.kind === 'leak') { const [A, B] = get(q.claim, /Let \$(\w) \\subseteq (\w)\$/); if (!new RegExp(`there is an element \\$\\w\\$ of \\$${A}\\$\\.$`).test(L[0])) return bad(q, 0); if (!new RegExp(`this \\$\\w\\$ is also in \\$${B}\\$\\.$`).test(L[1])) return bad(q, 1); return bad(q, -1); }
  const [x, y, m, expr] = get(q.claim, /integers \$(\w)\$ and \$(\w)\$ are multiples of \$(\d+)\$, then so is \$(.*)\$\.$/), j = get(L[0], /= \d+(\w)\$\.$/)[0], k2 = get(L[1], /= \d+(\w)\$\.$/)[0];
  if (j === k2) return bad(q, 1);
  const eq = maths(L[2])[0], ok = [[1, 2], [3, -1], [0, 5], [-2, 7]].every(([a, b]) => holds(eq, { [x]: m * a, [y]: m * b, [j]: a, [k2]: b }));
  assert.ok(eq.startsWith(expr)); bad(q, ok ? -1 : 2); void at;
});

covered(1, 3);
