import { addBook, again, fmt, fresh, judge, make, mastered, inMix, merge, mine, next, open, record, rung, skills, subjects } from './core.js';
import { lessons, load, loadLessons } from './books/index.js';
import { mount } from './lessons/stage.js';
import { typeset } from './mathify.js';
import { h, matrix, picture, tex, views } from './views.js';

// ---------- What's remembered: here at once, and in your account when signed in
const KEY = 'hunch-2';
let s = fresh(); try { s = merge(JSON.parse(localStorage.getItem(KEY)), null); } catch { /* nothing kept yet */ }
let push = () => {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private window */ } push(); };
(async () => {
  const [db, user] = await Promise.all([globalThis.claude?.use('db'), globalThis.claude?.use('user')]), id = await user?.id();
  if (!db || !id) return;
  const doc = db.doc(`data/users/${id}/log`); let stored = null, busy = false;
  push = async () => {
    if (stored === null || busy) return;
    const now = JSON.stringify(s); if (now === stored) return;
    busy = true; try { await doc.set({ state: JSON.parse(now) }); stored = now; } catch (e) { console.error(e); busy = false; return; }
    busy = false; push();
  };
  doc.onSnapshot((snap) => {
    if (snap.metadata?.fromCache) return;
    const theirs = snap.exists ? snap.data().state : null; stored = JSON.stringify(theirs ?? 0);
    s = merge(s, theirs); save(); if (location.hash === '#progress' || location.hash === '#skills') show();
  }, (e) => console.error(e));
})().catch((e) => console.error(e));
let sample = null;
globalThis.claude?.use('sample').then((x) => { sample = x; dispatchEvent(new Event('can-ask')); }, () => {});

const main = document.getElementById('main');
let enter = null;
addEventListener('keydown', (e) => { if (e.key !== 'Enter' || e.repeat || !enter || e.target.closest?.('button, a, form, summary')) return; e.preventDefault(); enter(); });

// ---------- Ask Claude. The page worked out the answer; Claude only explains it.
function askBox(q, given, right) {
  const turns = [], thread = h('div'), input = h('input', { id: 'question', placeholder: 'Ask about this', 'aria-label': 'Ask about this', autocomplete: 'off', maxLength: 500 }), send = h('button', { type: 'submit' }, 'Ask');
  const { secs: _, rating, mix, key, ...facts } = q;
  const brief = `You're helping an adult get strong at maths in a training app. They just answered this problem and can see the answer and method.\n${JSON.stringify({ topic: skills[q.skill].name, ...facts, their_answer: given, they_were_right: right })}\nMatrices are [a, b, c, d] with rows (a b) and (c d). The answer and method were computed and are correct: never contradict them. Explain plainly and concretely. Two to six short sentences, plain text only: no Markdown, no LaTeX, no greeting, no praise.`;
  return h('div', null, thread, h('form', { onsubmit: async (e) => {
    e.preventDefault(); const text = input.value.trim(); if (!text || send.disabled) return;
    input.value = ''; send.disabled = true; const you = h('p', { class: 'asked' }, text), said = h('p', { class: 'said', 'aria-live': 'polite' }, 'Thinking…'); thread.append(you, said);
    try {
      const all = [...turns, { role: 'user', content: text }], { text: t } = await sample([{ role: 'user', content: `${brief}\n\nTheir question: ${all[0].content}` }, ...all.slice(1)], { cache: false, onText: ({ text: x }) => { said.textContent = x; } });
      said.textContent = t; turns.push({ role: 'user', content: text }, { role: 'assistant', content: t });
    } catch (err) { you.remove(); said.textContent = err?.code === 'rate_limited' ? 'Claude is busy. Try again in a minute.' : 'Claude couldn’t answer that. Try again.'; input.value = text; }
    send.disabled = false;
  } }, input, send));
}

// ---------- One problem
const secs = (ms) => (ms < 9950 ? (ms / 1000).toFixed(1) : Math.round(ms / 1000));
const shown = (q) => (q.kind === 'num' ? `${fmt(q.answer)}${q.unit === '%' || q.unit === '°' ? q.unit : q.unit ? ` ${q.unit}` : ''}` : null);
const list = (steps) => h('ol', null, steps.map((t) => h('li', null, tex(t))));
function verdict(q, given, right, ms, slow, helped) {
  const big = (tone, a, b) => h('p', { class: `verdict ${tone}`, role: 'status' }, a, b ? h('small', null, b) : null);
  if (given === null) return big('', q.kind === 'num' ? shown(q) : 'Here’s how');
  if (right) return big('good', q.kind === 'num' ? `${shown(q)}. Right` : q.kind === 'bet' ? (given ? 'Good bet' : 'Right to pass') : 'Right', q.kind === 'num' ? `${secs(ms)} seconds${slow ? `. Aim for about ${Math.round(q.secs)}` : ''}` : helped ? 'With help, so it counts for half' : null);
  if (q.kind === 'num') return big('bad', `It’s ${shown(q)}`, `You said ${fmt(given)}`);
  if (q.kind === 'nums' || q.kind === 'text') return big('bad', 'Not quite', q.kind === 'text' ? `It’s ${q.answer}. You said ${given}` : null);
  if (q.kind === 'bet') return big('bad', q.edge < 0 ? 'A losing bet' : given ? 'Good bet, too much on it' : 'You passed on a good bet');
  if (q.kind === 'aim') return big('bad', 'Missed', `${given.angle}° ${q.bearingOnly ? '' : `and ${given.range} away `}was yours. It’s ${[...new Set(q.answers.map((a) => Math.round(a)))].join('° or ')}°${q.bearingOnly ? '' : ` and ${Math.round(q.range)}`}.`);
  if (q.kind === 'flaw') return big('bad', q.bad < 0 ? 'Every line holds' : given.line === q.bad ? 'Right line, wrong reason' : given.line < 0 ? `Line ${q.bad + 1} doesn’t follow` : `It’s line ${q.bad + 1}`);
  return big('bad', 'Not quite');
}
// Lessons are keyed book/21, book/21.1, book/21.2 in the order to watch them. A skill can name the one it goes with.
const filmsOf = (book, n) => Object.keys(lessons).filter((x) => x.startsWith(`${book}/`) && (n === undefined || x.slice(book.length + 1).split('.')[0] === String(n))).sort((a, b) => { const [p, q] = [a, b].map((x) => x.slice(book.length + 1).split('.').map(Number)); return p[0] - q[0] || (p[1] ?? 0) - (q[1] ?? 0); });
const bookOf = (k) => (k.subject === 'mental' ? 'mental' : k.id.split('/')[0]);
const filmOf = (k) => { const book = bookOf(k), own = `${book}/${k.film}`; return k.film !== undefined && lessons[own] ? own : k.n === undefined || book === 'mental' ? null : filmsOf(book, k.n)[0] ?? null; }, filmLink = (key) => `#lesson-${key.replace('/', '-')}`;
function problem(raw, { drill, retry, then, answered }) {
  const q = typeset(raw);
  const k = skills[q.skill], sub = k.subject, met = s.skills[q.skill], rating = h('span', { class: 'mine', title: 'Your rating' }, Math.round(mine(s, sub)));
  let helped = false, done = false, hints = 0, away = document.hidden; const t0 = performance.now();
  const hide = () => { away ||= document.hidden; }; document.addEventListener('visibilitychange', hide);
  const go = h('button', { type: 'button', class: 'go', disabled: true, onclick: () => enter?.() }, 'Check');
  const check = () => { const g = v.value(); if (g !== null && !go.disabled) finish(g); };
  let v; v = views[q.kind](q, { check, changed: (ok) => { go.disabled = !ok; (v?.inner ?? []).forEach((x) => { x.disabled = !ok; }); if (v?.check && !done) go.textContent = v.check(); } });
  if (v.ready) go.disabled = false; if (v.check) go.textContent = v.check(); (v.inner ?? []).forEach((x) => { x.disabled = true; });
  const tips = h('div');
  const help = h('div', { class: 'help' },
    q.steps.length > 1 && !['bet', 'flaw', 'next', 'order'].includes(q.kind) ? h('button', { type: 'button', onclick: (e) => { helped = true; tips.append(list([q.steps[hints++]])); if (hints >= q.steps.length - 1) e.target.remove(); } }, 'Hint') : null,
    ['num', 'nums', 'text', 'pick'].includes(q.kind) ? h('button', { type: 'button', onclick: (e) => { const x = typeset(make(q.skill, k.rungs.findIndex((r) => r[0] === q.rating))); tips.append(h('p', { class: 'asked' }, 'One like it: ', typeof x.ask === 'string' ? tex(x.ask) : matrix(x.ask.rows)), x.show ? picture(x.show) : null, list(x.steps)); e.target.remove(); } }, 'See one worked') : null,
    filmOf(k) ? h('a', { href: filmLink(filmOf(k)) }, 'Watch the idea') : null,
    h('button', { type: 'button', onclick: () => finish(null) }, 'Show me'));
  const panel = h('div', { class: `panel ${v.keyed ? 'keyed' : ''}` }, tips, v.panel, go, help);
  async function finish(given) {
    if (done) return; done = true; document.removeEventListener('visibilitychange', hide);
    const ms = performance.now() - t0, right = judge(q, given), slow = right && q.kind === 'num' && !away && ms > q.secs * 1000 * (q.wordy ? 3 : 2);
    const move = record(s, q, !right ? 0 : helped || slow ? 0.5 : 1); save(); answered?.(right);
    rating.replaceChildren(String(Math.round(mine(s, sub))), h('i', null, move > 0 ? `+${move}` : move < 0 ? `−${-move}` : ''));
    go.textContent = 'Next'; go.disabled = false; panel.classList.remove('keyed');
    const more = h('div'), ask = h('div'), canAsk = () => { if (sample && !ask.firstChild) ask.append(askBox(q, given, right)); };
    canAsk(); addEventListener('can-ask', canAsk, { once: true });
    enter = () => then(right);
    panel.replaceChildren(...[verdict(q, given, right, ms, slow, helped), more, list(q.steps), ...(right || retry || drill ? [] : [h('p', { style: 'color:var(--soft)' }, 'Next is the same idea with something new to work out.')]), !right && filmOf(k) ? h('a', { class: 'watch', href: filmLink(filmOf(k)) }, `Watch: ${lessons[filmOf(k)].title}`) : null, go, ask].filter(Boolean));
    if (mastered(s, q.skill) && !(met && was)) more.append(h('p', { class: 'asked' }, `You’ve mastered ${k.name}.`));
    if (matchMedia('(max-width:819px)').matches && ['num', 'nums', 'text', 'pick', 'next'].includes(q.kind)) main.scrollTop = 0;
    if (!matchMedia('(pointer: coarse)').matches) go.focus({ preventScroll: true });
    const extra = await v.reveal(given, right); if (extra) more.append(extra);
  }
  const was = mastered(s, q.skill);
  main.replaceChildren(h('div', { class: 'work', 'data-s': sub },
    h('section', { class: 'field' }, h('div', { class: 'top' }, h('span', null, h('b', { class: 'tint' }, tex(k.name)), retry ? h('small', null, 'Same idea again') : null), rating),
      v.title ? h('h1', { class: 'ask long', style: 'margin:0' }, [v.title].flat().map((x) => (typeof x === 'string' ? tex(x) : x)), v.sub ? h('p', null, v.sub) : null, v.extra ? h('p', { style: 'font-size:30px;font-weight:700' }, v.extra) : null) : null, v.field),
    panel));
  main.scrollTop = 0; enter = check;
  if (!matchMedia('(pointer: coarse)').matches) v.focus?.();
}

// ---------- Train: endless, mixed, at your level. Leaving and coming back keeps the problem.
const recent = []; let now = null;
function trainOne(sub, q, retry) { const it = q ?? next(s, { subject: sub, recent }); recent.push(it.skill); if (recent.length > 12) recent.shift(); problem(it, { retry, then: (right) => (!right && !retry ? trainOne(sub, again(s, it), true) : trainOne(sub)) }); }
function train(q, retry) {
  now ??= { q: q ?? next(s, { recent }), retry };
  const it = now; if (recent.at(-1) !== it.q.skill) recent.push(it.q.skill); if (recent.length > 12) recent.shift();
  problem(it.q, { retry: it.retry, answered: (right) => { now = !right && !it.retry ? { q: again(s, it.q), retry: true } : null; }, then: () => train() });
}
function drill(id, q) { problem(q ?? make(id, rung(id, s.skills[id]?.r ?? mine(s, skills[id].subject)), Math.random, s.seen), { drill: true, then: () => drill(id) }); }

// ---------- Skills and progress
const inSub = (sub) => Object.values(skills).filter((k) => k.subject === sub);
const rungs = (k) => { const m = s.skills[k.id], done = mastered(s, k.id); return h('span', { class: 'rungs', role: 'img', 'aria-label': done ? 'Mastered' : m ? 'Started' : 'Not tried' }, k.rungs.map((r) => h('i', { class: done || (m && m.r >= r[0] + 40 && m.last.at(-1) > 0) ? 'on' : '' }))); };
const dots = (sub) => { const all = inSub(sub), n = all.filter((k) => mastered(s, k.id)).length; return `${all.length} skills${n ? `, ${n} mastered` : ''}`; };
const GROUPS = [['Maths', ['mental', 'words', 'algebra', 'trig', 'linear', 'chance', 'statistics', 'proof']], ['Computing', ['algorithms', 'graphs', 'cryptography', 'signals', 'networking', 'databases', 'languages', 'systems']], ['Money and music', ['finance', 'music']]];
function skillsPage() {
  enter = null;
  main.replaceChildren(h('div', { class: 'sheet' }, h('h1', null, 'Pick anything'), h('div', { class: 'subjects' }, GROUPS.map(([name, list]) => h('section', null, h('h2', null, name), open().filter((sub) => list.includes(sub)).map((sub) => h('a', { href: `#subject-${sub}`, 'data-s': sub }, h('b', null, subjects[sub]), h('small', null, dots(sub), inMix(s).includes(sub) ? '' : '. Not in Train'), h('span', null, Math.round(mine(s, sub))))))))));
}
function subjectPage(sub) {
  enter = null; const all = inSub(sub), loose = all.filter((k) => !k.chapter), chapters = [...new Set(all.filter((k) => k.chapter).sort((a, b) => (sub === 'mental' ? a.n - b.n || a.rungs[0][0] - b.rungs[0][0] : 0)).map((k) => k.chapter))];
  const row = (k) => h('a', { href: `#skill-${encode(k.id)}` }, h('span', null, tex(k.name)), rungs(k));
  const on = inMix(s).includes(sub), only = on && inMix(s).length === 1;
  main.replaceChildren(h('div', { class: 'sheet book', 'data-s': sub },
    h('header', null, h('h1', null, h('span', null, subjects[sub]), h('span', null, Math.round(mine(s, sub)))),
      h('div', { class: 'tools' }, h('a', { class: 'go', href: `#train-${sub}` }, 'Train this'), h('label', null, h('input', { type: 'checkbox', id: 'mix', checked: on, disabled: only, onchange: (e) => { const list = open().filter((x) => (x === sub ? !e.target.checked : !inMix(s).includes(x))); s.off = { list, t: Date.now() }; now = null; save(); subjectPage(sub); } }), 'Include in Train'))),
    h('div', { class: 'chapters' }, chapters.map((c) => h('section', null, h('h2', null, tex(c)), ((k) => filmsOf(bookOf(k), k.n))(all.find((k) => k.chapter === c)).map((key) => h('a', { class: `film ${s.films?.[key] ? 'seen' : ''}`, href: filmLink(key) }, h('span', null, tex(lessons[key].title)), h('small', null, s.films?.[key] ? 'Watched' : 'Watch'))), all.filter((k) => k.chapter === c).sort((a, b) => (sub === 'mental' ? a.rungs[0][0] - b.rungs[0][0] : 0)).map(row))), loose.length ? h('section', null, h('h2', null, chapters.length ? 'More practice' : 'Skills'), loose.sort((a, b) => a.rungs[0][0] - b.rungs[0][0]).map(row)) : null)));
}
function lessonPage(key) {
  const [book, n] = key.split('/'), here = Object.values(skills).filter((k) => bookOf(k) === book && k.n === Number(n.split('.')[0])), L = lessons[key], sub = here[0]?.subject, after = filmsOf(book), nextKey = after[after.indexOf(key) + 1], box = h('div');
  enter = null; main.replaceChildren(h('article', { class: 'lesson' }, h('header', null, h('h1', null, tex(L.title)), sub ? h('a', { href: `#subject-${sub}` }, tex(here[0].chapter)) : null), box, h('div', { class: 'after' }, now?.q && filmOf(skills[now.q.skill]) === key ? h('a', { class: 'go', href: '#train' }, 'Back to your problem') : here.length ? h('a', { class: 'go', href: `#skill-${encode((here.find((k) => String(k.film) === n) ?? here[0]).id)}` }, 'Try one') : null, nextKey ? h('a', { class: 'plain', href: filmLink(nextKey) }, `Next: ${lessons[nextKey].title}`) : null)));
  mount(box, L, { done: () => { (s.films ??= {})[key] ??= Date.now(); save(); } });
}
const encode = (id) => id.replace('%', '-pct').replace('/', '--'), decode = (x) => x.replace('-pct', '%').replace('--', '/');
// ---------- Progress: one line per subject, all over the same stretch of time
const DAY = 864e5, SPANS = [['week', 'Week', 7], ['month', 'Month', 30], ['quarter', '3 months', 91], ['all', 'All', 0]];
let span = 'all'; try { span = localStorage.getItem('overlearn-span') ?? span; } catch { /* private window */ }
const midnight = (t) => new Date(t).setHours(0, 0, 0, 0), dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const svg = (tag, at, ...kids) => { const el = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, x] of Object.entries(at)) el.setAttribute(k, x); el.append(...kids); return el; };
/** A rating over time. Points are [place across the range from 0 to 1, rating]. */
function spark(points) {
  const lo = Math.min(...points.map((p) => p[1])), hi = Math.max(...points.map((p) => p[1])), pad = Math.max(0, 60 - (hi - lo)) / 2, X = (t) => t * 100, Y = (r) => 37 - ((r - lo + pad) / (hi - lo + 2 * pad)) * 34;
  return h('span', { class: 'spark' }, svg('svg', { viewBox: '0 0 100 40', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, svg('polyline', { points: points.map(([t, r]) => `${X(t)},${Y(r)}`).join(' '), 'vector-effect': 'non-scaling-stroke' })), h('i', { style: `top:${(Y(points.at(-1)[1]) / 40) * 100}%` }));
}
function progress() {
  enter = null; const now = Date.now(), tried = open().filter((x) => s.subjects[x]?.n);
  if (!tried.length) { main.replaceChildren(h('div', { class: 'sheet' }, h('h1', null, 'Progress'), h('p', { class: 'none' }, 'Your ratings show up here once you’ve answered something.'), h('a', { class: 'go first', href: '#train' }, 'Train'))); return; }
  const first = Math.min(...s.log.map((x) => x[0] * 1000), ...Object.keys(s.days).map((d) => new Date(...d.split('-').map((x, i) => x - (i === 1))).getTime()));
  const all = span === 'all', days = all ? Math.max(1, Math.round((midnight(now) - midnight(first)) / DAY) + 1) : SPANS.find((x) => x[0] === span)[2], start = new Date(midnight(now)); start.setDate(start.getDate() - days + 1); const from = start.getTime();
  const step = days > 60 ? 7 : 1, bars = Array.from({ length: Math.ceil(days / step) }, () => 0); for (let i = 0; i < days; i++) { const d = new Date(from); d.setDate(d.getDate() + i); bars[Math.floor(i / step)] += s.days[dayKey(d)] ?? 0; }
  const most = Math.max(1, ...bars), count = bars.reduce((a, b) => a + b, 0), date = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(new Date(t).getFullYear() === new Date(now).getFullYear() ? {} : { year: 'numeric' }) });
  const rows = tried.map((sub) => {
    const log = s.log.filter((x) => x[1] === sub).map((x) => [x[0] * 1000, x[2]]), before = log.filter((x) => x[0] < from).at(-1), inside = log.filter((x) => x[0] >= from), r = Math.round(mine(s, sub)), byDay = new Map(); for (const x of inside) { const d = Math.round((midnight(x[0]) - from) / DAY); byDay.set(d, [...(byDay.get(d) ?? []), x[1]]); }
    // Every day has the same width. Up to a week shows each answer; longer shows where each day ended.
    const points = before ? [[0, before[1]]] : []; for (const [d, list] of byDay) { if (!points.length) points.push([d / days, list[0]]); if (days > 7 && byDay.size > 2) points.push([(d + 1) / days, list.at(-1)]); else list.forEach((y, i) => points.push([(d + (i + 1) / list.length) / days, y])); } points.push([1, r]); if (points.length === 1) points.unshift([0, r]);
    const move = r - points[0][1];
    return { sub, r, move, points, n: inside.length };
  }).sort((a, b) => b.n - a.n || b.r - a.r);
  const weak = Object.values(skills).filter((k) => s.skills[k.id]?.last.length > 1).map((k) => { const l = s.skills[k.id].last; return { k, miss: 1 - l.reduce((a, b) => a + b, 0) / l.length }; }).filter((x) => x.miss > 0.34).sort((a, b) => b.miss - a.miss).slice(0, 3);
  main.replaceChildren(h('div', { class: 'sheet progress' }, h('h1', null, 'Progress'),
    h('div', { class: 'spans', role: 'group', 'aria-label': 'Time range' }, SPANS.map(([id, name]) => h('button', { type: 'button', 'aria-pressed': String(id === span), onclick: () => { span = id; try { localStorage.setItem('overlearn-span', id); } catch { /* private window */ } progress(); main.querySelector('.spans [aria-pressed=true]').focus(); } }, name))),
    h('div', { class: 'trends' },
      h('div', { class: 'trend' }, h('b', null, 'Problems'), h('span', { class: 'bars', role: 'img', 'aria-label': `${count} problems since ${date(from)}` }, bars.map((x) => h('i', { style: `height:${x ? Math.max(6, (x / most) * 100) : 0}%` }))), h('span', { class: 'now' }, fmt(count))),
      rows.map(({ sub, r, move, points }) => h('a', { class: 'trend', href: `#subject-${sub}`, 'data-s': sub }, h('b', null, subjects[sub]), spark(points), h('span', { class: 'now' }, r, h('small', { class: move > 0 ? 'up' : '' }, move > 0 ? `+${move}` : move < 0 ? `−${-move}` : '')))),
      h('div', { class: 'trend axis' }, h('span'), h('span', null, h('span', null, days === 1 ? 'Today' : date(from)), h('span', null, 'Now')), h('span'))),
    weak.length ? h('div', { class: 'weak' }, h('b', null, 'Work on these'), weak.map(({ k }) => h('a', { href: `#skill-${encode(k.id)}`, 'data-s': k.subject }, tex(k.name)))) : null));
}

function show() {
  const name = location.hash.slice(1), id = name.startsWith('skill-') ? decode(name.slice(6)) : null, sub = name.match(/^(subject|train)-(.+)$/), film = name.match(/^lesson-(.+)-(\d+(?:\.\d+)?)$/), tab = id || sub || film || name === 'skills' ? '#skills' : name === 'progress' ? '#progress' : '#train';
  document.querySelectorAll('nav a').forEach((a) => (a.getAttribute('href') === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  main.scrollTop = 0;
  if (film) { const key = `${film[1]}/${film[2]}`; if (lessons[key]) return lessonPage(key); if (ready) return skillsPage(); enter = null; main.replaceChildren(h('p', { class: 'wait' }, 'Loading the lesson…')); return; }
  if ((id && !Object.hasOwn(skills, id)) || (sub && !open().includes(sub[2]))) { if (!ready) { enter = null; main.replaceChildren(h('p', { class: 'wait' }, 'Loading the books…')); return; } return skillsPage(); }
  if (id) drill(id); else if (sub) (sub[1] === 'train' ? trainOne : subjectPage)(sub[2]); else if (tab === '#skills') skillsPage(); else if (tab === '#progress') progress(); else train();
}
addEventListener('hashchange', show);
let ready = false;
show();
Promise.all([load(addBook), loadLessons()]).then(() => { ready = true; if (/^#(skill|subject|lesson)/.test(location.hash) || document.querySelector('.wait')) { if (!document.querySelector('.work')) show(); } });
