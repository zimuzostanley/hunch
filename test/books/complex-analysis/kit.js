// Tools for checking complex analysis a second way: a reader that turns the TeX of a question into a function of a complex
// number, integrals along drawn paths, zero counts, and the runner.
import test from 'node:test';
import assert from 'node:assert/strict';
import { asks, renamed } from '../../../site/books/complex-analysis/lib.js';
export { assert };
export const PI = Math.PI, I = [0, 1];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], sc = (k, a) => [k * a[0], k * a[1]];
export const div = (a, b) => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }, abs = (a) => Math.hypot(a[0], a[1]), arg = (a) => Math.atan2(a[1] + 0, a[0]), cis = (t, r = 1) => [r * Math.cos(t), r * Math.sin(t)];
export const exp = (z) => cis(z[1], Math.exp(z[0])), log = (z) => [Math.log(abs(z)), arg(z)], pow = (z, w) => { if (w[1] === 0 && Number.isInteger(w[0]) && Math.abs(w[0]) < 200) { let p = [1, 0]; for (let i = 0; i < Math.abs(w[0]); i++) p = mul(p, z); return w[0] < 0 ? div([1, 0], p) : p; } return abs(z) ? exp(mul(w, log(z))) : [0, 0]; };
const sh = (z) => sc(0.5, sub(exp(z), exp(sc(-1, z)))), ch = (z) => sc(0.5, add(exp(z), exp(sc(-1, z)))), sin = (z) => { const w = sh(mul(I, z)); return [w[1], -w[0]]; }, cos = (z) => ch(mul(I, z)), real = (f) => (z) => [f(z), 0];
const FN = { exp, sin, cos, tan: (z) => div(sin(z), cos(z)), cot: (z) => div(cos(z), sin(z)), sinh: sh, cosh: ch, tanh: (z) => div(sh(z), ch(z)), log, ln: log, Log: log, Re: real((z) => z[0]), Im: real((z) => z[1]), arg: real(arg), Arg: real(arg) };
const cache = new Map();
/** The value of a TeX expression as [re, im]. vars gives letters, as numbers or pairs: ev('z^2 + 1', { z: [0, 2] }). */
export const ev = (src, vars = {}) => { let f = cache.get(src); if (!f) cache.set(src, (f = compile(src))); const v = {}; for (const [k, x] of Object.entries(vars)) v[k] = typeof x === 'number' ? [x, 0] : x; return f(v); };
/** The TeX as a function of one letter. */
export const fn = (src, x = 'z') => { const f = compile(src); return (z) => f({ [x]: typeof z === 'number' ? [z, 0] : z }); };
export const re = (src, vars) => { const w = ev(src, vars); assert.ok(Math.abs(w[1]) < 1e-7 * (1 + abs(w)), `${src} is not real: ${w}`); return w[0]; };
const compile = (src) => {
  const s = src.replace(/\\(?:big|Big|bigg|Bigg)[lr]?|\\left|\\right|\\,|\\ |\\;|\\!|\\displaystyle/g, ' ').replace(/\\[td]frac/g, '\\frac').replace(/\\cdot|\\times/g, '*').replace(/\\operatorname\{(\w+)\}/g, '\\$1 ').replace(/−/g, '-'); let i = 0, bars = 0;
  const skip = () => { while (s[i] === ' ') i++; }, eat = (c) => { skip(); assert.equal(s[i], c, `wanted ${c} at ${i} of "${s}"`); i++; };
  const letter = (c) => (v) => { if (c in v) return v[c]; if (c === 'e') return [Math.E, 0]; if (c === 'i') return I; assert.fail(`no value for ${c} in "${src}"`); };
  const group = () => { skip(); if (s[i] === '{') { i++; const v = sum(); eat('}'); return v; } if (s[i] === '\\') return atom(); if (/[a-zA-Z]/.test(s[i])) return letter(s[i++]); const k = [Number(s[i++]), 0]; return () => k; };
  const sum = () => { skip(); let f; if (s[i] === '-') { i++; const a = term(); f = (v) => sc(-1, a(v)); } else { if (s[i] === '+') i++; f = term(); } for (skip(); s[i] === '+' || s[i] === '-'; skip()) { const a = f, plus = s[i++] === '+', b = term(); f = plus ? (v) => add(a(v), b(v)) : (v) => sub(a(v), b(v)); } return f; };
  const stop = () => { skip(); return i >= s.length || '+-)}],=<>;'.includes(s[i]) || (s[i] === '|' && bars > 0) || /^\\(le|ge|to|quad|text|d[zt]|ne|in|mapsto|qquad)\b/.test(s.slice(i)); };
  const by = (a, b) => (v) => mul(a(v), b(v)), signed = () => { skip(); if (s[i] !== '-') return power(); i++; const a = power(); return (v) => sc(-1, a(v)); };
  const term = () => { let f = power(); while (!stop()) { if (s[i] === '*') { i++; f = by(f, signed()); } else if (s[i] === '/') { i++; const a = f, b = power(); f = (v) => div(a(v), b(v)); } else f = by(f, power()); } return f; };
  const power = () => { let f = atom(); for (skip(); s[i] === '^' || s[i] === '!'; skip()) { const a = f; if (s[i] === '!') { i++; f = (v) => { let k = 1; for (let j = 2; j <= Math.round(a(v)[0]); j++) k *= j; return [k, 0]; }; } else { i++; const isE = s.slice(0, i).match(/(?<![a-zA-Z\\])e\^$/), b = group(); f = isE ? (v) => exp(b(v)) : (v) => pow(a(v), b(v)); } } return f; };
  const atom = () => {
    skip(); const c = s[i]; if (c === '(' || c === '[') { i++; const b = bars; bars = 0; const v = sum(); eat(c === '(' ? ')' : ']'); bars = b; return v; } if (c === '{') return group(); if (c === '|') { i++; bars++; const a = sum(); eat('|'); bars--; return (v) => [abs(a(v)), 0]; }
    let m = s.slice(i).match(/^\d+(\.\d+)?/); if (m) { i += m[0].length; const k = [Number(m[0]), 0]; return () => k; }
    if (c === '\\') {
      m = s.slice(i).match(/^\\([a-zA-Z]+)/); assert.ok(m, `stuck at ${i} of "${s}"`); i += m[0].length; const w = m[1];
      if (w === 'frac') { const a = group(), b = group(); return (v) => div(a(v), b(v)); } if (w === 'binom') { const a = group(), b = group(); return (v) => { let k = 1; const n = a(v)[0], j = b(v)[0]; for (let q = 1; q <= j; q++) k = (k * (n - j + q)) / q; return [k, 0]; }; }
      if (w === 'sqrt') { skip(); let k = () => [2, 0]; if (s[i] === '[') { i++; k = sum(); eat(']'); } const a = group(); return (v) => pow(a(v), [1 / k(v)[0], 0]); } if (w === 'bar' || w === 'overline') { const a = group(); return (v) => { const x = a(v); return [x[0], -x[1]]; }; }
      if (w === 'pi') return () => [PI, 0]; if (/^(theta|alpha|beta|varepsilon|lambda|delta|zeta|omega|rho|tau|gamma|mu)$/.test(w)) return letter(w);
      if (FN[w]) { skip(); let k = null; if (s[i] === '^') { i++; k = group(); } skip(); const a = s[i] === '(' || s[i] === '|' ? atom() : arg1(); return k ? (v) => pow(FN[w](a(v)), k(v)) : (v) => FN[w](a(v)); } throw new Error(`no \\${w} in "${src}"`);
    }
    i++; assert.ok(/[a-zA-Z]/.test(c ?? ''), `stuck at ${i} of "${s}"`); return letter(c);
  };
  const arg1 = () => { let f = power(); while (!stop() && s[i] !== '*' && s[i] !== '/' && s[i] !== '(' && !/^\\(sin|cos|sinh|cosh|log|tan|cot|frac)/.test(s.slice(i))) f = by(f, power()); return f; };
  const f = sum(); skip(); assert.ok(i >= s.length, `left over at ${i} of "${s}"`); return f;
};
/** Every piece of TeX in a string; every number in a string; the groups of a match. */
export const math = (t) => [...t.matchAll(/\$([^$]*)\$/g)].map((m) => m[1]);
export const nums = (t) => [...t.replace(/−/g, '-').matchAll(/(?<![\d)}a-zA-Z] ?)-?\d+(?:\.\d+)?|\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
export const grab = (t, rx) => { const m = t.replace(/−/g, '-').match(rx); assert.ok(m, `no ${rx} in "${t}"`); return m.slice(1); };
/** The circle "|z - a| = r" (or "< r") as [a, r]. */
export const circleOf = (tex) => { const [c, r] = grab(tex, /\|([^|]*)\|\s*(?:=|<|\\le|>)\s*([^,;$]+)/); const w = c.match(/^\s*(\\?[a-z]+)/)[1].replace('\\', ''), f = ev(c, { [w]: [0, 0] }); return [sc(-1, f), re(r)]; };

// ---------- Integrals. A path is a function of t from 0 to 1.
export const circ = (f, a, r, n = 512) => { let s = [0, 0]; for (let k = 0; k < n; k++) { const e = cis((2 * PI * (k + 0.5)) / n, r); s = add(s, mul(f(add(a, e)), mul(I, e))); } return sc((2 * PI) / n, s); };
const GX = [0.1834346424956498, 0.525532409916329, 0.7966664774136267, 0.9602898564975363], GW = [0.362683783378362, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763];
/** Real integral of a complex-valued function, by Gauss's rule on n pieces. */
export const quad = (f, a, b, n = 40) => { let s = [0, 0]; const h = (b - a) / n; for (let k = 0; k < n; k++) { const c = a + h * (k + 0.5); GX.forEach((x, j) => { for (const y of [-x, x]) { const w = f(c + (y * h) / 2); s = add(s, sc((GW[j] * h) / 2, typeof w === 'number' ? [w, 0] : w)); } }); } return s; };
export const seg = (f, a, b, n = 40) => { const d = sub(b, a); return mul(d, quad((t) => f(add(a, sc(t, d))), 0, 1, n)); };
export const chain = (f, pts, n) => pts.slice(1).reduce((s, p, i) => add(s, seg(f, pts[i], p, n)), [0, 0]);
/** Turns of f along a closed path: zeros minus poles inside. */
export const turns = (f, path, n = 4000) => { let s = 0, was = f(path(0)); for (let k = 1; k <= n; k++) { const w = f(path(k / n)); s += arg(div(w, was)); was = w; } return Math.round(s / (2 * PI)); };
export const onCircle = (a, r) => (t) => add(a, cis(2 * PI * t, r));
/** Roots of a polynomial, highest coefficient first, by Durand and Kerner. */
export const roots = (c) => { const n = c.length - 1, p = c.map((x) => (Array.isArray(x) ? x : [x, 0])), at = (z) => p.reduce((s, a) => add(mul(s, z), a), [0, 0]), big = 1 + Math.max(...p.map((a) => abs(a) / abs(p[0]))); let z = Array.from({ length: n }, (_, k) => cis(0.4 + (2 * PI * k) / n, big ** 0.7)); for (let t = 0; t < 600; t++) z = z.map((x, k) => { let d = p[0]; z.forEach((y, j) => { if (j !== k) d = mul(d, sub(x, y)); }); return sub(x, div(at(x), d)); }); return z; };
export const near = (a, b, e = 1e-6) => abs(sub(a, b)) <= e * (1 + abs(b));
/** Taylor coefficient number n of f about a. */
export const taylor = (f, a, n, r = 0.5) => sc(1 / (2 * PI), mul([0, -1], circ((z) => div(f(z), pow(sub(z, a), [n + 1, 0])), a, r)));

// ---------- The runner
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const squash = (s) => String(s).toLowerCase().replace(/\s/g, '');
function proof(q, where, claims, byHand, settled) {
  const { sound, proof: id } = q.data; assert.ok(claims[id] || byHand.has(id), `${where}: the claim "${id}" is neither checked nor listed as read by hand`);
  const key = `${id}${JSON.stringify(q.data.claim ?? '')}`; if (claims[id]) assert.ok((settled[key] ??= claims[id](q.data.claim) !== false), `${where}: the claim fails: ${id}`); assert.equal(new Set(sound).size, sound.length, where);
  if (q.kind === 'order') { assert.deepEqual(q.lines, sound, where); q.needs?.forEach((n, i) => n.forEach((j) => assert.ok(j < i, where))); }
  if (q.kind === 'flaw') { if (q.bad < 0) assert.deepEqual(q.lines, sound, where); else assert.ok(!sound.includes(q.lines[q.bad]), `${where}: the broken line is a sound one`); }
  if (q.kind === 'pick' && q.show) assert.equal(q.options[q.right], sound[q.show.table.rows.length], where); if (q.kind === 'num') assert.ok(q.answer >= 1 && q.answer <= sound.length, where);
}
// Every proof, before any draw: the list of what each line needs, faults that are false and not mere choices, questions short enough to be shown.
const CHOICE = /^(Let|Take|Choose|Fix|Put|Suppose|Draw|Walk|Write|Pick|Send)\b/;
export function sane(id, s, draws = 12) {
  for (let i = 0; i < draws; i++) { const t = typeof s === 'function' ? s(rng(i * 77 + 5)) : s; if (!t) continue; const n = t.lines.length, u = renamed(rng(i + 1), t); assert.ok(n >= 3 && n <= 6, `${t.id}: ${n} lines`); if (t.needs) { assert.equal(t.needs.length, n, `${t.id}: needs`); t.needs.forEach((a, j) => a.forEach((k) => assert.ok(k < j, `${t.id}: line ${j + 1} needs a later one`))); }
    for (const q of asks(u)) assert.ok(q.length <= 335, `${t.id}: ${q.length} characters, so it would never be asked: ${q}`);
    const why = new Set(); for (const f of t.faults) { const [at, line, w] = Array.isArray(f) ? f : [f.at, f.lines[f.at], f.why]; why.add(w); assert.ok(at < n && !t.lines.includes(line), `${t.id}: the fault in line ${at + 1} is a sound line`); if (CHOICE.test(line)) assert.ok(/[.:] \S/.test(line.replace(/^[^.]*\.(?= Let| Put)/, '')) || /\b(so|as) /i.test(line), `${t.id}: line ${at + 1} is only a choice, it can not be false: ${line}`); } assert.ok(why.size >= 3, `${t.id}: three different reasons`);
    for (const [, at] of t.uses ?? []) assert.ok(at < n, t.id); for (const [, ex, not] of t.drops ?? []) assert.ok(not.length >= 3 && new Set([ex, ...not]).size === not.length + 1, `${t.id}: options`); }
}
export function suite(chapters, checks, claims, hand, lessons) {
  const seeds = (process.env.SEEDS ?? '1,2,3').split(',').map(Number), draws = Number(process.env.DRAWS ?? 8), byHand = new Set(hand), settled = {}, only = process.env.ONLY?.split(',');
  for (const ch of chapters) for (const k of ch.skills) if (!only || only.includes(k.id) || only.includes(`ch${ch.n}`)) test(`${ch.n} ${k.id}`, () => {
    for (const [, , make] of k.rungs) for (const s of make.specs ?? []) sane(k.id, s);
    assert.ok(lessons[k.lesson], `${k.id} names lesson ${k.lesson}`); assert.equal(String(k.lesson).split('.')[0], String(ch.n), k.id);
    let plain = 0; k.rungs.forEach(([, , make], place) => { const at = make.check ?? plain++; for (const seed of seeds) { const r = rng(seed * 1009 + place * 31); for (let i = 0; i < draws; i++) {
      let q = null; for (let n = 0; n < 5000 && !q; n++) q = make(r); const where = `${k.id}[${at}] seed ${seed}`; assert.ok(q, `${where} never makes a problem`); if (q.data?.proof) { proof(q, where, claims, byHand, settled); continue; }
      const c = checks[k.id] ?? {}, f = make.check ? checks.named[make.check] : typeof c === 'function' ? c : c[at] ?? c.all; assert.ok(f, `${k.id}[${at}] has no check`); let want; const given = q.kind === 'pick' ? q.options[q.right] : q.fields?.map((x) => x.answer) ?? q.answer, say = () => `${where}\n${q.ask}\n${JSON.stringify(q.show ?? '').slice(0, 600)}\n${JSON.stringify(q.options ?? '')}\ngave ${JSON.stringify(given)}, expected ${typeof want === 'function' ? 'another option' : JSON.stringify(want)}`;
      try { want = f(q, q.show?.table?.rows); } catch (e) { e.message = `${where}: ${e.message}\n${q.ask}`; throw e; }
      const ok = (a, b, e = 1e-6) => Math.abs(a - b) <= Math.max(e, 1e-6 * (1 + Math.abs(b)));
      if (q.kind === 'num') assert.ok(ok(q.answer, Array.isArray(want) ? want[0] : want, q.near), say()); else if (q.kind === 'nums') { assert.equal(q.fields.length, want.length, say()); q.fields.forEach((x, j) => assert.ok(ok(x.answer, want[j], x.near), say())); }
      else if (q.kind === 'order' || q.kind === 'flaw') assert.ok(want === true, say()); else if (q.kind === 'text') assert.equal(squash(q.answer), squash(want), say()); else if (q.kind === 'pick') { if (typeof want === 'function') q.options.forEach((o, j) => assert.equal(Boolean(want(o, j)), j === q.right, `${say()}\nat option ${o}`)); else assert.equal(q.options[q.right], want, say()); } else assert.fail(`${where}: no way to check a ${q.kind}`);
    } } });
  });
}
/** Judges a numbered table row by row: the numbers of the true ones written together. */
export const tallied = (judge) => (q) => Number(q.show.table.rows.map(([n, s]) => (judge(s, q) ? n : '')).join('') || 0);
