// What the second-pass checks share: reading a question, running its pseudocode, and judging a proof line by line.
import assert from 'node:assert/strict';

export const plain = (s) => String(s).replace(/−/g, '-').replace(/·/g, '*');
export const ints = (s) => (plain(s).match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
export const grab = (s, re) => { const m = plain(s).match(re); assert.ok(m, `cannot read ${re} in: ${s}`); return m.slice(1).map((x) => (x === undefined || x === '' ? x : Number.isNaN(Number(x)) ? x : Number(x))); };
export const lists = (s) => [...plain(s).matchAll(/\[([^\]]*)\]/g)].map((m) => ints(m[1]));
/** The array written as "A = [3, 1, 2]" (or under another name). */
export const arr = (s, name = 'A') => ints(grab(s, new RegExp(`${name} = \\[([^\\]]*)\\]`))[0]);
/** A coefficient that is left out when it is 1. */
export const co = (x) => Number(x || 1);
export const add =(a) => a.reduce((x, y) => x + y, 0);
export const upto = (n, from = 0) => Array.from({ length: Math.max(0, n - from) }, (_, i) => i + from);
export const sorted = (a) => [...a].sort((x, y) => x - y);
export const perm = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perm(a.filter((_, j) => j !== i)).map((p) => [x, ...p])));
export const twos = (a) => a.flatMap((x, i) => a.slice(i + 1).map((y) => [x, y]));
export const close = (a, b, t = 1e-9) => assert.ok(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${a} is not ${b}`);
export const rows = (q) => q.show.table.rows.map((x) => x.map((y) => (typeof y === 'string' ? plain(y) : y)));
export const graphOf = (q) => ({ V: q.show.graph.nodes.map((n) => n.id), E: q.show.graph.edges.map(([a, b, w]) => [a, b, w === undefined ? 1 : Number(plain(w))]), dir: q.show.graph.directed });
export const H = (a, b) => add(upto(b + 1, a).map((k) => 1 / k));

/**
 * Runs the pseudocode a question shows. Arrays are 1-indexed; `for i = a to b:`, `for i = a downto b:`, `while`, `if`, `else:`,
 * `swap x, y`, `return`, and `def f(a, b):` are understood. A loop that passes 20,000 steps returns 'never stops'.
 */
export function runCode(code, env = {}, call) {
  const lines = code.split('\n').filter((l) => l.trim()), names = new Set();
  const expr = (e) => e.replace(/\bNIL\b/g, '"NIL"').replace(/\band\b/g, '&&').replace(/\bor\b/g, '||').replace(/\bnot\b/g, '!').replace(/\bfloor\(/g, 'Math.floor(').replace(/\bceil\(/g, 'Math.ceil(').replace(/\bmax\(/g, 'Math.max(').replace(/\bmin\(/g, 'Math.min(').replace(/\binf\b/g, 'Infinity');
  let out = '', depth = 0; const fns = [];
  for (const l of lines) {
    const pad = l.match(/^ */)[0].length / 4, t = l.trim(); while (depth > pad) { out += '}'; depth--; } let m;
    if ((m = t.match(/^def (\w+)\((.*)\):$/))) { out += `function ${m[1]}(${m[2]}){`; fns.push(m[1]); depth = pad + 1; }
    else if ((m = t.match(/^for (\w+) = (.*) downto (.*):$/))) { out += `for (let ${m[1]} = ${expr(m[2])}; ${m[1]} >= ${expr(m[3])}; ${m[1]}--) { tick();`; depth = pad + 1; }
    else if ((m = t.match(/^for (\w+) = (.*) to (.*):$/))) { out += `for (let ${m[1]} = ${expr(m[2])}, end$ = ${expr(m[3])}; ${m[1]} <= end$; ${m[1]}++) { tick();`; depth = pad + 1; }
    else if ((m = t.match(/^while (.*):$/))) { out += `while (${expr(m[1])}) { tick();`; depth = pad + 1; }
    else if ((m = t.match(/^if (.*):$/))) { out += `if (${expr(m[1])}) {`; depth = pad + 1; }
    else if (t === 'else:') { out += 'else {'; depth = pad + 1; }
    else if ((m = t.match(/^swap (.*), (.*)$/))) out += `[${m[1]}, ${m[2]}] = [${m[2]}, ${m[1]}];`;
    else if ((m = t.match(/^return ?(.*)$/))) out += `return ${expr(m[1]) || 'undefined'};`;
    else { const v = t.match(/^(\w+) = /); if (v) names.add(v[1]); out += `${expr(t)};`; }
  }
  out += '}'.repeat(depth);
  const args = Object.keys(env), locals = [...names].filter((x) => !args.includes(x));
  const body = `let steps = 0; const tick = () => { if (++steps > 20000) throw new Error('never stops'); }; ${locals.length && !fns.length ? `let ${locals.join(', ')};` : ''} ${fns.length ? out.replace(/function (\w+)\(([^)]*)\)\{/g, (m0) => `${m0} var ${locals.join(', ') || '_'};`) + `; return ${call};` : out}`;
  try { return new Function(...args, body)(...Object.values(env)); } catch (e) { if (e.message === 'never stops') return 'never stops'; throw e; }
}
/** An array as the pseudocode sees it: A[1] is the first element. */
export const one = (a) => [undefined, ...a];

/**
 * Judges a `flaw` question line by line. rules: [pattern, verdict, reason pattern]. Every line must match exactly one rule;
 * verdict is true, false or a function of (match, line) that works the line's claim out. Exactly the line named `bad` may fail,
 * and the reason marked right must be the one that rule expects.
 */
export function judgeFlaw(q, rules, where = '') {
  assert.equal(q.kind, 'flaw'); let firstBad = -1, why = null;
  q.lines.forEach((line, i) => {
    const hits = rules.filter(([re]) => re.test(plain(line))); assert.equal(hits.length, 1, `${where}: line ${i} matches ${hits.length} rules: ${line}`);
    const [re, verdict, reason] = hits[0], ok = typeof verdict === 'function' ? Boolean(verdict(plain(line).match(re), line)) : verdict;
    if (!ok && firstBad < 0) { firstBad = i; why = reason; }
    if (!ok) assert.equal(i, firstBad, `${where}: two lines fail: ${q.lines[firstBad]} // ${line}`);
  });
  assert.equal(q.bad, firstBad, `${where}: says line ${q.bad}, checked ${firstBad}\n${q.claim}\n${q.lines.join('\n')}`);
  if (firstBad < 0) { assert.equal(q.right, -1); return null; }
  assert.ok(why, `${where}: no reason pattern for ${q.lines[firstBad]}`);
  const fits = q.because.map((b, i) => (why.test(plain(b)) ? i : -1)).filter((i) => i >= 0);
  assert.deepEqual(fits, [q.right], `${where}: the reason marked right is not the one expected: ${q.because.join(' | ')}`);
  return null;
}
