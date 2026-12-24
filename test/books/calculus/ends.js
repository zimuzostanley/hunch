// Does every maker come to an end? Each rung is made with many seeds, and with three broken random sources that always give
// the same number. A stuck maker is named with its skill, rung and seed.
// Two guards. A loop that keeps drawing random numbers is stopped after a million draws. A loop that draws none can only be
// seen from outside, so the makers run in a worker and this thread watches. It goes by the processor time spent on one
// problem, not by the clock, so a busy machine is not taken for a hang.
import test from 'node:test';
import assert from 'node:assert/strict';
import { getPriority, setPriority } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { seeded } from '../../../site/books/kit.js';
import book, { ending } from '../../../site/books/calculus.js';

const DRAWS = 1e6, CPU_MS = 15000, FIXED = [0, 0.5, 0.999999];
const rungs = book.chapters.flatMap((c) => c.skills.flatMap((s) => s.rungs.map(([, , make], at) => ({ name: `ch ${c.n} ${s.id}[${at}]`, make }))));
const guarded = (r) => { let n = 0; return () => { if (++n > DRAWS) throw new Error('still drawing after a million random numbers'); return r(); }; };
const STUCK = [{ name: 'draws for ever', make: (r) => { while (r() < 2); } }, { name: 'draws nothing', make: () => { for (;;); } }, { name: 'turns all down', make: ending(() => null, 'turns all down') }];

/** Runs the makers in a worker. Resolves with a list of complaints. */
function watch(data, cpu) {
  return new Promise((done) => {
    const at = new Int32Array(new SharedArrayBuffer(12)), w = new Worker(new URL(import.meta.url), { workerData: { ...data, at } }), bad = [];
    let last = -1, from = process.cpuUsage();
    const spent = () => { const u = process.cpuUsage(from); return (u.user + u.system) / 1000; };
    const timer = setInterval(() => { if (at[2] !== last) { last = at[2]; from = process.cpuUsage(); } else if (last > 0 && spent() > cpu) { const list = data.stuck ? STUCK : rungs; end(`${list[at[0]].name} seed ${at[1]}: no end after ${cpu / 1000} s of processor time`); } }, 100);
    const end = (x) => { clearInterval(timer); if (x) bad.push(x); w.terminate(); done(bad); };
    w.on('message', (m) => (m === 'end' ? end() : bad.push(m))); w.on('error', (e) => end(`worker: ${e.message}`));
  });
}

export function ends(part, of, seeds = 150) {
  if (process.env.HUNCH_CALCULUS !== '1' && !process.argv[1]?.includes('/calculus/')) return;
  setPriority(Math.max(10, getPriority()));
  test(`every maker ends, part ${part + 1} of ${of}`, async () => assert.deepEqual(await watch({ part, of, seeds }, CPU_MS), []));
  if (part === 0) test('the watch sees a stuck maker', async () => { for (const [i, re] of [/still drawing/, /no end after/, /turns down every draw/].entries()) { const bad = await watch({ stuck: true, part: i, of: STUCK.length, seeds: 1 }, 1000); assert.match(bad.join(), re); assert.ok(bad[0].startsWith(STUCK[i].name)); } });
}

if (!isMainThread && workerData?.at) {
  const { part, of, seeds, at, stuck } = workerData, list = stuck ? STUCK : rungs;
  for (let i = part; i < list.length; i += of) for (let s = 1; s <= seeds + FIXED.length; s++) {
    const f = s > seeds ? FIXED[s - seeds - 1] : null; at[0] = i; at[1] = s; at[2]++;
    try { if (!list[i].make(guarded(f === null ? seeded(s * 6007 + i) : () => f))) throw new Error('no problem came back'); } catch (e) { parentPort.postMessage(`${list[i].name} seed ${f === null ? s : `fixed at ${f}`}: ${e.message}`); if (stuck) break; }
  }
  parentPort.postMessage('end');
}
