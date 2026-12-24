// Does every maker come to an end? Each rung is made with many seeds, and with three broken random sources that always give
// the same number. The makers run in a worker while this thread watches the processor time spent on one problem, so a loop
// that never ends is stopped and named by its skill, rung and seed, and a busy machine is not taken for a hang.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { seeded } from '../../../site/books/kit.js';
import book from '../../../site/books/statistics.js';

const DRAWS = 1e6, CPU_MS = 12000, FIXED = [0, 0.5, 0.999999];
const rungs = book.chapters.flatMap((c) => c.skills.flatMap((s) => s.rungs.map(([, , make], at) => ({ name: `ch ${c.n} ${s.id}[${at}]`, make }))));
const STUCK = [{ name: 'draws for ever', make: (r) => { while (r() < 2); } }, { name: 'draws nothing', make: () => { for (;;); } }];
const guarded = (r) => { let n = 0; return () => { if (++n > DRAWS) throw new Error('still drawing after a million random numbers'); return r(); }; };

function watch(data, cpu) {
  return new Promise((done) => {
    const at = new Int32Array(new SharedArrayBuffer(12)), w = new Worker(new URL(import.meta.url), { workerData: { ...data, at } }), bad = [];
    let last = -1, from = process.cpuUsage();
    const spent = () => { const u = process.cpuUsage(from); return (u.user + u.system) / 1000; };
    const end = (x) => { clearInterval(timer); if (x) bad.push(x); w.terminate(); done(bad); };
    const timer = setInterval(() => { if (at[2] !== last) { last = at[2]; from = process.cpuUsage(); } else if (last > 0 && spent() > cpu) end(`${(data.stuck ? STUCK : rungs)[at[0]].name} seed ${at[1]}: no end after ${cpu / 1000} s of processor time`); }, 100);
    w.on('message', (m) => (m === 'end' ? end() : bad.push(m))); w.on('error', (e) => end(`worker: ${e.message}`));
  });
}

/** Call from the book's test file. seeds is how many problems of each rung are made. */
export function ends(seeds = 150) {
  test('every maker ends', async () => assert.deepEqual(await watch({ seeds }, CPU_MS), []));
  test('the watch sees a stuck maker', async () => { for (const [i, re] of [/still drawing/, /no end after/].entries()) { const bad = await watch({ stuck: true, only: i, seeds: 1 }, 1000); assert.match(bad.join(), re); assert.ok(bad[0].startsWith(STUCK[i].name)); } });
}

if (!isMainThread && workerData?.at) {
  const { seeds, at, stuck, only } = workerData, list = stuck ? STUCK : rungs;
  list.forEach(({ name, make }, i) => { if (stuck && i !== only) return;
    for (let s = 1; s <= seeds + FIXED.length; s++) {
      const f = s > seeds ? FIXED[s - seeds - 1] : null; at[0] = i; at[1] = s; at[2]++;
      try { if (!make(guarded(f === null ? seeded(s * 6007 + i) : () => f))) throw new Error('no problem came back'); } catch (e) { parentPort.postMessage(`${name} seed ${f === null ? s : `fixed at ${f}`}: ${e.message}`); if (stuck) break; }
    } });
  parentPort.postMessage('end');
}
