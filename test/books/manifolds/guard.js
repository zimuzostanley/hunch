// What every proof must satisfy, read from its dependency list alone. guard(name, make) returns a list of complaints.
import { seeded } from '../../../site/books/kit.js';
import { proof } from '../../../site/books/manifolds/base.js';
const TOKEN = /\\(?:text|operatorname|mathrm|begin|end)\{[^{}]*\}|\\math(?:bb|cal|rm|sf|bf)\s*(?:\{[^{}]*\}|[A-Za-z])|\\[a-zA-Z]+|[a-zA-Z]/g;
const GREEK = /^\\(alpha|beta|gamma|delta|varepsilon|theta|phi|psi|rho|sigma|tau|omega|eta|mu|nu|lambda|chi|xi|Phi|Psi|mathcal ?.*)$/;
/** The letters of a text, constants and differentials left out. */
export const lettersIn = (s) => new Set((s.match(/\$[^$]*\$/g) ?? []).flatMap((m) => m.match(TOKEN) ?? []).filter((k) => (k.length === 1 && !'de'.includes(k)) || GREEK.test(k)));
/** All orders the engine accepts. */
export const orders = (s) => { const N = s.lines.length, need = needsOf(s), all = [], go = (o) => { if (o.length === N) { all.push(o); return; } for (let i = 0; i < N; i++) if (!o.includes(i) && need[i].every((j) => o.includes(j))) go([...o, i]); }; go([]); return all; };
export const needsOf = (s) => s.needs ?? s.lines.map((_, i) => (i ? [i - 1] : []));
const above = (need, i, seen = new Set()) => { for (const j of need[i]) if (!seen.has(j)) { seen.add(j); above(need, j, seen); } return seen; };
/** A choice can not be false. A line that starts with one may only be marked when it goes on to claim something. */
const CHOICE = /^(Let|Take|Choose|Send|Put|Set|Suppose|Define|Write|Pick|Call|Fix|Give|Assume)\b/, CLAIMS = /[.:;,] .*\b(is|are|has|have|so|as|since|because|which|this|it|they|then|gives|with|tends|lies|lie|by|agree|always|never|contains?)\b/i;
export const make1 = (make, from = 1) => { for (let k = from; k < from + 60; k++) { const s = make(seeded(k)); if (s) return s; } return null; };
export function guard(name, make) {
  const bad = [], say = (x) => bad.push(`${name}: ${x}`), s = make1(make); if (!s) return [`${name}: never made`]; const need = needsOf(s), N = s.lines.length;
  if (need.length !== N) say(`${need.length} needs for ${N} lines`); need.forEach((x, i) => { if (x.some((j) => !(j >= 0 && j < i))) say(`line ${i + 1} needs a line that is not above it`); });
  // A letter that is not in the claim belongs to the line that brings it in, and every line that uses it has to come after that one.
  const claim = new Set([...lettersIn(s.claim), ...(s.free ?? []).flatMap((x) => [...lettersIn(x)])]), first = {}; s.lines.forEach((l, i) => { const up = above(need, i); for (const k of lettersIn(l)) { if (claim.has(k)) continue; if (!(k in first)) { first[k] = i; continue; } if (first[k] !== i && !up.has(first[k])) say(`line ${i + 1} uses ${k} of line ${first[k] + 1} without needing it`); } });
  const whys = new Set(); for (const f of s.faults) { const at = Array.isArray(f) ? f[0] : f.at, line = Array.isArray(f) ? f[1] : f.lines[f.at]; whys.add(Array.isArray(f) ? f[2] : f.why); if (Array.isArray(f) && line === s.lines[at]) say(`fault in line ${at + 1} changes nothing`); if (CHOICE.test(line) && !CLAIMS.test(line) && !/: \$/.test(line)) say(`fault marks a choice, line ${at + 1}: ${line}`); if (!(at >= 0 && at < N)) say('fault outside the proof'); }
  if (whys.size < 3) say('fewer than three different faults');
  for (const [w, i] of s.uses ?? []) if (!(i >= 0 && i < N)) say(`"${w}" has no line`);
  // Every variant that is written down must be drawn.
  const r = seeded(5), count = {}; for (const mode of ['order', 'next', 'use', 'gap', 'flaw', 'drop']) { if (mode === 'use' && !s.uses?.length) continue; if (mode === 'drop' && !s.drops?.length) continue; const f = proof([mode], make), seen = new Set(); let none = 0; for (let k = 0; k < 50; k++) { const q = f(r); if (!q) { none++; continue; } if (mode === 'use') seen.add(q.answer); if (mode === 'flaw') seen.add(q.bad < 0 ? 'none' : q.steps[1]?.length); } count[mode] = none; if (none) say(`${mode} refused ${none} times in 50`); if (mode === 'use') { const all = new Set(s.uses.map((x) => x[1] + 1)); for (const x of all) if (!seen.has(x)) say(`use of line ${x} never drawn`); } }
  return bad;
}
