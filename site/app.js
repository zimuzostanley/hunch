import { addBook, again, answered as before, remake, tag, exact, fmt, fresh, inSubject, judge, make, mastered, merge, mine, next, open, record, rung, skills, subjects, endless } from './core.js';
import { lessons, loadAll, landed, want, subjectForBook } from './books/index.js';
import { icon, tool } from './icons.js';
import { mount } from './lessons/stage.js';
import { typeset } from './mathify.js';
import { invited, LIVE } from './ask/local.js';
import { practiceMix } from './mix.js';
import { myLessons, personalMatches, prepareLesson, savedLessons } from './ask/courses.js';
import { studyContext } from './ask/context.js';
import { asker } from './ask/panel.js';
import { shot } from './ask/shot.js';
import { AFTER, GROUPS } from './map.js';
import { COUNTS } from './counts.js';
import { finder } from './finder.js';
import { asked, forAI, grid, lessonForAI, lessonNow, markOf, problemNow } from './share.js';
import { pacer } from './pace.js';
import * as sketch from './sketch.js';
import { board, h, matrix, picture, tex, views } from './views.js';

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
    s = merge(s, theirs); save(); if (location.hash === '#progress' || onSkills()) show();
  }, (e) => console.error(e));
})().catch((e) => console.error(e));
const main = document.getElementById('main'), onSkills = () => /^#skills(\?|$)/.test(location.hash);
let enter = null;
addEventListener('keydown', (e) => { if (e.key !== 'Enter' || e.repeat || !enter || main.inert || e.target.closest?.('.tutor') || e.target.closest?.('button, a, form, summary')) return; e.preventDefault(); enter(); });

for (const a of document.querySelectorAll('nav a')) a.append(icon(a.hash.slice(1)));
const mix = practiceMix(() => s, list => {
  s.off = { list, t: Date.now() };
  if (now && list.includes(skills[now.q.skill].subject)) now = null;
  save();
  if (onSkills()) skillsPage();
  if (main.querySelector('.wait') || main.querySelector('.mix-unavailable')) show();
  const current = main.querySelector('.book[data-s]')?.dataset.s;
  if (current) subjectPage(current);
});
async function context({ selected, question, chats, id }, signal) {
  if (!selected?.length) return '';
  const library = selected.includes('lessons') || selected.includes('progress');
  if (library) await booksReady;
  signal.throwIfAborted();
  return studyContext({
    selected, question, chats, id, state: s, lessons, subjects, skills, mastered,
    personal: library ? savedLessons() : [], subjectOf: key => subjects[subjectForBook(key)] ?? key,
  });
}
const desk = asker({ mix, context, page: main, room: main.parentElement, bar: document.querySelector('nav') });

// ---------- One problem
const secs = (ms) => (ms < 9950 ? (ms / 1000).toFixed(1) : Math.round(ms / 1000));
// A decimal somebody typed as a fraction, shown the way they wrote it.
const asFrac = (x) => { for (let d = 1; d <= 1200; d++) { const n = Math.round(x * d); if (Math.abs(x - n / d) < 1e-9) return d === 1 ? String(n) : `$\\dfrac{${n}}{${d}}$`; } return exact(x, 1e-6); };
const shown = (q) => (q.frac ? asFrac(q.answer) : q.kind === 'num' ? `${exact(q.answer, q.near)}${q.unit === '%' || q.unit === '°' ? q.unit : q.unit ? ` ${q.unit}` : ''}` : null);
// Plain number fractions stand full height; the ones inside powers stay small.
const roomy = (t) => t.replace(/(?<![{^_])\\[td]?frac(?=\{\d{1,4}\}\{\d{1,4}\})/g, '\\dfrac');
const list = (steps) => h('ol', null, steps.map((t) => h('li', null, tex(roomy(t)))));
function verdict(q, given, right, ms, slow, helped) {
  const big = (tone, a, b) => h('p', { class: `verdict ${tone}`, role: 'status' }, tex(a), b ? h('small', null, tex(b)) : null);
  if (given === null) return big('', q.kind === 'num' ? shown(q) : 'Here’s how');
  if (right) return big('good', q.kind === 'num' ? `${shown(q)}. Right` : q.kind === 'bet' ? (given ? 'Good bet' : 'Right to pass') : 'Right', q.kind === 'num' ? `${secs(ms)} seconds${slow ? `. Aim for about ${Math.round(q.secs)}` : ''}` : helped ? 'With help, so it counts for half' : null);
  if (q.kind === 'num') return big('bad', `It’s ${shown(q)}`, `You said ${q.frac ? asFrac(given) : exact(given, 1e-6)}`);
  if (q.kind === 'nums' || q.kind === 'text') return big('bad', 'Not quite', q.kind === 'text' ? `It’s ${q.answer}. You said ${given}` : null);
  if (q.kind === 'bet') return big('bad', q.edge < 0 ? 'A losing bet' : given ? 'Good bet, too much on it' : 'You passed on a good bet');
  if (q.kind === 'aim') return big('bad', 'Missed', `${given.angle}° ${q.bearingOnly ? '' : `and ${given.range} away `}was yours. It’s ${[...new Set(q.answers.map((a) => Math.round(a)))].join('° or ')}°${q.bearingOnly ? '' : ` and ${Math.round(q.range)}`}.`);
  if (q.kind === 'flaw') return big('bad', q.bad < 0 ? 'Every line holds' : given.line === q.bad ? 'Right line, wrong reason' : given.line < 0 ? `Line ${q.bad + 1} doesn’t follow` : `It’s line ${q.bad + 1}`);
  return big('bad', 'Not quite');
}
// Lessons are keyed book/21, book/21.1, book/21.2 in the order to watch them. A skill can name the one it goes with.
const filmsOf = (book, n) => Object.keys(lessons).filter((x) => x.startsWith(`${book}/`) && (n === undefined || x.slice(book.length + 1).split('.')[0] === String(n))).sort((a, b) => { const [p, q] = [a, b].map((x) => x.slice(book.length + 1).split('.').map(Number)); return p[0] - q[0] || (p[1] ?? 0) - (q[1] ?? 0); });
const bookOf = (k) => (k.subject === 'mental' ? 'mental' : k.id.split('/')[0]);
const filmOf = (k) => { const book = bookOf(k), own = `${book}/${k.film}`; return k.film !== undefined && lessons[own] ? own : k.n === undefined || book === 'mental' || filmsOf(book, k.n).length !== 1 ? null : filmsOf(book, k.n)[0]; }, filmLink = (key) => `#lesson-${key.replace('/', '-')}`;
/** A picture that draws itself. Tap it to see it again. */
function drawing(p) { let t = 0; const b = board((g, w, k) => sketch.draw(g, w, k, t, p), 'A picture of the sum'), go = () => b.play(sketch.long(p), (x) => { t = x; }, true); b.el.classList.add('sketch'); b.el.title = 'Play again'; b.el.onclick = go; return { el: h('div', { class: 'moving' }, b.el, pacer(go)), go }; }
/** Puts text on the clipboard, in old browsers and inside frames too. */
async function toClipboard(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* not allowed here: the old way */ }
  const box = h('textarea', { readOnly: true, style: 'position:fixed;top:0;opacity:0' }); box.value = text; document.body.append(box); box.select();
  try { return document.execCommand('copy'); } catch { return false; } finally { box.remove(); }
}
function copyButton(text, what = 'problem') {
  let back = 0; const said = h('span', { role: 'status' }), el = h('button', { type: 'button', class: 'copy', title: 'Copy for an AI', 'aria-label': `Copy this ${what} for an AI`, onclick: async () => {
    const ok = await toClipboard(text()); clearTimeout(back); el.classList.toggle('done', ok); el.replaceChildren(icon(ok ? 'check' : 'copy'), said); said.textContent = ok ? 'Copied. Paste it into any AI.' : 'Your browser doesn’t allow copying here.';
    back = setTimeout(() => { el.classList.remove('done'); el.replaceChildren(icon('copy'), said); said.textContent = ''; }, 2600);
  } }, icon('copy'), said);
  return el;
}
/** The question as it stands on the board now, drawings and all, to look at above a chat. Where the lines are for tapping, it is told in words instead. */
function standing(q, sub) {
  const field = main.querySelector('.work .field'); if (!field || ['flaw', 'next', 'order'].includes(q.kind)) return null;
  const copy = field.cloneNode(true), drawn = field.querySelectorAll('canvas'); copy.inert = true; copy.querySelector('.top').remove();
  copy.querySelectorAll('canvas').forEach((c, i) => c.replaceWith(still(drawn[i])));
  if (q.kind === 'pick') copy.append(h('ul', null, q.options.map((x) => h('li', null, tex(x)))));
  if (q.kind === 'cards') copy.append(h('p', { class: 'choices' }, tex(q.cards.map(grid).join(' '))));
  return h('div', { class: 'work', 'data-s': sub }, copy);
}
const still = (c) => { const copy = h('canvas', { width: c.width, height: c.height, role: 'img', 'aria-label': c.getAttribute('aria-label') ?? '' }); copy.getContext('2d').drawImage(c, 0, 0); return copy; };
/** The lesson where it was left: its picture, labels and all, and what it was saying. It waits there. */
function frameOf(stage, L) { stage.pause(); const box = main.querySelector('.lesson .stagebox'), { beat } = stage.now(); return { picture: shot(box, 1120 / box.clientWidth), about: `the lesson at step ${beat + 1}, where it says: ${L.beats[beat].say}` }; }
function paused(stage, L) {
  const say = main.querySelector('.lesson .say'), { picture } = frameOf(stage, L), words = say.cloneNode(true); words.removeAttribute('class'); words.removeAttribute('aria-live'); return h('div', null, picture, words);
}
// ---------- Links to one exact problem: where it was met, then its rung, its seed and a mark of what it says, as in #practice?q=mental--add~1~k3f9x~7b.
const place = () => location.hash.replace(/\?q=.*/, '').replace(/^#?$/, '#practice');
const linkTo = (q) => `${place()}?q=${[...(place().startsWith('#skill-') ? [] : [encode(q.skill)]), q.made[0], q.made[1].toString(36), markOf(q)].join('~')}`;
const SEND = matchMedia('(pointer:coarse)').matches && !!navigator.share;
/** Sends a link by the phone's own sheet, or copies it. */
function shareButton(link, what, title) {
  let back = 0; const said = h('span', { role: 'status' }), el = h('button', { type: 'button', class: 'copy', title: `Share this ${what}`, 'aria-label': `Share this ${what}`, onclick: async () => {
    const url = new URL(link, location.href).href;
    if (SEND) { try { await navigator.share({ title, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const ok = await toClipboard(url); clearTimeout(back); el.classList.toggle('done', ok); el.replaceChildren(icon(ok ? 'check' : 'share'), said); said.textContent = ok ? 'Link copied' : 'Your browser doesn’t allow copying here.';
    back = setTimeout(() => { el.classList.remove('done'); el.replaceChildren(icon('share'), said); said.textContent = ''; }, 2600);
  } }, icon('share'), said);
  return el;
}
function problem(raw, { drill, retry, then, answered, changed }) {
  // The address is always that of the problem on the screen: opening it again, here or elsewhere, brings the same one.
  const link = linkTo(raw), chatId = `question ${tag(raw)}`, twice = before(s, raw); try { history.replaceState(history.state, '', link); } catch { /* not allowed inside some frames */ }
  const q = typeset(raw);
  const k = skills[q.skill], sub = k.subject, met = s.skills[q.skill], rating = h('span', { class: 'mine', title: 'Your rating' }, Math.round(mine(s, sub)));
  const state = { done: false, given: null, right: false, hints: 0 }, last6 = met?.last.slice(-6);
  // Asked about before it was answered, also before the page was loaded again.
  const talked = () => !!desk.about(chatId);
  let helped = false, done = false, hints = 0, away = document.hidden; const t0 = performance.now();
  const where = () => ({ subject: subjects[sub], chapter: k.chapter, skill: k.name, rating: Math.round(mine(s, sub)), last: last6 });
  const askButton = desk.button({ id: chatId, link, kind: 'question', title: k.name, text: asked(q) || k.name, view: () => standing(q, sub), done: () => state.done, screen: () => problemNow(q, { ...where(), film: lessons[filmOf(k)] }, state).join('\n\n'), undone: () => !state.done && !helped && !twice && !talked(), helped: () => { helped = true; } });
  const hide = () => { away ||= document.hidden; }; document.addEventListener('visibilitychange', hide);
  const focused = drill || /^#(?:practice|train)-/.test(place());
  const go = h('button', { type: 'button', class: 'go', disabled: true, onclick: () => enter?.() }, 'Check');
  const check = () => { const g = v.value(); if (g !== null && !go.disabled) finish(g); };
  let v; v = views[q.kind](q, { check, changed: (ok) => { go.disabled = !ok; (v?.inner ?? []).forEach((x) => { x.disabled = !ok; }); if (v?.check && !done) go.textContent = v.check(); } });
  if (v.ready) go.disabled = false; if (v.check) go.textContent = v.check(); (v.inner ?? []).forEach((x) => { x.disabled = true; });
  const tips = h('div');
  const help = h('div', { class: 'help' },
    q.steps.length > 1 && !['bet', 'flaw', 'next', 'order'].includes(q.kind) ? h('button', { type: 'button', onclick: (e) => { helped = true; tips.append(list([q.steps[hints++]])); state.hints = hints; if (hints >= q.steps.length - 1) e.currentTarget.remove(); } }, icon('hint'), 'Hint') : null,
    ['num', 'nums', 'text', 'pick'].includes(q.kind) ? h('button', { type: 'button', onclick: ({ currentTarget }) => { const x = typeset(make(q.skill, k.rungs.findIndex((r) => r[0] === q.rating))); tips.append(h('p', { class: 'asked' }, 'One like it: ', typeof x.ask === 'string' ? tex(x.ask) : matrix(x.ask.rows)), ...(x.show ? [picture(x.show)] : []), list(x.steps)); currentTarget.remove(); } }, icon('example'), 'Example') : null,
    filmOf(k) ? h('a', { href: filmLink(filmOf(k)) }, icon('watch'), 'Watch') : null,
    h('button', { type: 'button', onclick: () => finish(null) }, icon('show'), 'Show me'), twice ? h('button', { type: 'button', onclick: () => then(true) }, icon('next'), 'Next') : null);
  const foot = !v.keyed && !v.typing, panel = h('div', { class: `panel ${v.keyed ? 'keyed' : foot ? 'asking' : ''}` }, tips, v.panel, ...(foot ? [h('div', { class: 'foot' }, go, help)] : [go, help]));
  async function finish(given) {
    if (done) return; done = true; document.removeEventListener('visibilitychange', hide);
    const ms = performance.now() - t0, right = Object.assign(state, { done: true, given, right: judge(q, given) }).right, slow = right && q.kind === 'num' && !away && ms > q.secs * 1000 * (q.wordy ? 3 : 2);
    helped ||= talked(); const move = twice ? 0 : record(s, q, !right ? 0 : helped || slow ? 0.5 : 1); save(); answered?.(right);
    rating.replaceChildren(String(Math.round(mine(s, sub))), h('i', null, move > 0 ? `+${move}` : move < 0 ? `−${-move}` : ''));
    go.replaceChildren('Next', icon('next')); go.disabled = false; panel.classList.remove('keyed', 'asking');
    const more = h('div', null, twice ? h('p', { class: 'aside' }, 'You’ve answered this one before, so your rating stays as it was.') : null); desk.refresh();
    enter = () => then(right);
    panel.replaceChildren(...[verdict(q, given, right, ms, slow, helped), more, list(q.steps), ...(right || retry || drill || (!focused && !mix.includes(sub)) ? [] : [h('p', { style: 'color:var(--soft)' }, 'Next is the same idea with something new to work out.')]), !right && filmOf(k) ? h('a', { class: 'watch', href: filmLink(filmOf(k)), 'aria-label': `Watch: ${lessons[filmOf(k)].title.replace(/[$\\]/g, '')}` }, icon('watch'), h('span', null, tex(lessons[filmOf(k)].title))) : null, go].filter(Boolean));
    if (mastered(s, q.skill) && !(met && was)) more.append(h('p', { class: 'asked' }, `You’ve mastered ${k.name}.`));
    if (main.clientWidth < 820 && ['num', 'nums', 'text', 'pick', 'next', 'forge', 'cards', 'aim'].includes(q.kind)) main.scrollTop = 0;
    // Under a tall question the verdict would be off the screen, so bring it up.
    if (main.clientWidth < 820 && ['num', 'nums', 'text', 'pick', 'next'].includes(q.kind)) main.scrollTop = Math.max(0, panel.getBoundingClientRect().top - main.getBoundingClientRect().top - main.clientHeight * 0.5);
    if (!matchMedia('(pointer: coarse)').matches) go.focus({ preventScroll: true });
    // The sum as a picture, under the question. It plays by itself when you missed; otherwise it's there if you want it.
    const p = sketch.plan(raw); if (p) { const look = () => { const b = drawing(p); v.field.after(b.el); b.go(); return b; }; if (right) more.append(h('button', { type: 'button', class: 'text', onclick: (e) => { e.target.remove(); look(); } }, 'See it')); else look(); }
    const extra = await v.reveal(given, right); if (extra) more.append(extra);
  }
  const was = mastered(s, q.skill);
  const skill = h('b', { class: 'tint' }, tex(k.name));
  const heading = focused ? h('a', { class: 'practice-source', href: '#subject-' + sub, title: subjects[sub], 'aria-label': k.name + ' · Back to ' + subjects[sub] }, icon('prev'), skill) : skill;
  main.replaceChildren(h('div', { class: 'work', 'data-s': sub, 'data-q': tag(raw) },
    h('section', { class: 'field' }, h('div', { class: 'top' }, h('span', null, heading, retry ? h('small', null, 'Same idea again') : changed ? h('small', null, 'It has changed since this link was made') : null), rating, askButton, copyButton(() => forAI(q, where(), state)), shareButton(link, 'question', k.name)),
      v.title ? h('h1', { class: 'ask long', style: 'margin:0' }, [v.title].flat().map((x) => (typeof x === 'string' ? tex(x) : x)), v.sub ? h('p', null, v.sub) : null, v.extra ? h('p', { style: 'font-size:30px;font-weight:700' }, v.extra) : null) : null, v.field),
    panel));
  main.scrollTop = 0; enter = check;
  if (!matchMedia('(pointer: coarse)').matches) v.focus?.();
}

// ---------- Practice: endless, mixed, at your level. Leaving and coming back keeps the problem.
const recent = []; let now = null;
function trainOne(sub, q, retry, changed) { const it = q ?? next(s, { subject: sub, recent }); recent.push(it.skill); if (recent.length > 12) recent.shift(); problem(it, { retry, changed, then: (right) => (!right && !retry ? trainOne(sub, again(s, it), true) : trainOne(sub)) }); }
function train(q, retry, changed) {
  if (q && (!now || tag(now.q) !== tag(q))) now = null;
  if (!q && now && !mix.includes(skills[now.q.skill].subject)) now = null;
  if (!q && !now && !open().some(mix.includes)) {
    // Next can run before the selected books arrive. Avoid restoring the old
    // problem from the URL when a book finishes loading.
    if (location.hash.includes('?q=')) history.replaceState(history.state, '', place());
    enter = null;
    if (ready) {
      main.replaceChildren(h('div', { class: 'sheet mix-unavailable' }, h('p', null, 'Couldn’t load your practice mix.'),
        tool('replay', 'Retry', () => location.reload())));
    } else {
      want(mix.selected()[0]);
      main.replaceChildren(h('p', { class: 'wait' }, 'Loading your practice mix…'));
    }
    return;
  }
  now ??= { q: q ?? next(s, { recent }), retry };
  const it = now; if (recent.at(-1) !== it.q.skill) recent.push(it.q.skill); if (recent.length > 12) recent.shift();
  problem(it.q, { retry: it.retry, changed, answered: (right) => { now = !right && !it.retry && mix.includes(skills[it.q.skill].subject) ? { q: again(s, it.q), retry: true } : null; }, then: () => train() });
}
function drill(id, q, changed) { problem(q ?? make(id, rung(id, s.skills[id]?.r ?? mine(s, skills[id].subject)), Math.random, s.seen), { drill: true, changed, then: () => drill(id) }); }

// ---------- Skills and progress
const rungs = (k) => { const m = s.skills[k.id], done = mastered(s, k.id, k.rungs.at(-1)[0]); return h('span', { class: 'rungs', role: 'img', 'aria-label': done ? 'Mastered' : m ? 'Started' : 'Not tried' }, k.rungs.map((r) => h('i', { class: done || (m && m.r >= r[0] + 40 && m.last.at(-1) > 0) ? 'on' : '' }))); };
const dots = (sub) => { const all = inSubject(sub), n = all.filter((k) => mastered(s, k.id)).length; return `${landed(sub) ? all.length : COUNTS[sub] ?? all.length} skills${n ? `, ${n} mastered` : ''}`; };
const subjectList = () => h('div', { class: 'subjects' }, GROUPS.map(([name, list]) => h('section', null, h('h2', null, name, h('span', null, 'Your rating')), list.filter((sub) => COUNTS[sub] || open().includes(sub)).map((sub) => h('a', { href: `#subject-${sub}`, 'data-s': sub }, h('b', null, subjects[sub]), h('small', null, dots(sub), mix.includes(sub) ? '' : ' · Outside your mix'), h('span', s.subjects[sub] ? null : { class: 'guess', title: 'Not tried yet: a first guess' }, Math.round(mine(s, sub))))))));
/** What stands at the right of a search result: progress on a skill, a lesson watched or not, a subject's rating. */
function stateOf(kind, a) {
  if (kind === 'skill') { const k = { id: a.id, rungs: a.rungs.map((r) => [r]) }; return s.skills[a.id] ? rungs(k) : null; }
  if (kind === 'lesson') { const seen = s.films?.[a.key], el = icon(seen ? 'check' : 'watch'); if (seen) { el.removeAttribute('aria-hidden'); el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Watched'); } return el; }
  if (kind === 'chapter') return icon('next');
  return h('span', { class: s.subjects[a.sub] ? 'own' : 'own guess' }, Math.round(mine(s, a.sub)));
}
const search = finder({ main, subjects: () => [subjectList()], mix: () => desk.mix(), state: stateOf, personalMatches, prepareLesson });
function skillsPage() { enter = null; search.show(); }
addEventListener('keydown', (e) => { if (main.inert || e.target.closest?.('.tutor') || e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select')) return; e.preventDefault(); if (!onSkills()) { history.pushState(null, '', '#skills'); show(); } search.begin(); });
function subjectPage(sub, chapter) {
  enter = null; const all = inSubject(sub), loose = all.filter((k) => !k.chapter), chapters = [...new Set(all.filter((k) => k.chapter).sort((a, b) => (sub === 'mental' ? a.n - b.n || a.rungs[0][0] - b.rungs[0][0] : 0)).map((k) => k.chapter))];
  const row = (k) => h('a', { href: `#skill-${encode(k.id)}` }, h('span', null, tex(k.name), endless(k.id) ? h('i', { class: 'ever', title: 'Never runs out', role: 'img', 'aria-label': ', never runs out' }, '∞') : null), rungs(k));
  const on = mix.includes(sub), only = on && mix.selected().length === 1;
  main.replaceChildren(h('div', { class: 'sheet book', 'data-s': sub },
    h('header', null, h('h1', null, h('span', null, subjects[sub]), h('span', { class: 'own' }, h('small', null, 'Your rating'), Math.round(mine(s, sub)))),
      h('div', { class: 'tools' },
        h('a', { class: 'go', href: '#practice-' + sub, 'aria-label': 'Practice ' + subjects[sub], title: 'Practice ' + subjects[sub] }, icon('play')),
        h('label', { title: 'Include in practice mix' }, icon('mix'), h('input', { type: 'checkbox', id: 'mix', role: 'switch', 'aria-label': 'Include in practice mix', checked: on, disabled: only, onchange: (e) => mix.change(sub, e.target.checked) })),
        all.some((k) => endless(k.id)) ? h('p', { class: 'key' }, h('i', { class: 'ever' }, '∞'), ' never runs out') : null)),
    AFTER[sub] ? h('p', { class: 'after-this' }, 'Builds on ', AFTER[sub].flatMap((x, i, a) => [i ? (i === a.length - 1 ? ' and ' : ', ') : '', h('a', { href: `#subject-${x}` }, subjects[x])])) : null,
    h('div', { class: 'chapters' }, chapters.map((c) => h('section', { 'data-n': parseInt(c, 10) }, h('h2', null, tex(c)), ((k) => filmsOf(bookOf(k), k.n))(all.find((k) => k.chapter === c)).map((key) => h('a', { class: `film ${s.films?.[key] ? 'seen' : ''}`, href: filmLink(key) }, h('span', null, tex(lessons[key].title)), h('small', { role: 'img', title: s.films?.[key] ? 'Watched' : 'Watch', 'aria-label': s.films?.[key] ? 'Watched' : 'Watch' }, icon(s.films?.[key] ? 'check' : 'watch')))), all.filter((k) => k.chapter === c).sort((a, b) => (sub === 'mental' ? a.rungs[0][0] - b.rungs[0][0] : 0)).map(row))), loose.length ? h('section', null, h('h2', null, chapters.length ? 'More practice' : 'Skills'), loose.sort((a, b) => a.rungs[0][0] - b.rungs[0][0]).map(row)) : null)));
  if (chapter) main.querySelector(`[data-n="${chapter}"]`)?.scrollIntoView();
}
function lessonPage(key) {
  const [book, n] = key.split('/'), here = Object.values(skills).filter((k) => bookOf(k) === book && k.n === Number(n.split('.')[0])), L = lessons[key], sub = here[0]?.subject, after = filmsOf(book), nextKey = after[after.indexOf(key) + 1], box = h('div'), where = { subject: subjects[sub], chapter: here[0]?.chapter };
  enter = null; main.replaceChildren(h('article', { class: 'lesson' }, h('header', null, h('div', null, h('h1', null, tex(L.title)), sub ? h('a', { href: `#subject-${sub}` }, tex(here[0].chapter)) : null), desk.button({ id: `lesson ${key}`, link: filmLink(key), kind: 'lesson', title: L.title, text: L.title, view: () => paused(stage, L), frame: () => frameOf(stage, L), screen: () => lessonNow(L, where, stage.now()).join('\n\n') }), copyButton(() => lessonForAI(L, where, stage.now()), 'lesson'), shareButton(filmLink(key), 'lesson', L.title.replace(/[$\\]/g, ''))), box, h('div', { class: 'after' }, now?.q && filmOf(skills[now.q.skill]) === key ? h('a', { class: 'go', href: '#practice' }, 'Back to your problem') : here.length ? h('a', { class: 'go', href: `#skill-${encode((here.find((k) => String(k.film) === n) ?? here[0]).id)}` }, 'Try one') : null, nextKey ? h('a', { class: 'onward', href: filmLink(nextKey), 'aria-label': `Next lesson: ${lessons[nextKey].title.replace(/[$\\]/g, '')}` }, h('span', null, tex(lessons[nextKey].title)), icon('next')) : null)));
  const stage = mount(box, L, { write: () => desk.write(), done: () => { (s.films ??= {})[key] ??= Date.now(); save(); } });
}
const encode = (id) => id.replace('%', '-pct').replace('/', '--'), decode = (x) => { const id = x.replace('--', '/'); return skills[id] ? id : id.replace('-pct', '%'); };
// ---------- Progress: one chart per subject, all over the same stretch of time
const DAY = 864e5, SPANS = [['day', 'Today', 1, 'today'], ['week', 'Week', 7, 'past week'], ['month', 'Month', 30, 'past month'], ['quarter', '3 months', 91, 'past 3 months'], ['all', 'All', 0, 'since you started']];
let span = 'all'; try { span = localStorage.getItem('overlearn-span') ?? span; } catch { /* private window */ }
const midnight = (t) => new Date(t).setHours(0, 0, 0, 0), addDays = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); }, dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const svg = (tag, at, ...kids) => { const el = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, x] of Object.entries(at)) el.setAttribute(k, x); el.append(...kids); return el; };
/** A rating over time, against a dashed line at where it started. Points are [place across the range from 0 to 1, rating]. */
function spark(points, id) {
  const ys = points.map((p) => p[1]), lo = Math.min(...ys), hi = Math.max(...ys), pad = Math.max(0, 40 - (hi - lo)) / 2, X = (t) => t * 100, Y = (r) => 94 - ((r - lo + pad) / (hi - lo + 2 * pad)) * 88, line = points.map(([t, r]) => `${X(t).toFixed(2)},${Y(r).toFixed(2)}`), start = Y(points[0][1]);
  const wash = svg('linearGradient', { id: `wash-${id}`, x1: 0, x2: 0, y1: 0, y2: 1 }, svg('stop', { offset: 0, class: 'wash-top' }), svg('stop', { offset: 1, class: 'wash-end' }));
  const dot = h('i'), hair = h('u'), el = h('div', { class: 'spark' }, svg('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, svg('defs', {}, wash), svg('polygon', { points: `${X(points[0][0])},100 ${line.join(' ')} ${X(points.at(-1)[0])},100`, fill: `url(#wash-${id})` }), svg('line', { x1: 0, x2: 100, y1: start, y2: start, class: 'base' }), svg('polyline', { points: line.join(' ') })), hair, dot);
  const put = ([t, r], on) => { dot.style.left = hair.style.left = `${X(t)}%`; dot.style.top = `${Y(r)}%`; hair.hidden = !on; }; put(points.at(-1));
  return { el, put };
}
function progress() {
  enter = null; const now = Date.now(), tried = open().filter((x) => s.subjects[x]?.n).sort((a, b) => s.subjects[b].n - s.subjects[a].n);
  if (!tried.length) { main.replaceChildren(h('div', { class: 'sheet' }, h('h1', null, 'Progress'), h('p', { class: 'none' }, 'Your ratings show up here once you’ve answered something.'), h('a', { class: 'go first', href: '#practice', title: 'Practice', 'aria-label': 'Practice' }, icon('practice')))); return; }
  const first = midnight(Math.min(...s.log.map((x) => x[0] * 1000), ...Object.keys(s.days).map((d) => new Date(...d.split('-').map((x, i) => x - (i === 1))).getTime())));
  // A range never starts before you did, so the charts always fill their width.
  const [, , size, over] = SPANS.find((x) => x[0] === span) ?? SPANS.at(-1), lived = Math.round((midnight(now) - first) / DAY) + 1, days = size ? Math.min(size, lived) : lived, from = addDays(midnight(now), 1 - days), one = days === 1;
  const today = s.log.map((x) => x[0] * 1000).filter((t) => t >= from), open1 = one && today.length ? today[0] - 6e4 : from, shut = one && today.length ? today.at(-1) : now;
  const when = (t) => (one ? new Date(open1 + t * (shut - open1)).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : new Date(addDays(from, Math.min(days - 1, Math.max(0, Math.ceil(t * days - 1e-6) - 1)))).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(lived > 300 ? { year: '2-digit' } : {}) }));
  const charts = [], all = [], scrub = (t) => all.forEach((f) => f(t));
  // Sliding along any chart moves all of them to the same moment.
  const slide = (el, stops) => { let at = -1; const go = (t) => { at = stops.reduce((b, x, i) => (Math.abs(x - t) < Math.abs(stops[b] - t) ? i : b), 0); scrub(stops[at]); }, move = (e) => { const r = el.getBoundingClientRect(); go((e.clientX - r.left) / r.width); }, off = () => { at = -1; scrub(null); };
    el.tabIndex = 0; el.onpointerdown = el.onpointermove = move; el.onpointerleave = el.onpointercancel = el.onblur = off; el.onkeydown = (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); go(stops[Math.max(0, Math.min(stops.length - 1, (at < 0 ? stops.length : at) + d))]); }; };
  const card = (name, value, note, chart, sub) => h('section', { class: 'trend', 'data-s': sub }, name, h('p', null, value, note), chart);
  for (const sub of tried) {
    const log = s.log.filter((x) => x[1] === sub).map((x) => [x[0] * 1000, x[2]]), before = log.filter((x) => x[0] < from).at(-1), inside = log.filter((x) => x[0] >= from), r = Math.round(mine(s, sub)), byDay = new Map(); for (const x of inside) { const d = Math.round((midnight(x[0]) - from) / DAY); byDay.set(d, [...(byDay.get(d) ?? []), x[1]]); }
    // Today is by the clock. Otherwise every day is as wide as the next: up to a week shows each answer, longer shows where each day ended.
    const points = before ? [[0, before[1]]] : [];
    if (one && !before && inside.length) points.push([0, inside[0][1]]);
    if (one) for (const [t, y] of inside) points.push([(t - open1) / (shut - open1), y]);
    else for (const [d, list] of byDay) { if (!points.length) points.push([d / days, list[0]]); if (days > 7) points.push([(d + 1) / days, list.at(-1)]); else list.forEach((y, i) => points.push([(d + (i + 1) / list.length) / days, y])); }
    if (!points.length || points.at(-1)[0] < 1) points.push([1, r]); if (points.length === 1) points.unshift([0, r]);
    const start = points[0][1], { el, put } = spark(points, sub), value = h('b'), note = h('span'), say = (x) => (x === 0 ? 'No change' : `${x > 0 ? '▲' : '▼'} ${Math.abs(x)}`);
    const rest = () => { const d = r - start; value.textContent = r; note.className = d > 0 ? 'up' : d < 0 ? 'down' : ''; note.replaceChildren(say(d), h('small', null, ` ${over}`)); put(points.at(-1)); };
    all.push((t) => { if (t === null) return rest(); const p = points.findLast((x) => x[0] <= t + 1e-9); if (!p) { value.textContent = '–'; note.className = ''; note.replaceChildren(h('small', null, when(t))); return; } value.textContent = p[1]; note.className = ''; note.replaceChildren(h('small', null, when(t))); put([t, p[1]], true); });
    rest(); el.setAttribute('role', 'img'); el.setAttribute('aria-label', `${subjects[sub]}: ${r}, ${start === r ? 'no change' : `${r > start ? 'up' : 'down'} ${Math.abs(r - start)}`} ${over}. Left and right arrows read it day by day.`); slide(el, points.map((p) => p[0]));
    charts.push(card(h('h2', null, h('a', { href: `#subject-${sub}` }, subjects[sub])), value, note, el, sub));
  }
  const step = days > 60 ? 7 : 1, n = one ? 24 : Math.ceil(days / step), bars = Array(n).fill(0), at = (i) => (one ? (i + 0.5) / n : Math.min(1, ((i + 0.5) * step) / days));
  if (one) for (const t of today) bars[Math.min(n - 1, Math.floor(((t - open1) / (shut - open1)) * n))]++; else for (let i = 0; i < days; i++) bars[Math.floor(i / step)] += s.days[dayKey(addDays(from, i))] ?? 0;
  const count = one ? s.days[dayKey(now)] ?? 0 : bars.reduce((a, b) => a + b, 0), most = Math.max(1, ...bars), value = h('b'), note = h('span'), sticks = bars.map((x) => h('i', { style: `height:${x ? Math.max(5, (x / most) * 100) : 0}%` })), plot = h('div', { class: 'bars', role: 'img', 'aria-label': `${count} problems ${over}` }, sticks);
  all.push((t) => { const i = t === null ? -1 : Math.min(n - 1, Math.floor(one ? t * n : Math.max(0, t * days - 1e-6) / step)); sticks.forEach((x, j) => x.classList.toggle('on', i === j)); value.textContent = fmt(i < 0 ? count : bars[i]); note.replaceChildren(h('small', null, i < 0 ? over : `${step > 1 ? 'week of ' : ''}${step > 1 ? when((i * step + 0.5) / days) : when(one ? at(i) : t)}`)); }); all.at(-1)(null); slide(plot, bars.map((_, i) => at(i)));
  const weak = Object.values(skills).filter((k) => s.skills[k.id]?.last.length > 1).map((k) => { const l = s.skills[k.id].last; return { k, miss: 1 - l.reduce((a, b) => a + b, 0) / l.length }; }).filter((x) => x.miss > 0.34).sort((a, b) => b.miss - a.miss).slice(0, 3);
  main.replaceChildren(h('div', { class: 'sheet progress' }, h('h1', null, 'Progress'),
    h('div', { class: 'spans', role: 'group', 'aria-label': 'Time range' }, SPANS.map(([id, name]) => h('button', { type: 'button', 'aria-pressed': String(id === span), onclick: () => { const y = main.scrollTop; span = id; try { localStorage.setItem('overlearn-span', id); } catch { /* private window */ } progress(); main.scrollTop = y; main.querySelector('.spans [aria-pressed=true]').focus({ preventScroll: true }); } }, name))),
    h('div', { class: 'trends' }, card(h('h2', null, 'Problems answered'), value, note, h('div', null, plot, h('div', { class: 'dates' }, h('span', null, when(0)), days > 4 || one ? h('span', null, when(0.5)) : null, h('span', null, one ? when(1) : 'Today')))), charts),
    weak.length ? h('div', { class: 'weak' }, h('b', null, 'Work on these'), weak.map(({ k }) => h('a', { href: `#skill-${encode(k.id)}`, 'data-s': k.subject }, tex(k.name)))) : null));
}

function show() {
  render();
  // A lesson can arrive after its book loads. Restore the panel only once the
  // question or lesson underneath it has been mounted.
  if (!main.querySelector('.wait')) desk.restore();
}
function render() {
  const name = location.hash.slice(1).replace(/^train\b/, 'practice').replace(/^((?:skill-|practice\b).*?)\?q=.*/, '$1'), id = name.startsWith('skill-') ? decode(name.slice(6)) : null, sub = name.match(/^(subject|practice)-([^/]+)(?:\/(\d+))?$/), film = name.match(/^lesson-(.+)-(\d+(?:\.\d+)?)$/), tab = id || sub || film || name.startsWith('my-lessons') || onSkills() ? '#skills' : name === 'progress' ? '#progress' : '#practice';
  document.querySelectorAll('nav a').forEach((a) => (a.getAttribute('href') === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  main.scrollTop = 0;
  if (name === 'my-lessons' || name.startsWith('my-lessons/')) { enter = null; return myLessons(main, desk, name.split('/')[1]); }
  if (film) { const key = `${film[1]}/${film[2]}`; if (lessons[key] && landed(film[1])) return lessonPage(key); if (ready) return skillsPage(); want(film[1]); enter = null; main.replaceChildren(h('p', { class: 'wait' }, 'Loading the lesson…')); return; }
  if ((id && !Object.hasOwn(skills, id)) || (sub && (!landed(sub[2]) || !open().includes(sub[2])))) { if (!ready) { want(id ? id.split('/')[0] : sub[2]); enter = null; main.replaceChildren(h('p', { class: 'wait' }, 'Loading the book…')); return; } return skillsPage(); }
  // A link to one exact problem. One that can't be made any more gives way to another of its kind.
  let q = null, changed = false; const code = (id || sub?.[1] === 'practice' || tab === '#practice') && location.hash.split('?q=')[1]?.split('~');
  if (code) {
    const mark = code.pop(), seed = parseInt(code.pop(), 36), at = Number(code.pop()), of = id ?? decode(code[0] ?? '');
    if (!Object.hasOwn(skills, of) && !ready && of.includes('/')) { want(of.split('/')[0]); enter = null; main.replaceChildren(h('p', { class: 'wait' }, 'Loading the question…')); return; }
    try { q = remake(of, at, seed); } catch { /* no such problem now */ } changed = !q || markOf(q) !== mark;
  }
  if (id) drill(id, q, changed); else if (sub?.[1] === 'practice') trainOne(sub[2], q, false, changed); else if (sub) subjectPage(sub[2], sub[3]); else if (tab === '#skills') skillsPage(); else if (tab === '#progress') progress(); else train(q, false, changed);
}
// Only a problem or a lesson can be asked about.
const turn = () => {
  if (location.origin === LIVE && location.hash.startsWith('#computer=')) { location.reload(); return; }
  // Practice, pressed while practising: the problem on the screen stays as it is.
  if (location.hash === '#practice' && now && main.firstElementChild?.dataset.q === tag(now.q)) { history.replaceState(history.state, '', linkTo(now.q)); return; }
  show(); if (!main.querySelector('.work, .lesson')) desk.leave(); };
addEventListener('hashchange', turn);

// The screen stays on while a problem or a lesson is open, until nothing has been touched for half an hour.
const IDLE = 30 * 60e3;
let lock = null, asking = false, touched = Date.now();
async function awake() {
  const want = () => !document.hidden && Date.now() - touched < IDLE && !!main.querySelector('.work, .lesson');
  if (!want()) { const old = lock; lock = null; old?.release().catch(() => {}); return; }
  if (lock || asking || !navigator.wakeLock) return;
  asking = true;
  try { const got = await navigator.wakeLock.request('screen'); lock = got; got.addEventListener('release', () => { if (lock === got) lock = null; }); if (!want()) awake(); } catch { /* refused, for example to save battery: the next touch asks again */ } finally { asking = false; }
}
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { touched = Date.now(); awake(); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) touched = Date.now(); awake(); });
new MutationObserver(awake).observe(main, { childList: true });
setInterval(awake, 60e3);
let ready = false;
show();
if (invited()) desk.setup();
// A page that waited is drawn as soon as its book is in. A lesson or a problem that is already open is left alone.
const booksReady = loadAll(addBook, () => { if (document.querySelector('.wait')) show(); }).then(() => { ready = true; if (document.querySelector('.wait')) show(); else if (onSkills()) skillsPage(); });
