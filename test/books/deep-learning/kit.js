// What the checks use, written apart from the book: numbers out of words, and a small automatic differentiation.
/** Every number in a string, in order: "−3", "1,234.5", "{,}" inside TeX. */
export const ns = (s) => [...String(s).replace(/\{,\}/g, ',').replace(/−/g, '-').matchAll(/(?<![\w.)\]}])-?\d[\d,]*(?:\.\d+)?|(?<=[({\[ ])-?\d[\d,]*(?:\.\d+)?|\d[\d,]*(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/,/g, '')));
/** Numbers in the ask only, and in the picture under it. */
export const ask = (q) => ns(q.ask), rows = (q) => q.show.table.rows, nrows = (q) => q.show.table.rows.map((w) => w.map((x) => (/^[−-]?[\d,.]+$/.test(x) ? Number(String(x).replace('−', '-').replace(/,/g, '')) : x)));
/** Numbers after a phrase. */
export const after = (q, phrase) => { const s = typeof q === 'string' ? q : q.ask, i = s.indexOf(phrase); if (i < 0) throw new Error(`no "${phrase}" in ${s}`); return ns(s.slice(i + phrase.length)); };
export const has = (q, re) => re.test(q.ask);
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (a) => a.reduce((x, y) => x + y, 0), prod = (a) => a.reduce((x, y) => x * y, 1);
/** Reverse mode, one number at a time. */
export class V {
  constructor(v, kids = []) { this.v = v; this.kids = kids; this.g = 0; }
  static of(x) { return x instanceof V ? x : new V(x); }
  add(b) { b = V.of(b); return new V(this.v + b.v, [[this, 1], [b, 1]]); } sub(b) { return this.add(V.of(b).mul(-1)); }
  mul(b) { b = V.of(b); return new V(this.v * b.v, [[this, b.v], [b, this.v]]); } div(b) { return this.mul(V.of(b).pow(-1)); }
  pow(n) { return new V(this.v ** n, [[this, n * this.v ** (n - 1)]]); } exp() { const e = Math.exp(this.v); return new V(e, [[this, e]]); } log() { return new V(Math.log(this.v), [[this, 1 / this.v]]); }
  relu() { return new V(Math.max(0, this.v), [[this, this.v > 0 ? 1 : 0]]); } sigmoid() { return this.mul(-1).exp().add(1).pow(-1); } tanh() { const a = this.exp(), b = this.mul(-1).exp(); return a.sub(b).div(a.add(b)); } sin() { return new V(Math.sin(this.v), [[this, Math.cos(this.v)]]); }
  back() { const order = [], seen = new Set(), walk = (n) => { if (seen.has(n)) return; seen.add(n); n.kids.forEach(([k]) => walk(k)); order.push(n); }; walk(this); order.forEach((n) => { n.g = 0; }); this.g = 1; for (const n of order.reverse()) for (const [k, d] of n.kids) k.g += n.g * d; return this; }
}
export const vsum = (a) => a.reduce((x, y) => V.of(x).add(y));
/** Slope by moving a little both ways. */
export const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
export const least = (f, lo, hi) => { for (let k = 0; k < 200; k++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (f(a) < f(b)) hi = b; else lo = a; } const x = (lo + hi) / 2, h = 1e-2, p = f(x - h), q = f(x), s = f(x + h), d = p - 2 * q + s; const y = d > 0 ? x + (h * (p - s)) / (2 * d) : x; return Math.abs(y - x) < 1e-4 && f(y) <= q + 1e-9 ? y : x; };
/** How many places a window of k can stand, by standing it there. */
export const places = (n, k, p = 0, s = 1) => { let c = 0; for (let i = -p; i + k <= n + p; i += s) c++; return c; };
export const mm = (A, B) => A.map((w) => B[0].map((_, j) => sum(w.map((x, k) => x * B[k][j]))));
