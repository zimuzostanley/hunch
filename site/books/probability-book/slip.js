// Arguments that go wrong in a number, not in an idea. A sound argument from any find-the-flaw level gets one false result in a line that
// states a calculation, so the wording of a line never tells whether it is right: it has to be worked out.
import { int, pick, sample, shuffle, gcd } from '../kit.js';

const TOKEN = /\s+|\\,|\\left|\\right|\\[dt]?frac|\\binom|\\sqrt|\\cdot|\\times|\\div|\d+(?:\.\d+)?|[{}()+\-^!/]/y;
const tokens = (s) => { const out = []; let at = 0; while (at < s.length) { TOKEN.lastIndex = at; const m = TOKEN.exec(s); if (!m) return null; at = TOKEN.lastIndex; if (!/^(\s+|\\,|\\left|\\right)$/.test(m[0])) out.push(m[0]); } return out; };
/** The value of a formula made of numbers only, or null. */
export const value = (s) => {
  const t = tokens(s); if (!t?.length) return null; let at = 0; const fail = () => { throw Error('not a sum'); }, eat = (x) => { if (t[at++] !== x) fail(); };
  const group = () => { eat('{'); const v = expr(); eat('}'); return v; };
  const atom = () => {
    const x = t[at]; if (x === undefined) fail(); let v;
    if (/^\d/.test(x)) { at++; v = Number(x); } else if (/frac$/.test(x)) { at++; v = group() / group(); } else if (x === '\\binom') { at++; const n = group(), k = group(); v = 1; for (let i = 1; i <= k; i++) v = (v * (n - k + i)) / i; } else if (x === '\\sqrt') { at++; v = Math.sqrt(group()); } else if (x === '(') { at++; v = expr(); eat(')'); } else fail();
    while (t[at] === '!' || t[at] === '^') { if (t[at++] === '!') { let f = 1; for (let i = 2; i <= v; i++) f *= i; v = f; } else v **= t[at] === '{' ? group() : atom(); } return v;
  };
  const signed = () => { if (t[at] === '-') { at++; return -signed(); } return atom(); };
  const term = () => { let v = signed(); for (;;) { const x = t[at]; if (x === '\\cdot' || x === '\\times') { at++; v *= signed(); } else if (x === '\\div' || x === '/') { at++; v /= signed(); } else if (x === '(' || /frac$|binom$|sqrt$/.test(x ?? '')) v *= atom(); else return v; } };
  function expr() { let v = term(); while (t[at] === '+' || t[at] === '-') v += t[at++] === '+' ? term() : -term(); return v; }
  try { const v = expr(); return at === t.length && Number.isFinite(v) ? v : null; } catch { return null; }
};
const RESULT = /^(-?\d+(?:\.\d+)?|-?\\frac\{\d+\}\{\d+\})$/;
/** The calculations a line states: { sum, result, from, to }, the places in the line where the result stands. */
export const sums = (line) => { const out = []; let at = 0; line.split('$').forEach((part, i) => { if (i % 2) { let p = at; const bits = part.split(' = '); bits.forEach((b, k) => { if (k && RESULT.test(b) && /cdot|times|div|[+(!^]|binom|\d - |frac.*frac/.test(bits[k - 1])) { const v = value(bits[k - 1]), w = value(b); if (v !== null && Math.abs(v - w) < 1e-9 * (1 + Math.abs(v))) out.push({ sum: bits[k - 1], result: b, from: p, to: p + b.length }); } p += b.length + 3; }); } at += part.length + 1; }); return out; };
/** A result that is wrong, but not absurd. */
const wrong = (r, s) => {
  const f = s.match(/^(-?)\\frac\{(\d+)\}\{(\d+)\}$/);
  if (f) { const a = Number(f[2]), b = Number(f[3]), n = a + pick(r, [-2, -1, 1, 2, 3]), g = gcd(n, b) || 1; return n < 1 || (a < b && n >= b) || b / g === 1 ? null : `${f[1]}\\frac{${n / g}}{${b / g}}`; }
  const x = Number(s), d = (s.split('.')[1] ?? '').length, y = d ? x + (pick(r, [-1, 1]) * int(r, 1, 9) * pick(r, [1, 10])) / 10 ** d : x + pick(r, [-1, 1]) * (Math.abs(x) > 30 ? pick(r, [1, 2, 9, 10, 20]) : int(r, 1, 2));
  return x * y <= 0 || (Math.abs(x) < 1 && Math.abs(y) >= 1) ? null : y.toFixed(d);
};
const says = (k) => `The calculation in line ${k + 1} has the wrong result.`;
/** Turns some sound arguments into ones with a false result, and lends that reason to the others, where it is not true. */
export const slips = (make) => (r) => {
  let q = make(r); if (!q || q.kind !== 'flaw') return q;
  const slip = r() < 0.36; for (let i = 0; slip && q.bad >= 0 && i < 60; i++) { const p = make(r); if (!p || p.bad >= 0) continue; if (!p.lines.some((l) => sums(l).length)) break; q = p; }
  const found = q.lines.flatMap((l, k) => sums(l).map((s) => ({ ...s, k })));
  if (!slip || q.bad >= 0 || !found.length) {
    const other = [...new Set(found.map((s) => s.k))].filter((k) => k !== q.bad); if (!other.length || r() < 0.5) return q;
    const out = q.because.map((_, i) => i).filter((i) => i !== q.right).sort((a, b) => q.because[a].length - q.because[b].length)[0]; const because = q.because.map((x, i) => (i === out ? says(pick(r, other)) : x)), top = (xs) => q.right >= 0 && xs.every((x, i) => i === q.right || x.length < xs[q.right].length); return top(because) ? q : { ...q, because };
  }
  const s = pick(r, found); let w = null; for (let i = 0; i < 30 && !w; i++) w = wrong(r, s.result); if (!w || w === s.result) return q;
  const line = q.lines[s.k], lines = q.lines.map((l, k) => (k === s.k ? line.slice(0, s.from) + w + line.slice(s.to) : l)), lone = new RegExp(`(?<![\\d.{])${s.result.replace(/[\\{}.]/g, '\\$&')}(?![\\d}]|\\.\\d)`, 'g');
  const more = found.map((x) => x.k).filter((k) => k !== s.k), because = shuffle(r, [says(s.k), ...(more.length ? [says(pick(r, more)), ...sample(r, q.because, 1)] : sample(r, q.because, 2))]);
  return { ...q, lines, claim: s.k === lines.length - 1 && q.claim ? q.claim.replace(lone, () => w) : q.claim, bad: s.k, because, right: because.indexOf(says(s.k)), steps: [`Line ${s.k + 1} is the first to fail.`, `$${s.sum}$ is $${s.result}$, not $${w}$. The idea of the line is right, and so are the lines before it.`], data: { ...q.data, slip: s.k } };
};
