// Checks of q.js from the words of each question: all sharings of small numbers and a game against bad luck, the order
// relation built pair by pair, and slopes and curvature for how often a point counts.
// Checked against patterns written by hand, and not by a model: both levels of no-new-axiom.
import { assert, bad, each, get, items, num, span, str, tf, value } from './dkit.js';

const N = Number;

// ---------- 13
/** The smallest possible fullest box, over all ways to share m things among k boxes (sizes in falling order). */
const low = (m, k, cap = m) => { if (k === 1) return m <= cap ? m : Infinity; let best = Infinity; for (let a = Math.min(m, cap); a * k >= m; a--) { const rest = low(m - a, k - 1, a); if (rest < Infinity) best = Math.min(best, a); } return best; }, memo = {};
each('fullest-box', (q, at) => {
  if (!at) { const [m, k] = get(q.ask, /^\$(\d+)\$ .*?\$(\d+)\$/).map(N); if (m <= 24 && k <= 6) num(q, memo[`${m},${k}`] ??= low(m, k)); let t = 0; while (k * t < m) t++; return num(q, t); } // t: the first height with room for all
  const have = [...q.ask.split('balls')[0].matchAll(/\$(\d+)\$/g)].map((x) => N(x[1])), [t] = get(q.ask, /certain of \$(\d+)\$ balls/).map(N); // bad luck: always hand out a colour that is still short of t - 1
  const out = have.map(() => 0); let drawn = 0; for (;;) { const i = have.findIndex((h, j) => out[j] < h && out[j] + 1 < t); if (i < 0) break; out[i]++; drawn++; } assert.ok(have.some((h) => h >= t)); num(q, drawn + 1);
}, 120);

// ---------- 16
const below = (S) => { const lt = new Set(); for (const a of S) for (const b of S) if (a !== b && Number.isInteger(b / a)) lt.add(`${a}<${b}`); return lt; };
/** The pairs that no chain of two others gives: the lines of the diagram. */
const lines = (S) => { const lt = below(S), out = new Set(lt); for (const p of lt) for (const c of S) { const [a, b] = p.split('<'); if (lt.has(`${a}<${c}`) && lt.has(`${c}<${b}`)) out.delete(p); } return out; };
each('covering-pairs', (q, at) => { const S = get(q.ask, /S = \\\{(.*?)\\\}/)[0].split(', ').map(N), L = lines(S); if (at) return num(q, L.size); str(q, tf(items(q).map((s) => { const [b, a] = get(s, /^\$(\d+)\$ covers \$(\d+)\$$/); return L.has(`${a}<${b}`); }))); }, 120);

// ---------- 18
const FIRST = [[/^Let \$(\w)\(n\)\$ say that/, 'all'], [/^Let \$(\w)\(n\)\$ be another name/, 'one'], [/fails for some \$n \\ge/, 'least'], [/fails for some integer/, 'integers']];
each('no-new-axiom', (q, at) => {
  const v = get(q.claim, /for (?:all|every integer) \$(\w)(?: \\ge \d+)?\$\.$/)[0], L = q.lines.map((l) => l.replace(/\$[^$]*\$/g, (m) => m.replace(new RegExp(`(?<![a-zA-Z\\\\])${v}(?![a-zA-Z])`, 'g'), 'n'))), way = FIRST.find(([re]) => re.test(L[0]))[1];
  if (!at) { if (way === 'all') { [/^Let/, /^The start/, /^For the step, take any/, /all of/, /^With/, /^By ordinary/].forEach((re, i) => assert.match(L[i], re)); return assert.deepEqual(q.needs, [[], [0], [0], [2], [3], [1, 4]]); } assert.equal(way, 'least'); [/^Suppose/, /smallest member/, /is given/, /^Nothing smaller/, /^As .* Together/, /impossible/].forEach((re, i) => assert.match(L[i], re)); return assert.deepEqual(q.needs, [[], [0], [1], [1], [2, 3], [4]]); }
  const given = /^Let \$\w\(\d+\)\$ hold/.test(q.claim); assert.equal(given, way !== 'integers' && L.length === 6);
  if (way === 'one') return bad(q, L.findIndex((l) => /all of/.test(l)));
  if (way === 'all') return bad(q, L.findIndex((l) => /suppose that \$\w\(n\)\$ holds for every/.test(l)));
  if (way === 'integers') return bad(q, L.findIndex((l) => /smallest/.test(l)));
  const largest = L.findIndex((l) => /largest/.test(l)); bad(q, largest >= 0 ? largest : given ? -1 : L.findIndex((l) => /^By the step/.test(l)));
}, 120);

// ---------- 24
each('how-often-they-meet', (q) => {
  const [f, l] = get(q.ask, /^The curve \$y = (.*?)\$ and the line \$y = (.*?)\$\./), d = (x) => value(f, { x }) - value(l, { x }), h = 0.5; // for a cubic these differences are exact enough
  str(q, items(q).map((s) => { const x = N(get(s, /^\$x = (-?\d+)\$$/)[0]), near0 = (v) => Math.abs(v) < 1e-6, slope = (8 * (d(x + h) - d(x - h)) - (d(x + 2 * h) - d(x - 2 * h))) / (12 * h), bend = (d(x + h) - 2 * d(x) + d(x - h)) / h ** 2; if (!near0(d(x))) return 'N'; if (!near0(slope)) { assert.ok(d(x - 0.01) * d(x + 0.01) < 0); return 'S'; } return near0(bend) ? 'T' : 'D'; }).join(''));
  assert.ok(span(1, 3).every((k) => Number.isFinite(d(k))));
}, 120);
