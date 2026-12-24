// Works out both sides of every printed relation between plain numbers. "=" has to be exact, "≈" right to the last digit but two units (a side may
// itself start from rounded numbers), and "<" and the like true. A planted fault, and what follows it, is left out.
import assert from 'node:assert/strict';

class Sum {
  constructor(s) { this.s = s; this.i = 0; }
  skip() { for (;;) { const m = /^(\s|\\,|\\;|\\!|\\ |\\quad|\\displaystyle|\\left(?![a-z])|\\right(?![a-z])|\\[bB]ig[lr]?(?![a-z]))/.exec(this.s.slice(this.i)); if (!m) return; this.i += m[0].length; } }
  eat(x) { this.skip(); if (!this.s.startsWith(x, this.i)) return false; this.i += x.length; return true; }
  need(x) { if (!this.eat(x)) throw Error('unread'); }
  all() { let v = this.eat('-') ? -this.product() : (this.eat('+'), this.product()); for (;;) { if (this.eat('+')) v += this.product(); else if (this.eat('-')) v -= this.product(); else return v; } }
  signed() { return this.eat('-') ? -this.power() : this.power(); }
  product() { let v = this.power(); for (;;) { if (this.eat('\\cdot') || this.eat('\\times')) v *= this.signed(); else if (this.eat('\\div') || this.eat('/')) v /= this.signed(); else if (this.more()) v *= this.power(); else return v; } }
  more() { this.skip(); return /^(\d|\(|\[|\\\{|\\[dt]?frac|\\[dt]?binom|\\sqrt|\\ln|\\log|\\exp|e(?![a-z]))/.test(this.s.slice(this.i)); }
  group() { this.skip(); if (this.eat('{')) { const v = this.all(); this.need('}'); return v; } const m = /^\d/.exec(this.s.slice(this.i)); if (!m) throw Error('unread'); this.i++; return Number(m[0]); }
  power() { let v = this.atom(); for (;;) { if (this.eat('!')) { let f = 1; for (let k = 2; k <= v; k++) f *= k; v = f; } else if (this.eat('^')) v **= this.group(); else if (this.eat('\\%')) v /= 100; else return v; } }
  of(f) { let e = 1; if (this.eat('^')) e = this.group(); return f(this.power()) ** e; }
  atom() {
    this.skip(); const rest = this.s.slice(this.i); let m = /^\d+(\.\d+)?/.exec(rest); if (m) { this.i += m[0].length; return Number(m[0]); }
    for (const [a, b] of [['(', ')'], ['[', ']'], ['\\{', '\\}'], ['{', '}']]) if (this.eat(a)) { const v = this.all(); this.need(b); return v; }
    if (this.eat('|')) { const v = this.all(); this.need('|'); return Math.abs(v); }
    if ((m = /^\\[dt]?frac/.exec(rest))) { this.i += m[0].length; const a = this.group(); return a / this.group(); }
    if ((m = /^\\[dt]?binom/.exec(rest))) { this.i += m[0].length; const n = this.group(), k = this.group(); if (k > n) return 0; let v = 1; for (let j = 1; j <= k; j++) v = (v * (n - k + j)) / j; return Math.round(v); }
    if (this.eat('\\sqrt')) { let n = 2; if (this.eat('[')) { n = this.all(); this.need(']'); } return this.group() ** (1 / n); }
    if (this.eat('\\log_2') || this.eat('\\log_{2}')) return this.of(Math.log2); if (this.eat('\\log_{10}')) return this.of(Math.log10); if (this.eat('\\ln')) return this.of(Math.log); if (this.eat('\\exp')) return this.of(Math.exp);
    if (/^e(?![a-z])/.test(rest)) { this.i++; return Math.E; }
    throw Error('unread');
  }
}
/** The value of a formula made of numbers only, or null. */
export const worth = (s) => { try { const p = new Sum(s), v = p.all(); p.skip(); return /^([.,;]\s*)?$/.test(s.slice(p.i)) ? v : null; } catch { return null; } };
/** The relations in a text that are false: [left, sign, right]. */
export const falseIn = (text) => {
  const out = [];
  for (const formula of text.split('$').filter((_, i) => i % 2)) for (const piece of formula.split(/,\s|;|\\q?quad|\\text\{[^}]*\}|\\implies|\\Rightarrow|\\to(?![a-z])/)) {
    const p = piece.split(/(=|\\approx|\\ne(?![a-z])|\\leq?(?![a-z])|\\geq?(?![a-z])|<|>)/), v = p.map((x, i) => (i % 2 ? x : worth(x)));
    for (let i = 2; i < p.length; i += 2) {
      const [a, sign, b] = v.slice(i - 2, i + 1); if (a === null || b === null) continue;
      const d = Math.abs(a - b), m = p[i].match(/^\s*-?\d+(?:\.(\d+))?(\\%)?\s*[.,;]?\s*$/), step = m ? 10 ** -((m[1]?.length ?? 0) + (m[2] ? 2 : 0)) : 0;
      const ok = sign === '=' ? d <= 1e-9 * (1 + Math.abs(a)) : sign === '\\approx' ? d <= Math.max(2.05 * step, 1e-3 * Math.abs(a)) : sign === '<' ? a < b : sign === '>' ? a > b : /ne/.test(sign) ? d > 1e-12 : /le/.test(sign) ? a <= b + 1e-9 : a >= b - 1e-9;
      if (!ok) out.push([p[i - 2], sign, p[i], a, b]);
    }
  }
  return out;
};
export const equations = (key, q) => {
  const lines = (q.lines ?? []).filter((_, i) => q.kind !== 'flaw' || q.bad < 0 || i < q.bad), claim = q.claim && (q.kind !== 'flaw' || q.bad < 0) ? [q.claim] : [];
  for (const t of [q.ask, ...claim, ...lines, ...(q.steps ?? [])]) assert.deepEqual(falseIn(t), [], `${key}: ${t}`);
};
