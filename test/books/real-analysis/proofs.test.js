// node --test test/books/real-analysis-proofs.test.js   Every proof of real analysis: every written question can be asked, and the orders it accepts are the right ones.
// CH=21 looks at one chapter.
import test from 'node:test';
import assert from 'node:assert/strict';
import book from '../../../site/books/real-analysis.js';
import { proof } from '../../../site/books/real-analysis/lib.js';
import { seeded } from '../../../site/books/kit.js';
import { ORDERS } from './orders.js';

const DRAWS = 6, all = book.chapters.filter((c) => !process.env.CH || String(c.n) === process.env.CH).flatMap((c) => c.skills.flatMap((s) => [...new Set(s.rungs.flatMap((x) => x[2].specs ?? []))].map((spec, i) => ({ at: `chapter ${c.n}, ${s.id}, proof ${i + 1}`, spec }))));
/** Some draws of a proof, whether it is written as an object or as a function. */
const drawn = (spec, n) => { if (typeof spec !== 'function') return [spec]; const r = seeded(11), out = []; for (let i = 0; i < 4000 && out.length < n; i++) { const s = spec(r); if (s) out.push(s); } return out; };
/** The lines each line has to follow: as written, or simply the line above. */
export const needsOf = (s) => s.needs ?? s.lines.map((_, i) => (i ? [i - 1] : []));
/** Every order that the needs allow. */
export const ordersOf = (needs) => { const out = [], go = (done) => { if (done.length === needs.length) return out.push(done); needs.forEach((n, i) => { if (!done.includes(i) && n.every((k) => done.includes(k))) go([...done, i]); }); }; go([]); return out; };

test('every written question of every proof can be asked, and fits', () => {
  const bad = [];
  for (const { at, spec } of all) {
    const list = drawn(spec, DRAWS); if (!list.length) { bad.push(`${at}: never drawn`); continue; }
    list.forEach((s, d) => {
      const one = (kind, part, x) => { const f = proof([kind], { ...s, [part]: [x] }), r = seeded(31 + d); let q = null; for (let i = 0; i < 40 && !q; i++) q = f(r); const name = `${at}: ${kind} "${`${x[0]}`.slice(0, 60)}"`; if (!q) bad.push(`${name} is never asked`); else { if (q.ask.length > 340) bad.push(`${name} has ${q.ask.length} characters`); if (kind === 'drop' && (q.options.length !== 4 || q.options[q.right].length < 1)) bad.push(`${name} has ${q.options.length} options`); if (!q.ask.includes('Claim: ') && !JSON.stringify(q.show ?? '').includes('Claim')) bad.push(`${name} lost its claim`); } };
      for (const x of s.uses ?? []) { assert.ok(x[1] >= 0 && x[1] < s.lines.length, `${at}: ${x[0]}`); one('use', 'uses', x); }
      for (const x of s.drops ?? []) one('drop', 'drops', x);
    });
  }
  assert.ok(!bad.length, [...new Set(bad)].join('\n'));
});

test('the orders that are accepted', () => {
  const bad = [], found = new Set();
  for (const { at, spec } of all) for (const s of drawn(spec, 1)) {
    const needs = needsOf(s), n = s.lines.length; if (needs.length !== n || needs.some((x, i) => x.some((k) => !(k >= 0 && k < n && k !== i)))) { bad.push(`${at}: needs do not fit the lines`); continue; }
    if (s.noOrder) continue; const orders = ordersOf(needs).map((o) => o.map((k) => k + 1).join('')), written = needs.map((_, i) => i + 1).join('');
    if (!orders.includes(written)) bad.push(`${at}: the written order is refused`);
    // A line that begins like this speaks about something said before it.
    s.lines.forEach((l, i) => { if (/^(So|Then|Therefore|Hence|Thus|This|These|But|Integrate|Insert|Divide|Add|Multiply|Together|It|They)\b/.test(l) && i && !needs[i].length) bad.push(`${at}: line ${i + 1} begins "${l.slice(0, 40)}" and may stand first`); });
    for (const [skill, k, what, good] of ORDERS) if (at.endsWith(`, ${skill}, proof ${k}`)) { found.add(skill); if (orders.sort().join(' ') !== good.split(' ').sort().join(' ')) bad.push(`${at}, ${what}: accepts ${orders.join(' ')}, and not ${good}`); }
  }
  if (!process.env.CH) for (const [skill] of ORDERS) if (!found.has(skill)) bad.push(`no proof found for ${skill}`);
  assert.ok(!bad.length, bad.join('\n'));
});
