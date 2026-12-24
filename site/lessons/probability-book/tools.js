// Shared by the second-pass lessons of the probability book.
import { clamp, during, mix } from '../stage.js';
import { seeded } from '../../books/kit.js';
export { clamp, during, mix, seeded };

export const PIX = [0, 400, 300, 0];
export const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
export const total = (xs) => xs.reduce((a, b) => a + b, 0);
/** A number with d decimals and a true minus sign. */
export const fix = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('-', '−');
export const pct = (x, d = 1) => `${(100 * x).toFixed(d)}%`;
export const C = (n, k) => { if (k < 0 || k > n) return 0; let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; };
export const bell = (x, m = 0, s = 1) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
export const Phi = (z) => { let s = 0; const n = 200, h = z / n; for (let i = 0; i < n; i++) s += bell((i + 0.5) * h); return 0.5 + s * h; };
/** n uniform numbers from a seed; the same seed always gives the same numbers. */
export const uniforms = (seed, n) => { const r = seeded(seed), out = Array(n); for (let i = 0; i < n; i++) out[i] = r(); return out; };
export const normals = (seed, n) => DRAWN(seed, n);
/** In a last beat, take a slider's value to another one and back, so it ends where the slider is. */
export const tour = (t, v, to) => (t > 0 && t < 1 ? mix(v, to, Math.sin(Math.PI * t)) : v);
/** Remembers the last few results of a pure function of its arguments, so sliders stay quick. */
export const memo = (f, keep = 40) => { const seen = new Map(); return (...a) => { const k = a.join('|'); if (!seen.has(k)) { if (seen.size >= keep) seen.delete(seen.keys().next().value); seen.set(k, f(...a)); } return seen.get(k); }; };
/** A fixed pool of uniforms for simulations: POOL(seed)[i]. Built once for each seed. */
/** The draws behind normals(), kept: read them, never change them. */
const DRAWN = memo((seed, n) => { const r = seeded(seed), out = Array(n); for (let i = 0; i < n; i++) out[i] = Math.sqrt(-2 * Math.log(r() || 1e-12)) * Math.cos(2 * Math.PI * r()); return out; }, 48);
export const pool = memo((seed, n = 20000) => { const r = seeded(seed), out = new Float64Array(n); for (let i = 0; i < n; i++) out[i] = r(); return out; }, 48);
/** Counts of values in equal bins from lo to hi. */
export const bins = (xs, lo, hi, n) => { const out = Array(n).fill(0); for (const x of xs) { const k = Math.floor(((x - lo) / (hi - lo)) * n); if (k >= 0 && k < n) out[k]++; } return out; };
/** A row of bars for a histogram, with heights already scaled to the view. */
export const hist = (g, heights, x0, w, o = {}) => heights.forEach((t, i) => t > 0 && g.rect(x0 + i * w, o.y ?? 0, w * (o.fat ?? 0.9), t, { w: 0, fill: 0.85, c: 'blue', ...o }));
/** Words on the pixel stage. */
export const say = (g, s, x, y, o = 1, c = 'soft', size = 13, align = 'left', bold = false) => g.text(s, [x, y], { size, c, o, align, bold });
/** The exact answer and the simulated one, side by side: two labelled numbers at the right. */
export const versus = (g, exact, sim, n, p, o = 1, d = 3) => { g.text('exact', [p[0], p[1]], { size: 12, c: 'yellow', o, align: 'right' }); g.text(fix(exact, d), [p[0] + 8, p[1]], { size: 15, bold: true, c: 'yellow', o, align: 'left' }); g.text(`${n} trials`, [p[0], p[1] + 20], { size: 12, c: 'blue', o, align: 'right' }); g.text(fix(sim, d), [p[0] + 8, p[1] + 20], { size: 15, bold: true, c: 'blue', o, align: 'left' }); };
