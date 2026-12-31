// The helper owns the running process. Chat receipts belong to their tab.
// Lesson requests belong to My lessons in this browser. Neither stores a
// pairing token or API key. Reading an answer still requires pairing.
const prefix = 'pending-answer/';
const lifetime = 6 * 60 * 60 * 1000;

const unique = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(24)), (n) => n.toString(16).padStart(2, '0')).join('');

export function receipt(slot, provider, data) {
  return { id: unique(), slot, at: Date.now(), provider, data, resume: false };
}

const storage = slot => slot.startsWith('lesson/') ? localStorage : sessionStorage;

export function pendingLessons() {
  // Older versions kept one unfinished lesson in the original tab.
  const tasks = [pending('lesson')];
  try {
    for (const key of Object.keys(localStorage))
      if (key.startsWith(prefix + 'lesson/')) tasks.push(pending(key.slice(prefix.length)));
  } catch { /* Private storage is optional. */ }
  return tasks.filter(Boolean);
}

export function pending(slot) {
  try {
    const saved = JSON.parse(storage(slot).getItem(prefix + slot) ?? 'null');
    if (saved && saved.slot === slot && /^[0-9a-f]{48}$/.test(saved.id) && Date.now() - saved.at < lifetime)
      return { ...saved, resume: true };
    if (saved) storage(slot).removeItem(prefix + slot);
  } catch {
    /* Private storage is optional. */
  }
  return undefined;
}

export function forgetJob(task) {
  if (!task) return;
  try {
    if (pending(task.slot)?.id === task.id) storage(task.slot).removeItem(prefix + task.slot);
  } catch {
    /* Private storage is optional. */
  }
}

export function forgetJobs() {
  for (const name of ['sessionStorage', 'localStorage']) {
    try {
      const store = window[name];
      for (const key of Object.keys(store)) if (key.startsWith(prefix)) store.removeItem(key);
    } catch { /* Private storage is optional. */ }
  }
}

// Also wake up after bfcache restoration, network recovery, or a phone unlock.
function pause(ms, signal) {
  return new Promise((resolve) => {
    const timer = setTimeout(wake, ms);
    function wake() {
      clearTimeout(timer);
      window.removeEventListener('online', wake);
      window.removeEventListener('pageshow', wake);
      document.removeEventListener('visibilitychange', wake);
      signal.removeEventListener('abort', wake);
      resolve();
    }
    window.addEventListener('online', wake);
    window.addEventListener('pageshow', wake);
    document.addEventListener('visibilitychange', wake);
    signal.addEventListener('abort', wake);
    if (signal.aborted) wake();
  });
}

export async function runJob(post, payload, signal, task) {
  signal.throwIfAborted();
  const job = task?.id ?? unique();
  const stop = () => {
    forgetJob(task);
    void post('cancel', { job }, AbortSignal.timeout(8000)).catch(() => {});
  };
  signal.addEventListener('abort', stop, { once: true });
  let collect = !!task?.resume;
  let failures = 0;
  let interrupted;
  try {
    if (task && !collect) {
      try {
        storage(task.slot).setItem(prefix + task.slot, JSON.stringify(task));
      } catch {
        /* This tab can still wait. */
      }
    }
    while (true) {
      signal.throwIfAborted();
      try {
        // A reconnect is always a read. Never start a second model run.
        const response = collect
          ? await post('result', { job }, AbortSignal.any([signal, AbortSignal.timeout(14000)]))
          : await post('answer', { ...payload, job }, signal);
        if (interrupted && response.status === 404) throw interrupted;
        if (response.status !== 202) {
          // A suspended tab may lose the connection while the body is arriving.
          const bytes = await response.arrayBuffer();
          // Leave the receipt intact if a hidden page gets evicted before
          // the user comes back. This also keeps browser tools in the foreground.
          while (document.hidden && !signal.aborted) await pause(30000, signal);
          signal.throwIfAborted();
          return new Response(bytes, { status: response.status, headers: response.headers });
        }
        collect = true;
        failures = 0;
        interrupted = undefined;
      } catch (error) {
        signal.throwIfAborted();
        if (
          !(error instanceof TypeError) &&
          !(error instanceof DOMException && error.name === 'TimeoutError')
        )
          throw error;
        if (interrupted === error) throw error;
        // A dropped upload acknowledgement is ambiguous. Probe the ID once
        // before reporting a connection problem, never repeat the upload.
        if (!collect) interrupted = error;
        collect = true;
        if (document.hidden || !navigator.onLine) {
          failures = 0;
          while ((document.hidden || !navigator.onLine) && !signal.aborted) await pause(30000, signal);
        } else {
          if (++failures > (interrupted ? 2 : 5)) throw error;
          await pause(Math.min(5000, 250 * 2 ** failures), signal);
        }
      }
    }
  } finally {
    signal.removeEventListener('abort', stop);
  }
}
