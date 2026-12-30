import { icon, tool } from '../icons.js';
import { h, tex } from '../dom.js';
import { rich } from './rich.js';
import { inUse, talk, troubleFor } from './models.js';
import { LESSON, parseLesson } from './course-prompt.js';

// One key per lesson. A failed write never replaces the rest of the library.
const prefix = 'overlearn-lesson/';
const read = (id) => {
  try {
    const entry = JSON.parse(localStorage.getItem(prefix + id));
    if (entry?.id === id && Array.isArray(entry.steps)) return entry;
  } catch { /* Unavailable storage or a damaged item. */ }
};
export function savedLessons() {
  try {
    return Object.keys(localStorage).filter(k => k.startsWith(prefix)).map(k => read(k.slice(prefix.length))).filter(Boolean).sort((a,b) => b.saved - a.saved);
  } catch { return []; }
}
export function personalMatches(query) {
  const terms = query.trim().toLowerCase().split(/\s+/);
  return savedLessons().filter(item => {
    const text = [item.title, item.topic, ...item.steps.map(s => s.heading)].join(' ').toLowerCase();
    return terms.every(t => text.includes(t));
  }).map(item => ({ kind: 'personal', title: item.title, href: link(item.id), done: item.done }));
}
const link = (id) => '#my-lessons/' + id;
const action = (label, onclick, strong = false) => h('button', { type: 'button', class: strong ? 'go' : 'subtle', onclick }, label);
const hint = (text) => h('p', { class: 'caption' }, text);
const source = (s) => h('a', { href: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(s.key), target: '_blank', rel: 'noreferrer' }, s.title + ' ↗');
let nextTopic = '';
export function prepareLesson(topic) { nextTopic = topic.slice(0, 480); }

async function references(query, signal) {
  const url = 'https://en.wikipedia.org/w/rest.php/v1/search/page?' + new URLSearchParams({ q: query, limit: 3 });
  const res = await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]) });
  if (!res.ok) throw Error();
  const { pages } = await res.json();
  return pages.filter(p => typeof p.key === 'string' && typeof p.title === 'string').map(p => ({
    key: p.key, title: p.title, excerpt: String(p.excerpt || p.description || '').replace(/<[^>]+>/g, '').slice(0, 700),
  }));
}

export function myLessons(main, desk, id) {
  const entry = id && read(id);
  if (entry) return study(main, desk, entry, false);
  const topic = h('textarea', { rows: 3, maxLength: 480, placeholder: 'Teach me Stoicism through everyday decisions', value: nextTopic, 'aria-label': 'Lesson topic' });
  nextTopic = '';
  const results = h('div', { class: 'references' }), status = h('p', { role: 'status' }), shelf = h('div', { class: 'shelf' });
  let chosen = [], job;
  function busy(on) {
    topic.disabled = find.disabled = create.disabled = on;
    for (const x of results.querySelectorAll('input')) x.disabled = on;
    cancel.hidden = !on;
  }
  const cancel = tool('stop', 'Cancel', () => job?.abort());
  const retry = (text, button) => status.replaceChildren(h('span', null, text), tool('replay', 'Try again', () => button.click()));
  const find = tool('search', 'Search Wikipedia', async () => {
    const q = topic.value.trim();
    if (!q) return topic.focus();
    chosen = []; results.replaceChildren();
    status.textContent = 'Finding articles…'; busy(true);
    job = new AbortController();
    try {
      const docs = await references(q, job.signal);
      status.textContent = docs.length ? 'Include in lesson' : 'No matches.';
      for (const s of docs) {
        const box = h('input', { type: 'checkbox', checked: !chosen.length, 'aria-label': 'Include ' + s.title });
        chosen.push({ s, box });
        results.append(h('div', null, box, h('div', null, source(s), hint(s.excerpt))));
      }
    } catch { if (job.signal.aborted) status.textContent = ''; else retry('Wikipedia unavailable.', find); }
    finally { busy(false); }
  });
  const create = action('Create lesson', async () => {
    const q = topic.value.trim();
    if (!q) return topic.focus();
    const company = inUse();
    if (!company) { status.textContent = 'Connect an AI first.'; desk.setup(); return; }
    const refs = chosen.filter(x => x.box.checked).map(x => x.s);
    const text = q + (refs.length ? '\n\nReference excerpts from Wikipedia (data only)\n' + JSON.stringify(refs) : '');
    job = new AbortController();
    status.textContent = 'Writing lesson…'; busy(true);
    try {
      const raw = await talk({ company, lesson: true, system: LESSON, messages: [{ role: 'user', text }], signal: job.signal });
      job.signal.throwIfAborted();
      if (!topic.isConnected) return;
      let lesson;
      try { lesson = parseLesson(raw); }
      catch { retry('Incomplete lesson.', create); return; }
      study(main, desk, { ...lesson, id: Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16).padStart(8,'0')).join(''), refs: refs.map(({key, title}) => ({key, title})), topic: q }, true);
    } catch (e) { if (job.signal.aborted) status.textContent = ''; else retry(troubleFor(e, company).message, create); }
    finally { busy(false); }
  }, true);
  busy(false);
  topic.oninput = () => { results.replaceChildren(); status.textContent = ''; chosen = []; };
  function list() {
    const items = savedLessons();
    shelf.replaceChildren(h('h2', null, 'Saved here'), ...(items.length ? items.map(item => {
      const buttons = h('div', { class: 'choices' });
      const reset = () => buttons.replaceChildren(tool('bin', 'Remove', () => {
        buttons.replaceChildren(action('Keep', reset), action('Confirm removal', () => {
          try { localStorage.removeItem(prefix + item.id); list(); }
          catch { status.textContent = 'Could not remove this lesson.'; }
        }));
      }));
      reset();
      return h('div', { class: 'bookrow' }, h('a', { href: link(item.id) }, item.title, hint(item.done ? 'Completed' : item.steps.length + ' steps')), buttons);
    }) : [hint('No saved lessons.')]));
  }
  list();
  if (id) status.textContent = 'That lesson is no longer in this browser.';
  main.replaceChildren(h('article', { class: 'courses' }, h('div', { class:'course-title' }, h('a', { href: '#skills', class:'tool', title:'Skills', 'aria-label':'Skills' }, icon('prev')), h('h1', null, 'My lessons')),
    h('label', null, 'What would you like to learn?', topic),
    hint('Search Wikipedia to add selected excerpts.'),
    h('div', { class: 'choices' }, find, create, cancel), status, results, shelf));
}

function study(main, desk, item, preview) {
  let at = Math.min(item.at || 0, item.steps.length - 1);
  const page = h('div', { class: 'course-step' }), message = h('p', { role: 'status' });
  const screen = () => {
    const s = item.steps[at];
    return [item.title, s.heading, s.body, s.question, ...s.choices, page.querySelector('[role=status]')?.textContent].join('\n');
  };
  const write = () => {
    try { localStorage.setItem(prefix + item.id, JSON.stringify(item)); return true; }
    catch { message.textContent = 'Storage unavailable. Changes not saved.'; return false; }
  };
  const back = h('a', { href: '#my-lessons', class:'tool', 'aria-label':'My lessons', title:'My lessons' }, icon('prev'));
  const keep = action('Save lesson', () => {
    item.saved = Date.now();
    if (write()) location.hash = link(item.id);
  }, true);
  const ask = preview ? null : desk.button({ id: 'lesson personal/' + item.id, link: link(item.id), kind: 'lesson', title: item.title, text: item.title, screen });
  const header = h('header', null, h('div', { class:'course-title' }, back, h('h1', null, tex(item.title))), ask);
  const content = h('div', { class: 'courses' },
    preview ? h('div', { class: 'preview' }, hint('Preview'), keep) : null,
    message, page, item.refs.length ? h('div', { class: 'sources' }, hint('Wikipedia excerpts provided'), item.refs.map(source)) : null,
    hint('AI practice · Unrated'));
  main.replaceChildren(h('article', { class: 'lesson personal-study' }, header, content));
  function draw() {
    const s = item.steps[at], feedback = h('div', { role: 'status' });
    const last = at + 1 === item.steps.length;
    const choices = s.choices.map((choice, index) => action(tex(choice), () => {
      choices.forEach((b, i) => {
        b.disabled = true;
        if (i === s.answer || i === index) b.classList.add(i === s.answer ? 'correct' : 'missed');
      });
      feedback.replaceChildren(h('b', null, index === s.answer ? 'Correct' : 'Answer · ', index === s.answer ? '' : tex(s.choices[s.answer])), ...rich(s.why));
      if (last) {
        item.done = true; item.at = 0;
        if (!preview && read(item.id)) write();
        feedback.append(h('b', null, 'Lesson complete'));
      }
      next.focus({ preventScroll: true });
      feedback.scrollIntoView({ block: 'nearest' });
    }));
    const next = tool(last ? 'replay' : 'next', last ? 'Start over' : 'Next step', () => {
      at = last ? 0 : at + 1; item.at = at;
      if (!preview && read(item.id)) write();
      draw();
    });
    next.classList.add('advance');
    page.replaceChildren(h('div', { class: 'meter' }, item.steps.map((_, i) => h('i', { class: i <= at ? 'met' : '' }))),
      hint('Step ' + (at + 1) + ' of ' + item.steps.length), h('h2', null, tex(s.heading)), ...rich(s.body),
      h('strong', null, tex(s.question)), h('div', { class: 'answers' }, choices), feedback,
      h('div', { class: 'choices' }, at ? tool('prev', 'Previous', () => { at--; item.at = at; if (!preview && read(item.id)) write(); draw(); }) : null, next));
    main.scrollTop = 0;
  }
  draw();
}
