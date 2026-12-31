import { submitButtons } from './submit.js';
import { icon, tool } from '../icons.js';
import { h, tex } from '../dom.js';
import { rich } from './rich.js';
import { inUse } from './models.js';
import { read, write, remove, unsaved, savedLessons, startLesson, recoverLessons, unfinished, dismiss, watchLessons } from './lesson-store.js';
export { savedLessons };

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
  if (entry) return study(main, desk, entry);
  const topic = h('textarea', { rows:1, maxLength:480, placeholder:'Create a lesson', value:nextTopic,
    enterKeyHint:'send', 'aria-label':'Lesson topic', onkeydown:e => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        if (!e.repeat && !send.disabled) form.requestSubmit();
      }
    } });
  nextTopic = '';
  const results = h('div', { class: 'references' }), status = h('p', { role: 'status' }), shelf = h('div', { class: 'shelf' });
  let chosen = [], job, current;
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
    list();
  }
  const progress = text => h('span', { class:'working' }, text);
  const retry = (text, button) => status.replaceChildren(h('span', null, text), tool('replay', 'Try again', () => button.click()));
  const find = h('button', { type:'button', class:'wiki-search', onclick:async () => {
    const q = topic.value.trim();
    if (!q) return topic.focus();
    chosen = []; results.replaceChildren();
    status.replaceChildren(progress('Finding articles')); busy(true);
    job = new AbortController();
    try {
      const docs = await references(q, job.signal);
      status.textContent = docs.length ? 'Include from Wikipedia' : 'No matches.';
      showRefs(docs);
    } catch { if (job.signal.aborted) status.textContent = ''; else retry('Wikipedia unavailable.', find); }
    finally { busy(false); }
  } }, icon('search'), 'Search Wikipedia');
  function showRefs(docs, all = false) {
    chosen = [];
    results.replaceChildren();
    for (const s of docs) {
      const box = h('input', { type:'checkbox', checked:all || !chosen.length, 'aria-label':'Include ' + s.title });
      chosen.push({ s, box });
      results.append(h('div', null, h('label', null, box), h('div', null, source(s), s.excerpt ? hint(s.excerpt) : null)));
    }
  }
  function reuse(q, refs) {
    if (topic.disabled) return;
    topic.value = q;
    topic.dispatchEvent(new Event('input'));
    showRefs(refs.filter(s => s.excerpt), true);
    update();
    main.scrollTop = 0;
    topic.focus();
  }
  async function create() {
    const q = topic.value.trim();
    if (!q) return topic.focus();
    const resume = current?.reconnect ? { ...current.task, resume:true } : undefined;
    const company = resume?.provider ?? inUse();
    if (!company) { desk.setup(); return; }
    const refs = chosen.filter(x => x.box.checked).map(x => x.s);
    if (current && !resume) dismiss(current);
    status.replaceChildren(progress('Writing lesson'));
    busy(true);
    current = startLesson(company, q, refs, resume);
    job = current.stop;
    list();
    const made = await current.done;
    // Saving happens independently. Only follow the answer if the learner
    // is still waiting here, never pull them out of a different screen.
    if (!topic.isConnected) return;
    busy(false);
    if (current.error) { retry(current.error, send); return; }
    current = undefined;
    status.textContent = '';
    if (made) {
      if (location.hash === '#my-lessons' && !main.inert) location.hash = link(made);
      else { topic.value = ''; showRefs([]); update(); }
    }
    list();
  }
  topic.oninput = () => {
    if (current?.error) {
      if (!current.reconnect) dismiss(current);
      current = undefined;
      list();
    }
    showRefs([]);
    status.textContent = '';
    update();
  };
  function list() {
    const pending = unfinished().filter(work => work !== current).map(work => {
      const state = work.error || progress('Writing lesson');
      const controls = h('div', { class:'choices' });
      if (work.error) {
        const again = tool('replay', work.reconnect ? 'Reconnect' : 'Try again', () => {
          reuse(work.q, work.refs);
          current = work;
          void create();
        });
        again.disabled = topic.disabled;
        controls.append(again);
      }
      controls.append(tool(work.error ? 'bin' : 'stop', work.error ? 'Remove' : 'Cancel lesson', () => dismiss(work)));
      return h('div', { class:'bookrow pending-lesson' }, h('div', null, work.q, hint(state)), controls);
    });
    const saved = savedLessons().map(item => {
      const buttons = h('div', { class:'choices' });
      const edit = tool('pen', 'Reuse topic', () => reuse(item.topic || item.title, item.refs ?? []));
      edit.disabled = topic.disabled;
      const reset = () => buttons.replaceChildren(edit, tool('bin', 'Remove', () => {
        buttons.replaceChildren(action('Keep', reset), action('Confirm removal', () => {
          try { remove(item.id); }
          catch { status.textContent = 'Could not remove this lesson.'; }
        }));
      }));
      reset();
      const progress = item.done ? 'Completed' : item.at ? 'Step ' + (item.at + 1) + ' of ' + item.steps.length : item.steps.length + ' steps';
      return h('div', { class: 'bookrow' }, h('a', { href: link(item.id) }, item.title, hint(unsaved(item.id) ? 'Only in this tab' : progress)), buttons);
    });
    shelf.replaceChildren(...pending, ...saved);
  }
  if (id) status.textContent = 'That lesson is no longer in this browser.';
  const editor = h('article', { class:'courses' },
    h('div', { class:'course-title' }, h('a', { href:'#skills', class:'tool', title:'Skills', 'aria-label':'Skills' }, icon('prev')), h('h1', null, 'My lessons')),
    h('div', { class:'lesson-entry' }, form, find, status, results), shelf);
  main.replaceChildren(editor);
  recoverLessons();
  list();
  const unwatch = watchLessons(list);
  window.addEventListener('hashchange', unwatch, { once:true });
  update();
}

function study(main, desk, item) {
  let at = Math.min(item.at || 0, item.steps.length - 1);
  const page = h('div', { class: 'course-step' }), message = h('p', { role: 'status' });
  let picked;
  const screen = () => {
    const s = item.steps[at];
    return [item.title, 'Step ' + (at + 1) + ' of ' + item.steps.length, s.heading, s.body,
      s.question, ...s.choices.map((choice, i) => (i + 1) + '. ' + choice),
      ...(picked === undefined ? [] : ['Learner chose ' + (picked + 1), 'Correct choice ' + (s.answer + 1), s.why]),
    ].join('\n');
  };
  const view = () => {
    const s = item.steps[at];
    return h('div', null, h('b', null, tex(s.heading)), h('p', null, tex(s.question)),
      picked === undefined ? null : h('div', { class:'picked-choice' }, icon(picked === s.answer ? 'check' : 'close'), h('span', null, h('span', {class:'quiet'}, 'You chose '), tex(s.choices[picked]))));
  };
  function save() {
    if (!read(item.id)) { message.textContent = 'This lesson was removed.'; return; }
    if (write(item)) message.replaceChildren();
    else warn();
  }
  function warn() {
    message.replaceChildren('Storage unavailable. Only in this tab.', tool('saved', 'Retry save', save));
  }
  if (unsaved(item.id)) warn();
  const back = h('a', { href: '#my-lessons', class:'tool', 'aria-label':'My lessons', title:'My lessons' }, icon('prev'));
  const ask = desk.button({ id:'lesson personal/' + item.id, link:link(item.id), kind:'lesson', title:item.title, text:item.title, screen, view });
  const meter = h('div', { class:'course-progress' });
  const header = h('header', null, back, meter, ask);
  const content = h('div', { class: 'courses' }, h('h1', null, tex(item.title)), message, page,
    item.refs?.length ? h('div', { class: 'sources' }, hint('Wikipedia'), item.refs.map(source)) : null);
  main.replaceChildren(h('article', { class: 'lesson personal-study' }, header, content));
  function draw() {
    picked = undefined;
    const s = item.steps[at], feedback = h('div', { class:'reason', role:'status' });
    const last = at + 1 === item.steps.length;
    const choices = s.choices.map((choice, index) => action(h('span', null, tex(choice)), () => {
      picked = index;
      choices.forEach((b, i) => {
        b.disabled = true;
        if (i !== s.answer && i !== index) return;
        const right = i === s.answer;
        b.classList.add(right ? 'correct' : 'missed');
        b.append(icon(right ? 'check' : 'close'));
        b.setAttribute('aria-label', (right ? 'Correct answer, ' : 'Incorrect answer, ') + s.choices[i]);
      });
      const result = index === s.answer ? 'Correct.' : 'Incorrect. The correct answer is ' + s.choices[s.answer] + '.';
      feedback.replaceChildren(h('span', { class:'quiet' }, result), ...rich(s.why));
      if (last) {
        item.done = true; item.at = 0;
        save();
        feedback.append(h('b', null, 'Lesson complete'));
      }
      next.focus({ preventScroll: true });
      feedback.scrollIntoView({ block: 'nearest' });
    }));
    const next = tool(last ? 'replay' : 'next', last ? 'Start over' : 'Next step', () => {
      at = last ? 0 : at + 1; item.at = at;
      save();
      draw();
    });
    next.classList.add('advance');
    meter.replaceChildren(
      h('span', { class:'caption' }, 'Step ' + (at + 1) + ' of ' + item.steps.length),
      h('div', { class:'meter' }, item.steps.map((_,i) => h('i', { class:i <= at ? 'met' : '' }))));
    page.replaceChildren(h('h2', null, tex(s.heading)), ...rich(s.body),
      h('strong', null, tex(s.question)), h('div', { class: 'answers' }, choices), feedback,
      h('div', { class: 'choices' }, at ? tool('prev', 'Previous', () => { at--; item.at = at; save(); draw(); }) : null, next));
    main.scrollTop = 0;
  }
  draw();
}
