// node tools/pools.mjs [--write] [book or subject]...   How many different problems each skill can make.
// --write saves the ones that never run out to site/deep.js, which is what puts the ∞ beside them.
// Work is split over a few processes; each looks at every nth skill.
import { fork } from 'node:child_process'; import { writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const DRAWS = 300, PARTS = 4, args = process.argv.slice(2), part = process.env.PART;
/** What makes one problem different from another. The order of the choices doesn't. */
export const same = (q) => JSON.stringify([q.ask, q.say, q.show, q.fields?.map((f) => [f.label, f.answer]), q.options && [...q.options].map(String).sort(), q.lines, q.cards, q.starts, q.goals, q.was, q.id, q.of, q.pays, q.answers, q.rows]);
/** The same draws every time, so the answer doesn't change from run to run. */
const seeded = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** About how many problems each level has, judged by how often 300 draws repeat themselves (as with shared birthdays). */
export function pool(c, id, n = DRAWS) { return c.skills[id].rungs.map(([, , f], at) => { const seen = new Set(), r = seeded(at + 1); let got = 0; for (let i = 0; got < n && i < n * 200; i++) { const q = f(r, []); if (!q) continue; got++; seen.add(same(q)); } const u = seen.size, twice = got - u; return twice > n / 2 ? u : Math.round((got * got) / (2 * Math.max(0.5, twice))); }); }
/** Marked as never running out: 500 or more problems across its levels, and no level is a short list. */
export const deep = (sizes) => sizes.reduce((a, b) => a + b, 0) >= 500 && Math.min(...sizes) >= 40;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (part !== undefined) {
    const c = await import('../site/core.js'), b = await import('../site/books/index.js'); await b.load(c.addBook);
    const ids = Object.keys(c.skills).filter((x) => !args.filter((a) => !a.startsWith('-')).length || args.some((a) => x.startsWith(`${a}/`) || c.skills[x].subject === a)), out = [];
    ids.forEach((id, i) => { if (i % PARTS === Number(part)) { const t = performance.now(), n = pool(c, id); out.push([id, c.skills[id].subject, n, Math.round(performance.now() - t)]); } });
    process.send(out);
  } else {
    const all = (await Promise.all(Array.from({ length: PARTS }, (_, i) => new Promise((ok, no) => { const p = fork(fileURLToPath(import.meta.url), args, { env: { ...process.env, PART: String(i) } }); let got; p.on('message', (m) => { got = m; }); p.on('exit', (x) => (got ? ok(got) : no(new Error(`part ${i} stopped with ${x}`)))); })))).flat().sort((a, b) => (a[0] < b[0] ? -1 : 1));
    const by = {}; for (const [, sub, n] of all) { const x = (by[sub] ??= [0, 0]); x[1]++; if (deep(n)) x[0]++; }
    for (const [sub, [d, n]] of Object.entries(by)) console.log(`${sub}: ${d} of ${n} never run out`);
    if (args.includes('--list')) for (const [id, , n] of all.filter((x) => !deep(x[2]))) console.log(`  ${id}: ${n.join(', ')}`);
    console.log('slowest', all.sort((a, b) => b[3] - a[3]).slice(0, 4).map((x) => `${x[0]} ${x[3]} ms`).join(', '));
    if (args.includes('--write') && args.some((a) => !a.startsWith('-'))) { console.log('Not saved: --write needs every skill, so leave out the names.'); process.exitCode = 1; } else if (args.includes('--write')) writeFileSync(new URL('../site/deep.js', import.meta.url), `// Skills that never run out of new problems. Written by tools/pools.mjs, so don't edit it by hand.\nexport const deep = new Set(${JSON.stringify(all.filter((x) => deep(x[2])).map((x) => x[0]).sort())});\n`);
  }
}
