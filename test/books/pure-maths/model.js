// Checks a proof by trying it: every line is read from the TeX shown to the player and evaluated in small models
// (finite sets, functions between them, numbers). Nothing here looks at how the book made the proof.
//
//   proofs('skill-id', [{ claim: String.raw`If $A \subseteq B$, then ...`, models: () => [env, ...], el: [0, 1, 2] }, ...])
//
// The letters in `claim` stand for whatever letters the player sees. A line that begins with Let, Suppose or Assume is
// taken as an assumption. A line that begins with Choose, or says "some", brings in new letters, and there must be
// a value for them in every model. Any other line must hold in every model that is left. In a broken proof the lines
// before the marked one must hold and the marked one must fail in some model.
import test from 'node:test';
import assert from 'node:assert/strict';
import { each, kit, maths } from './dkit.js';

const keyOf = (v) => (v?.set ? v.k : Array.isArray(v) ? `(${v.map(keyOf).join(',')})` : String(v));
/** A set of values, which may be numbers, pairs (arrays) or sets. */
export const S = (xs) => { const m = new Map(); for (const x of xs) m.set(keyOf(x), x); return { set: true, m, k: `{${[...m.keys()].sort().join(',')}}` }; };
export const els = (s) => [...s.m.values()];
export const inSet = (x, s) => s.m.has(keyOf(x));
export const power = (s) => { const e = els(s); return S(Array.from({ length: 2 ** e.length }, (_, b) => S(e.filter((_, i) => (b >> i) & 1)))); };
export const subsetsOf = (xs) => els(power(S(xs)));
/** A function given by its list of values on a domain: fn([0, 1], S([0, 1, 2]), [2, 2]). */
export const fn = (dom, cod, vals) => ({ fn: true, dom: S(dom), cod, at: new Map(dom.map((d, i) => [keyOf(d), vals[i]])) });
export const fnsBetween = (dom, cod) => kit.tuples(els(S(cod)), dom.length).map((v) => fn(dom, S(cod), v));
const call = (f, x) => { if (!f?.fn) throw new Error('not a function'); if (x?.set && !f.at.has(keyOf(x))) return S(els(x).map((y) => call(f, y))); const v = f.at.get(keyOf(x)); if (v === undefined) throw new Error('outside the domain'); return v; };
const comp = (g, f) => fn(els(f.dom), g.cod, els(f.dom).map((x) => call(g, call(f, x))));
const same = (a, b) => (a?.fn && b?.fn ? els(a.dom).every((x) => keyOf(call(a, x)) === keyOf(call(b, x))) : typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-9 : keyOf(a) === keyOf(b));
const RELS = { '=': same, '\\ne': (a, b) => !same(a, b), '\\in': (a, b) => inSet(a, need(b)), '\\notin': (a, b) => !inSet(a, need(b)), '\\subseteq': (a, b) => els(need(a)).every((x) => inSet(x, need(b))), '\\not\\subseteq': (a, b) => !els(need(a)).every((x) => inSet(x, need(b))), '\\subsetneq': (a, b) => els(need(a)).every((x) => inSet(x, need(b))) && a.k !== b.k, '\\ni': (a, b) => inSet(b, need(a)) };
const need = (s) => { if (!s?.set) throw new Error('not a set'); return s; };
const OPS = { '\\cap': (a, b) => S(els(need(a)).filter((x) => inSet(x, need(b)))), '\\cup': (a, b) => S([...els(need(a)), ...els(need(b))]), '\\setminus': (a, b) => S(els(need(a)).filter((x) => !inSet(x, need(b)))), '\\triangle': (a, b) => S([...els(a).filter((x) => !inSet(x, b)), ...els(b).filter((x) => !inSet(x, a))]), '\\times': (a, b) => S(els(need(a)).flatMap((x) => els(need(b)).map((y) => [x, y]))), '\\circ': comp };

/** Evaluate a statement or a term about sets and functions. Throws when it is not in this small language. */
export function evalSet(src, env) {
  // relations given with the model: env.rel for \sim, env.rel2 for \approx, env.le for \preceq; [a] is the class of a
  const REL = { ...RELS, '\\sim': (a, b) => env.rel(a, b), '\\approx': (a, b) => env.rel2(a, b), '\\preceq': (a, b) => env.le(a, b), '\\prec': (a, b) => env.le(a, b) && !same(a, b) };
  const T = src.replace(/\\left|\\right|\\bigl|\\bigr|\\,|\\;/g, '').match(/\\not\\subseteq|\\mathcal\s*P|\\operatorname\{im\}|\^\{-1\}|\^c|_\{?\w+\}?|\\[{}]|\\[a-zA-Z]+|\d+|[a-zA-Z]|[^\s]/g) ?? []; let i = 0;
  const eat = (t) => { if (T[i] !== t) throw new Error(`expected ${t} in ${src}`); i++; };
  const name = () => { let n = T[i++]; if (T[i]?.startsWith('_')) n += T[i++].replace(/[{}]/g, ''); return n; };
  const atom = () => {
    const t = T[i];
    if (t === '(') { i++; const a = expr(); if (T[i] === ',') { i++; const b = expr(); eat(')'); return [a, b]; } eat(')'); return apply(a); }
    if (t === '\\{') { i++; const out = []; while (T[i] !== '\\}') { out.push(expr()); if (T[i] === ',') i++; } i++; return S(out); }
    if (t === '\\emptyset') { i++; return S([]); }
    if (t === '[' && env.rel) { i++; const a = expr(); eat(']'); return S(els(env.U).filter((x) => env.rel(x, a))); }
    if (/^\\mathcal/.test(t)) { i++; eat('('); const a = expr(); eat(')'); return power(need(a)); }
    if (/^\\operatorname/.test(t)) { i++; eat('('); const a = expr(); eat(')'); return S(els(a.dom).map((x) => call(a, x))); }
    if (/^\d+$/.test(t)) { i++; return Number(t); }
    if (/^[a-zA-Z]$/.test(t)) { const n = name(), v = env[n]; if (v === undefined) throw new Error(`no value for ${n} in ${src}`); return apply(v); }
    throw new Error(`cannot read ${t} in ${src}`);
  };
  const apply = (v) => {
    for (;;) {
      if (T[i] === '^c') { i++; v = S(els(env.U).filter((x) => !inSet(x, v))); continue; }
      if (v?.fn && T[i] === '^{-1}') { i++; if (T[i] === '(') { eat('('); const a = expr(); eat(')'); if (a?.set) v = S(els(v.dom).filter((x) => inSet(call(v, x), a))); else { const h = els(v.dom).filter((x) => same(call(v, x), a)); if (h.length !== 1) throw new Error('no inverse here'); v = h[0]; } } else v = fn(els(v.cod), v.dom, els(v.cod).map((y) => els(v.dom).find((x) => same(call(v, x), y)))); continue; }
      if (v?.fn && T[i] === '(') { eat('('); const a = expr(); eat(')'); v = call(v, a); continue; }
      return v;
    }
  };
  const expr = () => { let a = atom(), last = null; while (OPS[T[i]]) { const o = T[i++]; if (last && last !== o) throw new Error(`mixed operations without brackets: ${src}`); if (last && o === '\\setminus') throw new Error(`repeated difference without brackets: ${src}`); last = o; a = OPS[o](a, atom()); } return a; };
  let a = expr(), ok = true, n = 0;
  while (REL[T[i]]) { const f = REL[T[i++]], b = expr(); ok = f(a, b) && ok; a = b; n++; }
  if (i < T.length) throw new Error(`left over: ${T.slice(i).join(' ')} in ${src}`);
  return n ? ok : a;
}
/** Numbers first, sets second. Returns true, false, or undefined when it is not a statement. */
export function statement(t, env, fns = '') {
  const many = t.match(/^(\w(?:, \w)+) (\\in|\\subseteq) (.*)$/); if (many) return many[1].split(', ').every((x) => statement(`${x} ${many[2]} ${many[3]}`, env, fns)); // $a, b \in A$
  let e1; try { const v = evalSet(t, env); if (typeof v === 'boolean') return v; return undefined; } catch (e) { e1 = e; }
  try { const v = kit.read(t, fns)(env); return typeof v === 'boolean' ? v : /=|<|>|\\mid|\\equiv|\\ne|\\ge|\\le/.test(t) ? Boolean(v) : undefined; } catch (e) { throw new Error(`cannot evaluate "${t}": ${e1.message}; ${e.message}`); }
}
const lettersIn = (t) => [...t.replace(/\\mathbb\{.\}|\\mathcal\s*P|\\operatorname\{\w+\}|\\text\{[^}]*\}|\\pmod/g, ' ').replace(/\^c/g, ' ').matchAll(/\\[a-zA-Z]+|([a-zA-Z])(?:_\{?(\w+)\}?)?/g)].filter((m) => m[1]).map((m) => m[1] + (m[2] ? `_${m[2]}` : ''));
/** The truth of a sentence: pieces of maths joined by words, where "or" joins alternatives and "If ..., then ..." is an implication. */
export function truth(line, env, ev) {
  line = line.replace(/(?<!multiple of |and |or |, )\$([^$=<>]+)\$ is a multiple of \$([^$]+)\$/g, (all, a, b) => { try { const v = ev(`${b} \\mid (${a})`, env); return typeof v === 'boolean' ? `$${b} \\mid (${a})$` : all; } catch { return all; } });
  const m = line.match(/^(.*?)\b[Ii]f (.*?), then (.*)$/s); if (m && /\$/.test(m[2])) { const a = truth(m[2], env, ev); return truth(m[1], env, ev) && (!a || truth(m[3], env, ev)); }
  const c = line.match(/^(.*?)\bIn the case (\$[^$]*\$),? (.*)$/s); if (c) { const a = truth(c[2], env, ev); return truth(c[1], env, ev) && (!a || truth(c[3], env, ev)); }
  const no = /(?:Nothing satisfies|No element has) \$([^$]*)\$|\$([^$]*)\$ (?:is impossible|cannot hold|is false|fails)/, h = line.match(no); if (h) return !ev(h[1] ?? h[2], env) && truth(line.replace(no, ''), env, ev);
  const P = line.split('$'), groups = [];
  for (let i = 1; i < P.length; i += 2) { const v = ev(P[i], env); if (v === undefined) continue; if (groups.length && /^,? (?:or|or else) $/.test(P[i - 1])) groups.at(-1).push(v); else groups.push([v]); }
  return groups.every((g) => g.some(Boolean));
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Match a claim against a pattern whose single letters in maths stand for any letters. Gives { pattern letter: letter shown }. */
export function fit(pattern, claim) {
  const seen = [], src = pattern.split('$').map((p, i) => (i % 2 ? p.split(/(\\mathbb\{.\}|\\mathcal\s*P|\\operatorname\{\w+\}|\\text\{[^}]*\}|\\pmod|\\[a-zA-Z]+|\^c|[a-zA-Z])/).map((t) => { if (!/^[a-zA-Z]$/.test(t) || /[UPe]/.test(t)) return esc(t); if (seen.includes(t)) return `\\k<L${t}>`; seen.push(t); return `(?<L${t}>[a-zA-Z])`; }).join('') : esc(p))).join('\\$').replace(/#/g, '\\d+');
  const m = claim.match(new RegExp(`^${src}$`)); return m ? Object.fromEntries(seen.map((s) => [s, m.groups[`L${s}`]])) : null;
}
/** Statements said to hold (or not) for all sets and functions: items(q) are tried in the given models. */
export function laws(id, models, n = 40) {
  const known = new Map();
  each(id, (q) => {
    const got = [...q.ask.matchAll(/\((\d)\) (.*?)(?=; \(\d\) |\.$)/g)].map((m) => { const names = [], s = m[2], canon = s.split('$').map((p, i) => (i % 2 ? p.replace(/\\mathbb\{.\}|\\mathcal\s*P|\\operatorname\{\w+\}|\\[a-zA-Z]+|[a-zA-Z]/g, (c) => { if (c.length > 1) return c; if (!names.includes(c)) names.push(c); return `#${names.indexOf(c)}`; }) : p)).join('$'); if (!known.has(canon)) known.set(canon, models([...new Set(maths(s).flatMap(lettersIn))], q).every((env) => truth(s, env, statement))); return known.get(canon) ? 'T' : 'F'; }).join('');
    assert.equal(q.answer, got, q.ask);
  }, n);
}
export function proofs(id, table, { n = 60, fns = '', only = null } = {}) {
  const done = new Set(), used = new Set();
  each(id, (q) => {
    if (only && q.kind !== only) return;
    if (q.kind === 'order') kit.checkOrder(q);
    let E, map; for (const t of table) { map = fit(t.claim, q.claim); if (map) { E = t; break; } } assert.ok(E, `no model for the claim: ${q.claim}`); used.add(E.claim);
    if (E.words) { if (q.kind === 'flaw') { assert.equal(E.words.length, q.lines.length, q.claim); assert.equal(q.bad, E.words.findIndex((re, i) => re && !re.test(q.lines[i])), `${q.claim}\n${q.lines.join('\n')}`); } return; }
    // the letters by order of appearance, so that the same proof in other letters is checked once
    const all = [q.claim, ...q.lines].join('\n'), names = []; const canon = all.split('$').map((p, i) => (i % 2 ? p.replace(/\\mathbb\{.\}|\\mathcal\s*P|\\operatorname\{\w+\}|\\text\{[^}]*\}|\\[a-zA-Z]+|[a-zA-Z]/g, (c) => { if (c.length > 1) return c; if (!names.includes(c)) names.push(c); return `#${names.indexOf(c)}`; }) : p)).join('$') + q.bad;
    if (done.has(canon) || done.size > 400) return; done.add(canon);
    const ev = E.ev ? (t, env) => E.ev(t, env, map) : (t, env) => statement(t, env, fns);
    let envs = E.models(q, map).map((e) => { const o = { ...(e.U ? { U: e.U } : {}), ...(e.e !== undefined ? { e: e.e } : {}), ...(e.more ?? {}) }; for (const [k, v] of Object.entries(map)) if (e[k] !== undefined) o[v] = e[k]; return o; }); // a letter with no value is only a "for every" letter of the claim
    assert.ok(envs.length, `no models for ${E.claim}`);
    const vals = (l, env) => (typeof E.el === 'function' ? E.el(l, env, map, q) : /[A-Z]/.test(l) && l !== 'N' ? E.sets ?? subsetsOf(E.el) : E.el);
    for (const [i, line] of q.lines.entries()) {
      const isBad = i === q.bad, fresh = [...new Set(maths(line).flatMap(lettersIn))].filter((l) => envs.length && !(l in envs[0]) && l !== 'e'), assume = /^(Let|Suppose|Assume|Now let|Conversely, (let|suppose)|For the converse, (let|suppose)|For the other inclusion, (let|suppose))\b/.test(line), pickLine = /\b(some|[Cc]hoose|Pick|[Tt]ake|integers?)\b/.test(line);
      if (isBad && E.gaps?.some((g) => g.test(line))) return;
      const inCase = /^In the case /.test(line); // letters that come in with a case live only there: the line must hold for all their values
      let next = [], failed = null;
      for (const env of envs) {
        let ext = [env]; for (const l of fresh) ext = ext.flatMap((e) => vals(l, e).map((v) => ({ ...e, [l]: v })));
        const good = ext.filter((e) => { try { return truth(line, e, ev); } catch (err) { if (/outside the domain|no inverse here/.test(err.message)) return false; throw new Error(`${err.message}\nclaim ${q.claim}\nline ${line}`); } });
        if (inCase && fresh.length) { if (good.length < ext.length) failed ??= env; else next.push(env); } else if (assume) next.push(...good); else if (fresh.length) { assert.ok(pickLine, `new letters ${fresh} without a choice: ${line}`); if (!good.length) failed ??= env; next.push(...good.slice(0, 6)); } else { if (!good.length) failed ??= env; next.push(...good); }
      }
      const say = () => `\n${q.claim}\n${q.lines.join('\n')}\nline ${i + 1}, bad ${q.bad + 1}, model ${JSON.stringify(failed, (k, v) => (v?.set ? v.k : v?.fn ? [...v.at.values()].map(keyOf) : v))}`;
      if (isBad) { assert.ok(failed, `the marked line never fails${say()}`); return; }
      assert.ok(!failed, `an unmarked line fails${say()}`);
      if (next.length > 4000) { const step = next.length / 4000; next = Array.from({ length: 4000 }, (_, j) => next[Math.floor(j * step)]); }
      envs = next; assert.ok(envs.length, `nothing satisfies the assumptions${say()}`);
    }
    assert.equal(q.bad ?? -1, -1);
  }, n);
  test(`${id}: every pattern in the table is used`, () => { for (const t of table) assert.ok(t.rare || used.has(t.claim), `never drawn: ${t.claim}`); });
}
