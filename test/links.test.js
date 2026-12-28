// A link brings back the very same problem: from its seed alone, in another browser, whatever was made before it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import * as core from '../site/core.js';
import { loadAll } from '../site/books/index.js';
import { typeset } from '../site/mathify.js';
import { markOf } from '../site/share.js';

await loadAll(core.addBook, () => {});
const SEEDS = [1, 77, 5040, 123456789, 2147483640];
/** Every level of every skill, from a few seeds. `back` goes through them in the opposite order. */
function all(back) {
  const jobs = Object.values(core.skills).flatMap((k) => k.rungs.flatMap((_, at) => SEEDS.map((seed) => [k.id, at, seed]))), out = {};
  if (back) jobs.reverse();
  for (const [id, at, seed] of jobs) { let q = null; try { q = core.remake(id, at, seed); } catch (e) { q = { threw: e.message }; } out[`${id}~${at}~${seed}`] = q && !q.threw ? `${JSON.stringify(q)} ${markOf(typeset(q))} ${markOf(q)}` : JSON.stringify(q); }
  return out;
}
if (process.argv.includes('--again')) { const { createHash } = await import('node:crypto'); const { writeSync } = await import('node:fs'), out = all(true); let text = `HASHES ${JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, createHash('md5').update(v).digest('hex').slice(0, 8)])))}\n`; while (text) { try { text = text.slice(writeSync(1, text.slice(0, 4096))); } catch (e) { if (e.code !== 'EAGAIN') throw e; await new Promise((ok) => setTimeout(ok, 5)); } } process.exit(0); }

test('a seed makes the same problem in another process and in another order', async () => {
  const { createHash } = await import('node:crypto'), other = promisify(execFile)(process.execPath, [fileURLToPath(import.meta.url), '--again'], { maxBuffer: 1 << 28 }), here = all(false), made = Object.values(here).filter((x) => x.includes('"made"')).length;
  const text = (await other).stdout, there = JSON.parse(text.split('\n').find((x) => x.startsWith('HASHES ')).slice(7));
  const off = Object.keys(here).filter((k) => createHash('md5').update(here[k]).digest('hex').slice(0, 8) !== there[k]);
  console.log(`${Object.keys(here).length} tried, ${made} made`); assert.deepEqual(off.slice(0, 20), [], `${off.length} differ`); assert.ok(made > 5000);
});
test('what practice deals can be made again from its own link', () => {
  for (const k of Object.values(core.skills)) k.rungs.forEach((_, at) => { const q = core.make(k.id, at); assert.deepEqual(core.remake(k.id, ...q.made), q, k.id); });
});
test('a second answer to the same problem is known, on another device too', () => {
  const s = core.fresh(), q = core.make('mental/add', 1); assert.ok(!core.answered(s, q)); core.record(s, q, 1); assert.ok(core.answered(s, q));
  assert.ok(core.answered(core.merge(core.fresh(), s), q)); assert.ok(core.answered(core.merge(JSON.parse(JSON.stringify(s)), core.fresh()), q)); assert.equal(core.merge(core.fresh(), null).done, undefined);
});
