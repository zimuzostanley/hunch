import { fmt, groups, judge, level, merge, nextFor, pc, skills, slow, solve, standing, today, KEEP } from './core.js';
import { boards, h } from './stage.js';

// ---------- What's remembered: here at once, and in your account when signed in
const read = (k, or) => { try { return JSON.parse(localStorage.getItem(k)) ?? or; } catch { return or; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window: carry on without */ } };
let log = merge(read('hunch-log', {}));
let save = () => {};
(async () => {
  const [db, user] = await Promise.all([globalThis.claude?.use('db'), globalThis.claude?.use('user')]);
  const id = await user?.id();
  if (!db || !id) return;
  const doc = db.doc(`data/users/${id}/log`);
  let stored = null, busy = false;
  const push = async () => {
    if (!stored || busy) return;
    const next = merge(stored, log);
    if (JSON.stringify(next) === JSON.stringify(merge(stored))) return;
    busy = true;
    try { await doc.set({ skills: next }); stored = next; busy = false; push(); } catch (e) { busy = false; console.error(e); }
  };
  save = push;
  doc.onSnapshot((snap) => {
    if (snap.metadata?.fromCache) return;
    stored = snap.exists ? snap.data().skills ?? {} : {};
    log = merge(log, stored);
    write('hunch-log', log);
    push();
    if (location.hash === '#practise') show();
  }, (e) => console.error(e));
})().catch((e) => console.error(e));
const note = (id, entry) => { log[id] = [...(log[id] ?? []), entry].slice(-KEEP); write('hunch-log', log); save(); };

let sample = null;
globalThis.claude?.use('sample').then((s) => { sample = s; document.dispatchEvent(new Event('can-ask')); }, () => {});

// ---------- Bits
const main = document.getElementById('main'), app = document.getElementById('app');
const ICON = {
  hint: '<path d="M9 18h6M10 21h4M8.5 14.5A6 6 0 1 1 15.5 14.5c-.6.5-.5 1.5-.5 1.5H9s.1-1-.5-1.500Z"/>',
  show: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
  back: '<path d="m14 6-6 6 6 6"/>', go: '<path d="m10 6 6 6-6 6"/>', send: '<path d="M5 12h14M13 6l6 6-6 6"/>',
};
const icon = (n) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'icon'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICON[n]; return s; };
const quiet = (i, label, onclick) => h('button', { type: 'button', class: 'quiet', onclick }, icon(i), label);
const row = (id) => h('a', { class: 'row', href: `#drill-${id}` }, h('span', null, h('b', null, skills[id].name), h('small', null, standing(id, log[id]).say)), icon('go'));
const day = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const plain = (n) => fmt(Math.round(n * 10) / 10);

// ---------- One question: commit, see, ask, next
let enter = null, away = false;
document.addEventListener('visibilitychange', () => { if (document.hidden) away = true; });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.repeat || !enter || e.target.closest?.('button, a, .entry')) return;
  e.preventDefault(); enter();
});

function verdict(q, a, given, j, ms) {
  const kind = skills[q.skill].kind, tone = given === null ? '' : j.right ? 'good' : j.score ? '' : 'bad';
  const say = (big, small) => h('div', { class: 'caption' }, h('strong', { class: tone }, big), small ? h('span', { class: 'muted' }, small) : null);
  if (kind === 'proof') return given === null ? say('Here it is') : j.right ? say('Right') : say('Not that one', a.lines ? (a.bad < 0 ? 'Every line holds' : 'The green line is where it fails') : 'The green line follows');
  if (kind === 'circle') return given === null ? say('Here it is') : j.right ? say('Right there') : say(`${Math.round(j.away)}° off`);
  if (kind === 'sum' || kind === 'word') {
    if (given === null) return say(fmt(a.answer));
    if (!j.right) return say(`Not ${fmt(given)}`, `It’s ${fmt(a.answer)}`);
    return say('Right', ms ? `in ${plain(ms / 1000)} seconds${slow(q.skill, ms, q.l) ? '. Here’s a quicker way' : ''}` : '');
  }
  if (kind === 'chance') return say(j.right ? 'Good hunch' : `${Math.abs(j.off)} points too ${j.off > 0 ? 'high' : 'low'}`, `It’s ${pc(a.p)}`);
  if (q.skill === 'area') return given === null ? say(`It’s ${a.target}`) : j.right ? say('Right') : say(`Not ${given}`, `It’s ${a.target}`);
  if (given === null) return say('Here it is');
  if (q.skill === 'eigen') return say(j.right ? 'You found one' : `${Math.round(j.away)}° off`);
  return j.right ? say('Right there') : say(`${plain(j.away)} ${plain(j.away) === '1' ? 'square' : 'squares'} away`);
}

function askBox(q, a, given) {
  const thread = h('div'), turns = [], kind = skills[q.skill].kind;
  const input = h('input', { id: 'question', placeholder: 'Ask about this', 'aria-label': 'Ask about this', autocomplete: 'off', maxLength: 500 });
  const send = h('button', { type: 'submit', 'aria-label': 'Ask' }, icon('send'));
  const box = h('form', { class: 'entry' }, input, send);
  // Everything here is worked out by the page. Claude explains it; it doesn't mark it.
  const facts = JSON.stringify({ question: a.ask, matrix_rows: Array.isArray(q.m) && [[q.m[0], q.m[1]], [q.m[2], q.m[3]]], arrow: q.v, answer: a.answer ?? a.targets ?? (a.opts ? a.opts[a.right] : a.lines && kind === 'proof' ? (a.bad < 0 ? 'every line holds' : `the first line that fails is: ${a.lines[a.bad]}`) : undefined) ?? (a.p !== undefined ? pc(a.p) : a.target) ?? a.lines?.map(({ l, v }) => ({ direction: v, stretch: l })), proof_lines: kind === 'proof' ? a.given ?? a.lines : undefined, choices: a.opts, route_shown: a.steps, their_answer: kind === 'proof' && given !== null ? (a.opts ?? [...a.lines, 'every line holds'])[given] : given });
  const brief = `You're helping someone build number sense in a maths practice app. They have just answered this question and can see the answer and the route.\n${facts}\nThe answer and route were computed and are correct: never contradict them. Explain why, plainly and concretely, with small numbers and pictures in words. Two to five short sentences, plain text only: no Markdown, no LaTeX, no greeting. If they ask for something unrelated, answer briefly.`;
  box.onsubmit = async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || send.disabled) return;
    input.value = ''; send.disabled = true;
    const mine = h('p', { class: 'asked' }, text), reply = h('p', { class: 'said', 'aria-live': 'polite' }, 'Thinking');
    thread.append(mine, reply);
    mine.style.marginTop = reply.style.marginTop = '12px';
    reply.scrollIntoView({ block: 'nearest' });
    try {
      const messages = [...turns, { role: 'user', content: text }];
      const { text: said } = await sample([{ role: 'user', content: `${brief}\n\nTheir question: ${messages[0].content}` }, ...messages.slice(1)], { cache: false, onText: ({ text: t }) => { reply.textContent = t; } });
      reply.textContent = said;
      turns.push({ role: 'user', content: text }, { role: 'assistant', content: said });
    } catch (err) {
      mine.remove(); reply.textContent = err?.code === 'rate_limited' ? 'Claude is busy. Try again in a minute.' : 'Claude couldn’t answer that. Try again.';
      setTimeout(() => reply.remove(), 6000);
      input.value = text;
    }
    send.disabled = false;
  };
  return h('div', null, thread, h('div', { style: 'margin-top:12px' }, box));
}

const PROMPT = { sum: 'In your head', land: 'Drag the yellow dot to where it lands.', back: 'Drag the yellow dot to where it started.', twice: 'Drag the yellow dot to where it ends up.', eigen: 'Drag the yellow arrow round.', area: 'Slide to your guess.', turn: 'Drag the arrow round.', value: 'Drag the arrow round.', flaw: 'Tap the first line that doesn’t follow, or say they all hold.', next: 'Tap the line that carries the proof on.', word: '', chance: 'Slide to your first instinct. Don’t work it out.' };

function question(q, where, { done, next, last }) {
  const s = skills[q.skill], kind = s.kind, a = solve(q), typed = kind === 'sum' || kind === 'word';
  let hinted = false, finished = false;
  const t0 = performance.now(); away = document.hidden;
  const go = h('button', { type: 'button', class: 'primary', disabled: true, onclick: () => enter?.() }, 'Check');
  const side = h('div', { class: 'side' }), title = h('h1', null, kind === 'sum' ? 'In your head' : a.ask);
  const steps = h('ol', { class: 'steps' });
  const list = (x) => steps.replaceChildren(...x.steps.map((t) => h('li', null, t)));
  const finish = (given) => {
    if (finished) return;
    finished = true;
    const ms = performance.now() - t0, j = judge(q, given), timed = typed && !away && given !== null ? Math.round(ms) : undefined;
    const entry = { t: Date.now(), s: hinted ? Math.min(0.5, j.score) : j.score, l: q.l };
    if (q.k !== undefined) entry.k = q.k;
    const was = level(q.skill, log[q.skill]);
    if (timed) entry.ms = timed;
    if (j.off !== undefined) entry.off = j.off;
    note(q.skill, entry);
    done?.(entry);
    study.classList.remove('keyed');
    const said = verdict(q, a, given, j, timed);
    said.setAttribute('role', 'status');
    if (level(q.skill, log[q.skill]) > was) said.append(h('span', { class: 'muted' }, `You’re ready for level ${was + 1}.`));
    list(a);
    const extra = kind === 'chance' ? h('p', { class: 'muted' }, `Each dot is ${s.dot}. Slide “${s.knob}” to try others.`) : a.more ? h('p', { class: 'muted' }, a.more) : null;
    const ask = h('div');
    const canAsk = () => { if (sample && !ask.firstChild) ask.append(askBox(q, a, given)); };
    canAsk(); document.addEventListener('can-ask', canAsk, { once: true });
    side.replaceChildren(said, steps, ...(extra ? [extra] : []), ask);
    go.textContent = last?.() ? 'Finish' : 'Next'; go.disabled = false;
    enter = next;
    board.reveal(given);
    main.scrollTop = 0;
    if (!matchMedia('(pointer: coarse)').matches) go.focus({ preventScroll: true });
  };
  const check = () => { const v = board.value(); if (v !== null) finish(v); };
  const board = boards[kind](q, {
    changed: (ok) => { go.disabled = !ok; }, check,
    // Trying another number of people, flips and so on: the words follow.
    onKnob: (n) => { const b = solve({ ...q, n }); title.textContent = b.ask; list(b); side.querySelector('.caption').replaceChildren(h('strong', null, `It’s ${pc(b.p)}`)); },
  });
  enter = check;
  const tip = h('p', { 'aria-live': 'polite' }, typed ? '' : PROMPT[q.skill] ?? PROMPT[kind]);
  const tools = kind === 'chance' ? null : h('div', { class: 'actions' },
    quiet('hint', 'Hint', () => { hinted = true; tip.textContent = a.hint ?? a.steps[0]; board.hint?.(); board.focus?.(); }),
    quiet('show', 'Show me', () => finish(null)));
  side.append(...[tip.textContent || typed ? tip : null, tools].filter(Boolean));
  const m = Array.isArray(q.m) && h('div', { class: 'matrix', role: 'img', 'aria-label': `Matrix, rows ${q.m[0]} ${q.m[1]} and ${q.m[2]} ${q.m[3]}` }, q.m.map((x) => h('span', null, fmt(x))));
  const study = h('div', { class: `study k-${kind} ${typed ? 'keyed' : ''}` },
    h('div', { class: 'head' }, where, h('div', { class: 'ask' }, title, m)),
    h('div', { class: 'place' }, board.el, board.under), side, h('div', { class: 'bar' }, go));
  main.replaceChildren(study);
  main.scrollTop = 0;
  board.focus?.();
}

// ---------- Today
let run = read('hunch-today', null);
const valid = (r) => r && Array.isArray(r.qs) && r.qs.every((q) => skills[q.skill]);
const start = () => { run = { day: day(), qs: today(log), i: 0, res: [] }; write('hunch-today', run); };
function showToday() {
  if (!valid(run) || run.day !== day()) start();
  if (run.i >= run.qs.length) return finished();
  const at = run.i, q = run.qs[at];
  const where = h('div', { class: 'where' }, h('i', { style: `--at:${(at / run.qs.length) * 100}%` }), `${at + 1} of ${run.qs.length}`);
  question(q, where, {
    done: (entry) => {
      run.res.push({ skill: q.skill, s: entry.s, ms: entry.ms, l: q.l });
      // A miss comes back a few questions later with new numbers, once, and no more than four in a day.
      if (entry.s < 0.5 && !q.again && run.qs.length < 16) run.qs.splice(Math.min(run.qs.length, at + 4), 0, { ...nextFor(q.skill, log), again: true });
      run.i = at + 1; write('hunch-today', run);
    },
    next: showToday, last: () => run.i >= run.qs.length,
  });
}
function finished() {
  enter = null;
  const right = run.res.filter((r) => r.s === 1).length;
  const weak = [...new Set(run.res.filter((r) => r.s < 1 || slow(r.skill, r.ms, r.l)).map((r) => r.skill))].sort((x, y) => standing(y, log[y]).need - standing(x, log[x]).need).slice(0, 4);
  main.replaceChildren(h('div', { class: 'page done' },
    h('h1', null, 'That’s today done'),
    h('p', null, `${right} of ${run.res.length} spot on.${weak.length ? ' These are worth a few more goes:' : ' Nothing slipped.'}`),
    weak.length ? h('div', null, weak.map(row)) : null,
    h('button', { type: 'button', class: 'primary', onclick: () => { start(); showToday(); } }, 'Another twelve')));
}

// ---------- Practise
function showPractise() {
  enter = null;
  main.replaceChildren(h('div', { class: 'page' }, h('h1', null, 'Practise'), h('div', { class: 'columns' }, groups.map((g) => h('section', null, h('h2', null, g.name), g.ids.map(row))))));
}
function showDrill(id, prev) {
  let q; const key = (x) => JSON.stringify(x);
  do q = nextFor(id, log); while (prev && key(q) === key(prev));
  const where = h('div', { class: 'where' }, h('a', { class: 'round', href: '#practise', 'aria-label': 'Practise' }, icon('back')), h('b', null, skills[id].name), skills[id].levels > 1 ? `Level ${q.l} of ${skills[id].levels}` : null);
  question(q, where, { next: () => showDrill(id, q) });
}

function show() {
  const name = location.hash.slice(1) || 'today', id = name.startsWith('drill-') ? name.slice(6) : null;
  const drill = id && Object.hasOwn(skills, id);
  app.toggleAttribute('data-focus', Boolean(drill));
  const tab = drill || name === 'practise' ? '#practise' : '#today';
  document.querySelectorAll('.tabs a').forEach((x) => (x.getAttribute('href') === tab ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')));
  if (drill) showDrill(id); else if (name === 'practise') showPractise(); else showToday();
}
addEventListener('hashchange', show);
show();
