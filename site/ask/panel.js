// The panel beside a problem or a lesson where the learner asks an AI. Answers are words, and pictures to watch and touch.
// A chat belongs to what it was asked about, and carries on by itself when the panel is closed.
import { h, tex } from '../dom.js';
import { icon } from '../icons.js';
import { SYSTEM, mend, parts, told } from './brief.js';
import { COMPANIES, choose, connect, forget, has, inUse, modelOf, modelsOf, ownerOf, talk, troubleFor, use } from './models.js';
import { rich } from './rich.js';
import * as store from './store.js';

const CHIPS = [['Simpler', 'Explain it more simply.'], ['Deeper', 'Go deeper.'], ['Draw it', 'Draw me a picture of it.']], TRIES = 3, KEPT_OPEN = 'overlearn-ask-open';
const wide = matchMedia('(min-width:1100px)'), touch = () => matchMedia('(pointer:coarse)').matches;
const tool = (name, label, onclick) => h('button', { type: 'button', class: 'tool', title: label, 'aria-label': label, onclick }, icon(name));

// ---------- Checking a picture, out of sight, before anyone sees it
let judge = null;
/** What is wrong with a picture's code: a list of { text, grave }. */
function faultsIn(code) {
  return new Promise((ok, no) => {
    const go = () => judge.contentWindow.postMessage({ check: code }, '*');
    const hear = ({ source, data }) => { if (source !== judge.contentWindow) return; if (data.ready) { judge.up = true; go(); } else if (data.faults || data.failed) { removeEventListener('message', hear); clearTimeout(late); if (data.faults) ok(data.faults); else no(new Error(data.failed)); } };
    const late = setTimeout(() => { removeEventListener('message', hear); judge.remove(); judge = null; no(new Error('The checker did not answer')); }, 30000);
    addEventListener('message', hear);
    if (!judge) { judge = h('iframe', { src: 'ask/box.html', class: 'judge', title: 'Checker', tabIndex: -1, 'aria-hidden': 'true' }); judge.setAttribute('sandbox', 'allow-scripts'); document.body.append(judge); } else if (judge.up) go();
  });
}

/**
 * page: the element that holds the problem or lesson, which steps aside. room: where the panel goes, beside it. bar: the bar above both.
 * On a wide screen the panel stands beside the page. On a narrow one it is a page of its own, over everything, and the phone's Back leaves it.
 */
export function asker({ page, room, bar }) {
  let about = null, chat = null, open = false, face = 'chat', stick = true, seeing = 'pictures', tab = null, keyTab = null, home = 'chat', pushed = false;
  try { open = localStorage.getItem(KEPT_OPEN) === 'yes'; } catch { /* private window */ }
  const fresh = new WeakSet(), drawn = new WeakMap(), buttons = new Set();

  // ---------- The frame
  const name = h('h2', { class: 'name' });
  const shelf = tool('saved', 'Saved', () => turnTo(face === 'saved' ? 'chat' : 'saved')), keys = tool('key', 'AI key', () => turnTo('key')); keys.classList.add('narrow');
  const back = tool('prev', 'Back', () => step()), shut = tool('close', 'Close', () => close()); back.classList.add('narrow'); shut.classList.add('wide');
  const thread = h('div', { class: 'thread', role: 'log', 'aria-label': 'Answers' }), other = h('div', { class: 'thread', hidden: true });
  const chips = h('div', { class: 'chips' }, CHIPS.map(([label, words]) => h('button', { type: 'button', onclick: () => send(words) }, label)));
  const counts = h('p', { class: 'counts' }, 'Asking now counts this one for half');
  const input = h('textarea', { id: 'ask-words', rows: 1, maxLength: 4000, enterKeyHint: 'send', autocomplete: 'off', oninput: () => { grow(); ready(); }, onkeydown: (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!chat?.run) send(input.value); } } });
  const go = h('button', { type: 'submit', class: 'tool' }), form = h('form', { class: 'composer', onsubmit: (e) => { e.preventDefault(); if (chat?.run) chat.run.stop.abort(); else send(input.value); } }, input, go);
  const foot = h('div', { class: 'below' }, counts, chips, form);
  const el = h('aside', { class: 'tutor', 'aria-label': 'Ask an AI', hidden: true, onkeydown: (e) => { if (e.key === 'Escape') { e.preventDefault(); step(); } } }, h('header', null, back, name, shelf, keys, shut), thread, other, foot);
  room.append(el);
  const grow = () => { input.style.height = 'auto'; input.style.height = `${Math.min(132, input.scrollHeight)}px`; };
  const ready = () => { const run = !!chat?.run, label = run ? 'Stop' : 'Send'; if (go.title !== label) { go.title = label; go.setAttribute('aria-label', label); go.replaceChildren(icon(run ? 'stop' : 'send')); } go.classList.toggle('on', run || !!input.value.trim()); };
  thread.addEventListener('scroll', () => { stick = thread.scrollHeight - thread.scrollTop - thread.clientHeight < 40; }, { passive: true });
  // aim: a picture to stay at while the ones above it come in and find their size, until the learner scrolls.
  let aim = null; for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown']) thread.addEventListener(e, () => { aim = null; }, { passive: true });
  function settle() {
    if (aim?.isConnected) { thread.scrollTop = aim.offsetTop - 12; return; } if (!stick) return; if (thread.children.length < 2) { thread.scrollTop = 0; return; }
    // A new picture that is taller than the room there is starts at its top.
    const last = thread.lastElementChild?.querySelector('.painted'); thread.scrollTop = last && last.offsetHeight > thread.clientHeight ? last.offsetTop : thread.scrollHeight;
  }
  new ResizeObserver(settle).observe(thread);

  /** One step back: out of a large picture, then to where the panel was opened, then out of the panel. */
  function step() { const big = el.querySelector('.painted.big'); if (big) { big.dispatchEvent(new Event('shrink')); place(); } else if (face !== home && (home !== 'chat' || (chat && inUse()))) turnTo(home); else close(); }
  function place() {
    const on = open && (!!chat || face !== 'chat'); el.hidden = !on; room.classList.toggle('asking', on);
    // Where the panel covers the page, the page is out of reach as well as out of sight.
    const over = on && !wide.matches; page.inert = over; bar.inert = over; if (over && !pushed) { history.pushState({ ...history.state, asking: true }, ''); pushed = true; }
    for (const b of buttons) { if (!b.isConnected) buttons.delete(b); else b.setAttribute('aria-expanded', String(on)); }
    keyTab?.setAttribute('aria-expanded', String(on && face === 'key')); if (on && chat) chat.unseen = false; dots();
  }
  wide.addEventListener('change', () => { place(); if (chat && face === 'chat') fill(); });
  addEventListener('popstate', () => { if (pushed) { pushed = false; step(); } });
  const remember = () => { try { localStorage.setItem(KEPT_OPEN, open && wide.matches ? 'yes' : 'no'); } catch { /* private window */ } };
  function begin() { open = true; home = 'chat'; if (about && chat?.id !== about.id) take(chatAbout()); face = 'chat'; turnTo(inUse() ? 'chat' : 'key'); remember(); }
  function close() { open = false; place(); remember(); if (pushed) { pushed = false; history.back(); } for (const b of buttons) if (b.isConnected && b.offsetParent) { b.focus({ preventScroll: true }); break; } if (!about) keyTab?.focus({ preventScroll: true }); if (!about) { chat = null; face = 'chat'; } }
  const dots = () => { for (const b of buttons) b.classList.toggle('news', !!chat?.unseen); };

  // ---------- What it is about
  /** The button that opens the panel, and what is now being asked about: { id, title, sub, text, view(), screen(), undone(), helped() }. */
  function button(what) {
    about = what; pushed = false; const b = h('button', { type: 'button', class: 'copy ask-ai', title: 'Ask an AI', 'aria-label': 'Ask an AI', 'aria-expanded': 'false', onclick: () => (open && !el.hidden ? close() : begin()) }, icon('ask'));
    buttons.add(b); take(chatAbout()); home = 'chat'; if (face === 'saved') face = 'chat'; turnTo(inUse() ? 'chat' : face, false);
    // Chats are read from the disk once, which can end after the first page is up.
    store.ready.then(() => { const kept = store.chat(what.id); if (about === what && kept && kept !== chat && !chat.turns.length) { take(kept); fill(); } });
    return b;
  }
  const chatAbout = () => store.chat(about.id) ?? { id: about.id, title: about.title, sub: about.sub, text: about.text, screen: '', turns: [], t: 0 };
  function leave() { about = null; pushed = false; chat = null; face = 'chat'; if (!wide.matches) open = false; place(); }
  function take(c) { chat = c; aim = null; input.value = ''; stick = true; }

  function turnTo(to, focus = true) {
    face = to; const talking = to === 'chat'; thread.hidden = !talking; foot.hidden = !talking; other.hidden = talking;
    shelf.setAttribute('aria-pressed', String(to === 'saved')); el.classList.toggle('talking', talking);
    name.textContent = { chat: 'Ask', key: 'AI key', saved: 'Saved' }[to];
    if (to === 'key') { tab = inUse() ?? tab ?? 'claude'; keyPage(); } else if (to === 'saved') savedPage(); else fill();
    place(); if (talking) { grow(); if (focus && !touch() && !el.hidden) input.focus({ preventScroll: true }); }
  }

  // ---------- The conversation
  function fill() {
    if (!chat) return; el.classList.toggle('beside', about?.id === chat.id); thread.replaceChildren(h('div', { class: 'asked' }, (open && !wide.matches && about?.id === chat.id && about.view?.()) || rich(chat.text ?? chat.title)), ...chat.turns.map(turn), ...(chat.run ? [chat.run.el] : chat.trouble ? [chat.trouble] : []));
    foremost(); stick = true; settle(); requestAnimationFrame(settle);
  }
  /** The parts below the conversation, as they should be now. */
  function foremost() {
    const pictures = chat.turns.some((t) => t.picture); input.placeholder = pictures ? 'Ask, or change the picture' : chat.sub === 'lesson' || about?.kind === 'lesson' ? 'Ask about this lesson' : 'Ask about this question'; input.setAttribute('aria-label', input.placeholder);
    counts.hidden = !(about?.id === chat.id && about.undone?.()); chips.querySelectorAll('button').forEach((b) => { b.disabled = !!chat.run; }); ready();
  }
  function turn(t) {
    let x = drawn.get(t); if (x) return x;
    x = t.who === 'you' ? h('p', { class: 'you' }, t.text) : h('div', { class: 'answer' }, rich(t.text), t.picture ? card(t) : null); drawn.set(t, x); return x;
  }

  /** A picture in the conversation. It keeps its place from the start, so nothing moves when it comes in. */
  function card(t) {
    const p = t.picture, frame = h('iframe', { title: p.title, class: 'player', src: 'ask/box.html' }); frame.setAttribute('sandbox', 'allow-scripts');
    const size = tool('grow', 'Enlarge', () => enlarge(!box.classList.contains('big'))), box = h('figure', { class: 'painted' }, frame, h('figcaption', null, h('span', null, p.rough ? 'Made by AI. Parts may be hard to read.' : 'Made by AI'), size));
    if (p.height) frame.style.height = `${p.height}px`;
    function enlarge(on) { box.classList.toggle('big', on); const l = on ? 'Back to the chat' : 'Enlarge'; size.title = l; size.setAttribute('aria-label', l); size.replaceChildren(icon(on ? 'shrink' : 'grow')); frame.contentWindow?.postMessage({ big: on }, '*'); if (!on) { frame.style.height = `${p.height}px`; settle(); } }
    box.addEventListener('shrink', () => enlarge(false));
    films.set(frame, (data) => {
      if (data.ready) { frame.contentWindow.postMessage({ show: p.code, rest: !fresh.has(t) }, '*'); fresh.delete(t); }
      if (data.height && !box.classList.contains('big')) { p.height = data.height; frame.style.height = `${data.height}px`; settle(); }
      if (data.still && data.still !== p.still && typeof data.still === 'string' && data.still.startsWith('data:image/')) { p.still = data.still; const c = store.all().find((x) => x.turns.includes(t)); if (c) store.keep(c); }
      if (data.escape) step(); if (data.broken) box.querySelector('figcaption span').textContent = 'This picture stopped working. Ask for it again.';
    });
    return box;
  }
  const films = new Map();
  addEventListener('message', ({ source, data }) => { if (!data || typeof data !== 'object') return; for (const [f, hear] of films) if (f.isConnected && f.contentWindow === source) hear(data); });

  function send(words) {
    const text = words.trim(); if (!text || !chat || chat.run) return;
    if (!inUse()) { input.value = text; turnTo('key'); return; }
    if (about?.id === chat.id) { if (about.undone?.()) about.helped?.(); chat.screen = about.screen(); }
    if (words === input.value) { input.value = ''; grow(); }
    chat.turns.push({ who: 'you', text }); store.keep(chat); answer(chat);
  }

  async function answer(c) {
    const words = h('div'), stage = h('b'), since = h('span'), slot = h('div', { class: 'making', hidden: true }), state = h('p', { class: 'state', role: 'status' }, stage, since), stop = new AbortController(), t0 = Date.now();
    const run = { stop, el: h('div', { class: 'answer' }, words, slot, state) }; c.run = run; c.trouble = null; if (c === chat) { aim = null; stick = true; fill(); }
    const at = (x) => { if (stage.textContent !== x) stage.textContent = x; }; at('Thinking');
    const tick = setInterval(() => { const n = Math.round((Date.now() - t0) / 1000); since.textContent = n > 2 ? `${n} s` : ''; }, 1000);
    let shown = null; const show = (all) => { const p = parts(all); if (p.words !== shown) { shown = p.words; words.replaceChildren(...rich(p.words)); } if (p.code !== null) { slot.hidden = false; at('Drawing. This takes about a minute.'); } else at(p.words ? '' : 'Thinking'); if (c === chat) settle(); };
    // Words come many times a second: one drawing for each frame is enough.
    let due = 0, latest = ''; const onText = (all) => { latest = all; due ||= requestAnimationFrame(() => { due = 0; show(latest); }); };
    let made = null, trouble = null;
    try {
      const messages = told(c.turns, c.screen); let said = await talk({ system: SYSTEM, messages, signal: stop.signal, onText }), p = parts(said); cancelAnimationFrame(due); due = 0; show(said); made = { who: 'ai', text: p.words };
      if (p.code !== null) {
        let faults = [], code = p.code;
        for (let k = 1; ; k++) {
          at('Checking every step'); faults = await faultsIn(code); stop.signal.throwIfAborted(); if (!faults.length || k === TRIES) break;
          at('Fixing what the check found'); messages.push({ role: 'assistant', text: said }, { role: 'user', text: mend(faults) });
          said = await talk({ system: SYSTEM, messages, signal: stop.signal }); code = parts(said).code ?? code;
        }
        if (faults.some((f) => f.grave)) { console.warn('The picture did not pass:', faults); trouble = 'The picture didn’t pass its check.'; } else { made.picture = { title: (/\btitle:\s*(['"`])((?:\\.|(?!\1).)*)\1/.exec(code)?.[2] ?? 'Picture').replace(/\\(.)/g, '$1').slice(0, 80), code, ...(faults.length ? { rough: true } : {}) }; fresh.add(made); }
      }
    } catch (e) { if (!stop.signal.aborted) { const t = troubleFor(e, inUse() ?? 'claude'); trouble = t.message; if (t.key) run.key = true; } else trouble = 'Stopped.'; }
    clearInterval(tick); cancelAnimationFrame(due); c.run = null;
    if (trouble) {
      state.remove(); slot.remove(); state.replaceChildren();
      run.el.append(h('p', { class: 'trouble', role: 'alert' }, `${trouble} `, run.key ? h('button', { type: 'button', onclick: () => turnTo('key') }, 'AI key') : null, run.key ? ' ' : null, h('button', { type: 'button', onclick: () => { if (!c.run) answer(c); } }, 'Try again'))); c.trouble = run.el;
    } else { c.turns.push(made); store.keep(c); }
    if (c !== chat) return;
    // The finished answer takes the place of the one being written.
    if (!trouble) { const x = turn(made); if (run.el.isConnected) run.el.replaceWith(x); } settle(); foremost();
    if (el.hidden || face !== 'chat') { c.unseen = true; dots(); }
  }

  // ---------- Saved: every picture, and every chat
  function savedPage() {
    const row = (c, t) => { const p = t?.picture, first = c.turns.find((x) => x.who === 'you')?.text ?? ''; return h('li', null, h('button', { type: 'button', class: 'row', onclick: () => reopen(c, t) }, p ? (p.still ? h('img', { src: p.still, alt: '' }) : h('i')) : null, h('span', null, h('b', null, tex(p ? p.title : c.title)), h('small', null, p ? tex(c.title) : first))), tool('close', p ? 'Remove this picture' : 'Remove this chat', () => { if (c.run) return; if (p) { delete t.picture; drawn.delete(t); store.keep(c); } else { store.drop(c.id); c.turns.length = 0; c.trouble = null; } savedPage(); })); };
    const list = seeing === 'pictures' ? store.all().flatMap((c) => c.turns.filter((t) => t.picture).reverse().map((t) => row(c, t))) : store.all().filter((c) => c.turns.length).map((c) => row(c));
    other.replaceChildren(h('div', { class: 'spans', role: 'group', 'aria-label': 'What to show' }, [['pictures', 'Pictures'], ['chats', 'Chats']].map(([id, label]) => h('button', { type: 'button', 'aria-pressed': String(seeing === id), onclick: () => { seeing = id; savedPage(); } }, label))),
      list.length ? h('ul', { class: 'saved' }, list) : h('p', { class: 'nothing' }, seeing === 'pictures' ? 'Pictures an AI draws for you are kept here.' : 'What you ask is kept here.'));
  }
  function reopen(c, t) {
    take(c); turnTo('chat'); if (t) { aim = drawn.get(t).querySelector('.painted'); settle(); }
  }

  // ---------- The key
  const done = () => { home = chat ? 'chat' : 'saved'; turnTo(home); };
  function keyPage() {
    const it = COMPANIES[tab], tabs = h('div', { class: 'spans', role: 'group', 'aria-label': 'Which AI' }, Object.entries(COMPANIES).map(([id, c]) => h('button', { type: 'button', 'aria-pressed': String(tab === id), onclick: () => { tab = id; use(id); keyPage(); } }, c.name, inUse() === id ? h('span', { class: 'on', role: 'img', 'aria-label': 'in use' }, icon('check')) : null)));
    if (has(tab)) {
      const pick = h('select', { id: 'ask-model', onchange: () => choose(tab, pick.value) }, modelsOf(tab).map((m) => h('option', { value: m.id, selected: m.id === modelOf(tab) }, m.name)));
      other.replaceChildren(tabs, h('div', { class: 'keyform' }, h('label', null, h('span', null, 'Model'), pick), h('p', null, `Your key is in this browser and goes only to ${it.who}.`), h('div', null, h('button', { type: 'button', class: 'go', onclick: () => done() }, 'Done'), h('button', { type: 'button', class: 'text', onclick: () => { forget(tab); keyPage(); } }, 'Remove key')))); return;
    }
    const said = h('p', { class: 'trouble', role: 'alert' }), key = h('input', { id: 'ask-key', type: 'password', autocomplete: 'off', spellcheck: false, placeholder: `Paste your ${it.name} key`, 'aria-label': `Your ${it.name} key` }), ok = h('button', { type: 'submit', class: 'go' }, 'Connect');
    other.replaceChildren(tabs, h('form', { class: 'keyform', onsubmit: async (e) => {
      e.preventDefault(); const x = key.value.trim(); if (!x) { key.focus(); return; } const whose = ownerOf(x) ?? tab;
      ok.disabled = true; ok.textContent = 'Checking the key'; said.textContent = '';
      try { await connect(whose, x); if (face === 'key') done(); } catch (err) { said.textContent = err.message; ok.disabled = false; ok.textContent = 'Connect'; }
    } }, key, said, h('p', null, `It stays in this browser and goes only to ${it.who}. You pay them for what you ask. `, h('a', { href: it.page, target: '_blank', rel: 'noreferrer' }, 'Get a key')), ok));
    if (!touch()) key.focus({ preventScroll: true });
  }

  return { button, leave, refresh: () => { if (chat) foremost(); }, saved: () => { open = true; home = 'saved'; turnTo('saved'); }, keyed: (b) => { keyTab = b; b.onclick = () => { const up = open && !el.hidden; if (up && face === 'key') { step(); return; } if (!up) home = 'key'; open = true; turnTo('key'); }; }, ready: store.ready, some: () => store.all().some((c) => c.turns.length) };
}
