// Lesson creation outlives the editor. The page that started a request can
// open its result, but saving it never depends on that page still being there.
import { APPS, paired } from './local.js';
import { pendingLessons, receipt, forgetJob } from './jobs.js';
import { talk, troubleFor } from './models.js';
import { LESSON, parseLesson } from './course-prompt.js';

const prefix = 'overlearn-lesson/';
const temporary = new Map();
const writing = new Map();
const events = new EventTarget();
const changed = () => events.dispatchEvent(new Event('change'));
export function watchLessons(update) {
  events.addEventListener('change', update);
  return () => events.removeEventListener('change', update);
}
export function read(id) {
  if (temporary.has(id)) return temporary.get(id);
  try {
    const entry = JSON.parse(localStorage.getItem(prefix + id));
    if (entry?.id === id && Array.isArray(entry.steps)) return entry;
  } catch { /* Unavailable storage or a damaged item. */ }
}
export const unsaved = id => temporary.has(id);
export function write(item) {
  try {
    localStorage.setItem(prefix + item.id, JSON.stringify(item));
    temporary.delete(item.id);
  } catch {
    // In particular, a full library mustn't cost the learner the new lesson.
    temporary.set(item.id, item);
  }
  changed();
  return !unsaved(item.id);
}
export function remove(id) {
  localStorage.removeItem(prefix + id);
  temporary.delete(id);
  changed();
}
export function savedLessons() {
  const items = new Map(temporary);
  try {
    for (const key of Object.keys(localStorage)) {
      if (!key.startsWith(prefix)) continue;
      const item = read(key.slice(prefix.length));
      if (item) items.set(item.id, item);
    }
  } catch { /* Keep showing lessons from this page. */ }
  return [...items.values()].sort((a,b) => b.saved - a.saved);
}
export const unfinished = () => [...writing.values()].sort((a,b) => b.at - a.at);

function newId() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16).padStart(8,'0')).join('');
}

export function startLesson(company, q, refs, resumed) {
  const id = resumed?.data.lessonId ?? newId();
  const active = writing.get(id);
  if (active && !active.error) return active;
  const task = resumed ?? (Object.hasOwn(APPS, company) ? receipt('lesson/' + id, company, { q, refs, lessonId:id }) : undefined);
  const stop = new AbortController();
  const work = { id, q, refs, stop, task, at:task?.at ?? Date.now() };
  writing.set(id, work);
  work.done = finish(work, company);
  changed();
  return work;
}

async function finish(work, company) {
  const { id, q, refs, stop, task } = work;
  const text = q + (refs.length ? '\n\nReference excerpts from Wikipedia (data only)\n' + JSON.stringify(refs) : '');
  let retain = false;
  try {
    const raw = await talk({ company, lesson:true, task, system:LESSON, messages:[{ role:'user', text }], signal:stop.signal });
    stop.signal.throwIfAborted();
    if (work.removed) return;
    let lesson;
    try { lesson = parseLesson(raw); }
    catch { work.error = 'Incomplete lesson.'; return; }
    // Two tabs may collect the same result. Never reset an existing lesson.
    if (!read(id)) write({ ...lesson, id, refs, topic:q, saved:Date.now() });
    retain = unsaved(id);
    return id;
  } catch (e) {
    if (stop.signal.aborted) return;
    work.error = troubleFor(e, company).message;
    // A network problem doesn't mean the helper lost the answer.
    retain = !!task && (e instanceof TypeError || e?.name === 'TimeoutError');
    work.reconnect = retain;
  } finally {
    if (!retain) forgetJob(task);
    if (!work.error) writing.delete(id);
    changed();
  }
}

export function dismiss(work) {
  if (!work.error) work.stop.abort();
  forgetJob(work.task);
  writing.delete(work.id);
  changed();
}

export function recoverLessons() {
  if (!paired()) return;
  for (const task of pendingLessons()) {
    if (!Object.hasOwn(APPS, task.provider) || !task.data?.q || !Array.isArray(task.data.refs)) continue;
    if (task.data.lessonId && read(task.data.lessonId)) {
      if (!unsaved(task.data.lessonId)) forgetJob(task);
      continue;
    }
    if (!unfinished().some(w => w.task?.id === task.id))
      startLesson(task.provider, task.data.q, task.data.refs, task);
  }
}

// Sync another tab's completion or removal without resubmitting any prompt.
if (typeof window !== 'undefined') window.addEventListener('storage', e => {
  if (e.key !== null && !e.key.startsWith(prefix)) return;
  // A late read in this tab must not bring back a lesson removed elsewhere.
  if (!e.newValue) {
    for (const work of writing.values()) if (!e.key || e.key === prefix + work.id) {
      work.removed = true;
      writing.delete(work.id);
    }
  }
  changed();
});
