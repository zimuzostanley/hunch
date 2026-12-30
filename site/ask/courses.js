import { submitButtons } from './submit.js';
import { icon, tool } from '../icons.js';
import { h, tex } from '../dom.js';
import { rich } from './rich.js';
import { inUse, talk, troubleFor } from './models.js';
import { APPS, paired } from './local.js';
import { pending, receipt, forgetJob } from './jobs.js';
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
const action = (label, onclick) => h('button', { type: 'button', class: 'subtle', onclick }, label);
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
  const topic = h('textarea', { rows:1, maxLength:480, placeholder:'What do you want to learn?', value:nextTopic,
    enterKeyHint:'send', 'aria-label':'Lesson topic', onkeydown:e => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        if (!e.repeat && !send.disabled) form.requestSubmit();
      }
    } });
  nextTopic = '';
  const results = h('div', { class: 'references' }), status = h('p', { role: 'status' }), shelf = h('div', { class: 'shelf' });
  let chosen = [], job;
  const submit = submitButtons('Create lesson', 'Cancel', () => job?.abort());
  const { send } = submit;
  const form = h('form', { class:'lesson-prompt', onsubmit:e => {
    e.preventDefault();
    if (!topic.disabled && topic.value.trim()) create();
  } }, topic, send);
  function update() {
    const working = topic.disabled, empty = !topic.value.trim();
    submit.update(working, !empty);
    find.hidden = working || empty || !!chosen.length;
    topic.style.height = 'auto';
    topic.style.height = Math.min(140, topic.scrollHeight + 2) + 'px';
  }
  function busy(on) {
    topic.disabled = on;
    for (const x of results.querySelectorAll('input')) x.disabled = on;
    update();
  }
  const retry = (text, button) => status.replaceChildren(h('span', null, text), tool('replay', 'Try again', () => button.click()));
  const find = h('button', { type:'button', class:'wiki-search', onclick:async () => {
    const q = topic.value.trim();
    if (!q) return topic.focus();
    chosen = []; results.replaceChildren();
    status.textContent = 'Finding articles…'; busy(true);
    job = new AbortController();
    try {
      const docs = await references(q, job.signal);
      status.textContent = docs.length ? 'Include from Wikipedia' : 'No matches.';
      for (const s of docs) {
        const box = h('input', { type: 'checkbox', checked: !chosen.length, 'aria-label': 'Include ' + s.title });
        chosen.push({ s, box });
        results.append(h('div', null, h('label', null, box), h('div', null, source(s), hint(s.excerpt))));
      }
    } catch { if (job.signal.aborted) status.textContent = ''; else retry('Wikipedia unavailable.', find); }
    finally { busy(false); }
  } }, icon('search'), 'Search Wikipedia');
  async function create(resumed) {
    let delivered = false;
    const q = topic.value.trim();
    if (!q) return topic.focus();
    const company = resumed?.provider ?? inUse();
    if (!company) { desk.setup(); return; }
    const refs = resumed?.data.refs ?? chosen.filter(x => x.box.checked).map(x => x.s);
    const task = resumed ?? (Object.hasOwn(APPS, company) ? receipt('lesson', company, { q, refs }) : undefined);
    const text = q + (refs.length ? '\n\nReference excerpts from Wikipedia (data only)\n' + JSON.stringify(refs) : '');
    job = new AbortController();
    status.textContent = 'Writing lesson…'; busy(true);
    try {
      const raw = await talk({ company, lesson: true, task, system: LESSON, messages: [{ role: 'user', text }], signal: job.signal });
      job.signal.throwIfAborted();
      if (!topic.isConnected) return;
      let lesson;
      try { lesson = parseLesson(raw); }
      catch { retry('Incomplete lesson.', send); return; }
      delivered = true;
      status.textContent = '';
      study(main, desk, { ...lesson, id: Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16).padStart(8,'0')).join(''), refs: refs.map(({key, title}) => ({key, title})), topic: q }, () => {
        main.replaceChildren(editor);
        main.scrollTop = 0;
        update();
        topic.focus();
      });
    } catch (e) { if (job.signal.aborted) status.textContent = ''; else retry(troubleFor(e, company).message, send); }
    finally {
      // If the editor was left mid-request the next visit can collect it.
      if (topic.isConnected || delivered) forgetJob(task);
      busy(false);
    }
  }
  topic.oninput = () => { results.replaceChildren(); status.textContent = ''; chosen = []; update(); };
  function list() {
    const items = savedLessons();
    shelf.replaceChildren(...items.map(item => {
      const buttons = h('div', { class: 'choices' });
      const reset = () => buttons.replaceChildren(tool('bin', 'Remove', () => {
        buttons.replaceChildren(action('Keep', reset), action('Confirm removal', () => {
          try { localStorage.removeItem(prefix + item.id); list(); }
          catch { status.textContent = 'Could not remove this lesson.'; }
        }));
      }));
      reset();
      return h('div', { class: 'bookrow' }, h('a', { href: link(item.id) }, item.title, hint(item.done ? 'Completed' : item.at ? 'Step ' + (item.at + 1) + ' of ' + item.steps.length : item.steps.length + ' steps')), buttons);
    }));
  }
  list();
  if (id) status.textContent = 'That lesson is no longer in this browser.';
  const editor = h('article', { class:'courses' },
    h('div', { class:'course-title' }, h('a', { href:'#skills', class:'tool', title:'Skills', 'aria-label':'Skills' }, icon('prev')), h('h1', null, 'My lessons')),
    h('div', { class:'lesson-entry' }, form, find, status, results), shelf);
  main.replaceChildren(editor);
  const saved = paired() && !topic.value && pending('lesson');
  if (saved && Object.hasOwn(APPS, saved.provider) && saved.data?.q && Array.isArray(saved.data.refs)) {
    topic.value = saved.data.q;
    void create(saved);
  } else update();
}

function study(main, desk, item, backToDraft) {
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
  const preview = !!backToDraft;
  const back = preview ? tool('prev', 'Back to topic', backToDraft) : h('a', { href: '#my-lessons', class:'tool', 'aria-label':'My lessons', title:'My lessons' }, icon('prev'));
  const keep = tool('saved', 'Save lesson', () => {
    item.saved = Date.now();
    if (write()) location.hash = link(item.id);
  });
  const ask = preview ? null : desk.button({ id: 'lesson personal/' + item.id, link: link(item.id), kind: 'lesson', title: item.title, text: item.title, screen });
  const header = h('header', null, back, h('h1', null, tex(item.title)), preview ? keep : ask);
  const content = h('div', { class: 'courses' }, message, page,
    item.refs.length ? h('div', { class: 'sources' }, hint('Wikipedia'), item.refs.map(source)) : null);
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
    const progress = h('div', { class:'course-progress' },
      h('span', { class:preview ? 'caption preview' : 'caption' }, (preview ? 'Preview · ' : '') + 'Step ' + (at + 1) + ' of ' + item.steps.length),
      h('div', { class:'meter' }, item.steps.map((_,i) => h('i', { class:i <= at ? 'met' : '' }))));
    page.replaceChildren(progress, h('h2', null, tex(s.heading)), ...rich(s.body),
      h('strong', null, tex(s.question)), h('div', { class: 'answers' }, choices), feedback,
      h('div', { class: 'choices' }, at ? tool('prev', 'Previous', () => { at--; item.at = at; if (!preview && read(item.id)) write(); draw(); }) : null, next));
    main.scrollTop = 0;
  }
  draw();
}
