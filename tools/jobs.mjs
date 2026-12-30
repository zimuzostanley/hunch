// Detached answers live only in this helper. A job ID is random and is useful
// only after the normal pairing, origin and device checks have succeeded.
import { Problem } from './ask-cli.mjs';

const ttl = 6 * 60 * 60 * 1000;
const maxBytes = 16 * 1024 * 1024;
export function jobs() {
  const entries = new Map();
  function drop(key) {
    clearTimeout(entries.get(key)?.timer);
    entries.delete(key);
  }
  function trim() {
    let bytes = 0, kept = 0;
    for (const [key, task] of [...entries].reverse()) {
      if (!task.result) continue;
      if (task.until <= Date.now() || bytes + task.size > maxBytes || kept >= 96) drop(key);
      else { bytes += task.size; kept++; }
    }
  }
  return async function handle(route, owner, id, run) {
    if (typeof id !== 'string' || !/^[0-9a-f]{48}$/.test(id)) throw new Problem('Invalid job ID.');
    const key = JSON.stringify([owner, id]);
    let task = entries.get(key);
    if (route === 'cancel') {
      task?.stop?.abort();
      drop(key);
      // Stop can overtake the initial upload on another connection.
      if (!task?.stop) {
        const result = [404, { error:'Stopped.' }];
        entries.set(key, { result, size:0, until:Date.now() + 60000, timer:setTimeout(() => drop(key), 60000).unref() });
        trim();
      }
      return [200, { stopped:true }];
    }
    if (!task) {
      if (route !== 'answer') throw new Problem('This answer is no longer available.', 404);
      const stop = new AbortController();
      const work = { stop };
      entries.set(key, work);
      const save = (status, data) => {
        work.result = [status, data];
        if (entries.get(key) !== work) return;
        work.size = Buffer.byteLength(JSON.stringify(data));
        work.until = Date.now() + ttl;
        work.timer = setTimeout(() => drop(key), ttl).unref();
        trim();
      };
      work.done = run(stop.signal).then(value => save(200, value), e => {
        if (e instanceof Problem) save(e.status, { error:e.message });
        else save(500, { error:'The program couldn’t answer.' });
      });
      task = work;
    }
    // Acknowledge submission promptly. Subsequent reads wait briefly so a
    // phone doesn't need to poll constantly or hold an entire CLI run open.
    if (!task.result && route === 'result') {
      let timer;
      await Promise.race([task.done, new Promise(resolve => { timer = setTimeout(resolve, 5000); })]);
      clearTimeout(timer);
    }
    return task.result ?? [202, { pending:true }];
  };
}
