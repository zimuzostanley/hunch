import { submitButtons } from './submit.js';
// The panel beside a problem or a lesson where the learner asks an AI. Answers are words, and pictures to watch and touch.
// A chat belongs to what it was asked about, and carries on by itself when the panel is closed.
import { onPace, pace, setPace } from '../pace.js';
import { receipt, pending, forgetJob } from './jobs.js';
import { sources, suggested } from './context.js';
import { edged, h, tex } from '../dom.js';
import { icon, tool } from '../icons.js';
import { SYSTEM, mend, parts, pictureIn, told } from './brief.js';
import { COMPANIES, choose, connect, forget, has, inUse, modelOf, modelsOf, ownerOf, talk, troubleFor, use } from './models.js';
import { GRID, bounds, draw, isInk, load, pictures, span } from './ink.js';
import { accept, access, APPS, computer, disconnect, invited, local, offerComputer, paired } from './local.js';
import { pad } from './pad.js';
import { prepareLesson } from './courses.js';
import { MOST, pasted, photoButton, read } from './photo.js';
import { rich } from './rich.js';
import { shot } from './shot.js';
import * as store from './store.js';

const SETUP = 'AI settings';
const TRIES = 3;
const DRAW = 'Draw me a picture of it.';
/** What is offered to ask: at first, by what the chat is about, and once there is an answer to go on from. */
const OFFERS = {
  general: [['Recap my chats', 'Summarise what I’ve learned from my other chats, with examples and gaps to review.'],
    ['My progress', 'Show my progress across all lessons. What should I practise next?'],
    ['Browse lessons', 'Which lessons are available? Give me a short overview by subject.']],
  question: [['Where do I start?'], ['Explain the question', 'Explain what the question is asking.'], ['Draw it', DRAW]],
  answered: [['Explain the solution', 'Explain the solution, one step at a time.'], ['Why does it work?'], ['Draw it', DRAW]],
  lesson: [['Explain this step', 'Explain this step of the lesson.'], ['Why is that?', 'Why is what this step says true?'], ['Draw it another way', 'Draw me a different picture of this step.']],
  after: [['Simpler', 'Explain it more simply.'], ['Deeper', 'Go deeper.'], ['Draw it', DRAW]],
};
const isPicture = (x) => !!x.code, picturesOf = (t) => (t.said ?? []).filter(isPicture);
const titleOf = (code) => (/\btitle:\s*(['"`])((?:\\.|(?!\1).)*)\1/.exec(code)?.[2] ?? 'Picture').replace(/\\(.)/g, '$1').slice(0, 80);
const wide = matchMedia('(min-width:1100px)'), short = matchMedia('(max-height:519px)'), dark = matchMedia('(prefers-color-scheme:dark)'), touch = () => matchMedia('(pointer:coarse)').matches;
const modelName = () => { const c = inUse(); return c ? APPS[c] ?? modelsOf(c).find((m) => m.id === modelOf(c))?.name ?? COMPANIES[c].name : ''; };

// ---------- Checking a picture, out of sight, before anyone sees it
let judge = null;
/** What is wrong with a picture's code: a list of { text, grave }. One at a time. */
let before = Promise.resolve();
const faultsIn = (code) => { const now = before.then(() => judged(code)); before = now.catch(() => {}); return now; };
function judged(code) {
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
 * On a wide screen the panel stands beside the page. On a narrow one it is a page of its own, over everything, and the arrow at its top, or the phone's Back, takes it down again.
 */
const independent = c => c?.id.startsWith('chat ');
const personal = c => c?.id.startsWith('lesson personal/');
const newChat = (id = 'chat ' + Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16).padStart(8, '0')).join('')) =>
  ({ id, title: 'New chat', screen: 'Independent chat. No current exercise or lesson.', turns: [], t: 0 });

export function asker({ page, room, bar, mix, context }) {
  // The path is short, e.g. Chats → a conversation → AI settings. An empty
  // path leaves the page alone. "connect" returns to Ask after first sign-in.
  let about = null, chat = null, path = [], face = '', pushed = false, seeing = 'chats', query = '';
  let initial = history.state?.tutor;
  const keyTab = bar.querySelector('#key'), chatsTab = bar.querySelector('#chats');
  const fresh = new WeakSet(), drawn = new WeakMap(), cards = new WeakMap(), buttons = new Set();

  const name = h('h2', { class: 'name', id: 'ask-name', tabIndex: -1 }), model = h('small');
  const back = tool('prev', 'Back', step), shut = tool('close', 'Close', close);
  shut.classList.add('wide');
  const historyButton = tool('chats', 'Chats', () => navigate('saved'));
  const settings = tool('settings', SETUP, () => navigate('key'));
  const there = tool('open', 'Open the question', visit);
  const makeLesson = tool('notebook', 'Make a lesson', () => lessons(input.value.trim() || chat.turns.findLast(t => t.who === 'you')?.text || (independent(chat) ? '' : chat.title)));
  const startChat = tool('add', 'New chat', () => {
    take(newChat());
    turnTo(['saved', 'chat']);
    input.focus({ preventScroll: true });
  });
  const header = h('header', null, back, h('div', { class: 'heading' }, name, model), there, startChat, makeLesson, historyButton, settings, shut);
  const asked = h('div', { class: 'asked' });
  const thread = h('div', { class: 'thread', role: 'log', 'aria-label': 'Answers', tabIndex: 0 }), other = h('div', { class: 'thread', hidden: true });
  const offers = h('div', { class: 'offers' }), counts = h('p', { class: 'counts' }, 'Ask now for half credit.');
  const input = h('textarea', { id: 'ask-words', rows: 1, maxLength: 4000, enterKeyHint: 'send', autocomplete: 'off', oninput: () => { draft(input.value); if (!input.value && chat) resetSources(chat); grow(); ready(); }, onkeydown: (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!chat?.run) send(input.value); } } });
  // Source choices apply only to the next question. Keep a manual exclusion
  // across reload with its draft so suggestions never turn it back on.
  let pinnedSources = null, expanded = false;
  const scopeKey = c => 'overlearn-sources-' + c.id;
  const selected = () => pinnedSources ?? suggested(input.value);
  const attach = tool('context', 'Study context', () => {
    // Closing a selected set explicitly excludes it from this send.
    if (!picker.hidden) {
      expanded = false;
      pinnedSources = [];
      try { sessionStorage.setItem(scopeKey(chat), '[]'); } catch {}
    } else expanded = true;
    showSources();
  });
  const sourceButtons = Object.entries(sources).map(([key, label]) =>
    h('button', { type:'button', title:label, 'data-source': key, onclick: () => {
      const current = selected();
      pinnedSources = current.includes(key) ? current.filter(x => x !== key) : [...current, key];
      expanded = true;
      try { sessionStorage.setItem(scopeKey(chat), JSON.stringify(pinnedSources)); } catch {}
      showSources();
    } }, icon('check'), label));
  const picker = h('div', { class:'source-picker', role:'group', 'aria-label':'Include with this question', hidden:true }, h('span', { 'aria-hidden':'true' }, 'Include with this message'), sourceButtons);
  function showSources() {
    const on = selected();
    picker.hidden = !expanded && !on.length;
    offers.hidden = !picker.hidden || !offers.childElementCount ||
      (personal(chat) && !!(input.value || chat.photos?.length));
    attach.setAttribute('aria-expanded', String(!picker.hidden));
    for (const b of sourceButtons) b.setAttribute('aria-pressed', String(on.includes(b.dataset.source)));
  }
  function resetSources(c) {
    pinnedSources = null;
    expanded = false;
    try { sessionStorage.removeItem(scopeKey(c)); } catch {}
  }
  const byHand = tool('pen', 'Write by hand', () => write(chat.draft)), tray = h('div', { class: 'tray', hidden: true });
  input.onpaste = (e) => { const files = pasted(e); if (files.length) { e.preventDefault(); photos(files); } };
  const submit = submitButtons('Send', 'Stop', () => chat?.run?.stop.abort());
  const form = h('form', { class: 'composer', onsubmit: (e) => { e.preventDefault(); if (!chat?.run) send(input.value); } }, tray, h('div', { class: 'line' }, input, attach, photoButton((files) => photos(files)), byHand, submit.send));
  const notice = h('p', { class: 'counts', role: 'alert', hidden: true }), foot = h('div', { class: 'below' }, offers, picker, form, notice, counts);
  const el = h('aside', { id: 'tutor', class: 'tutor', 'aria-labelledby': 'ask-name', hidden: true, onkeydown: (e) => { if (e.key === 'Escape') { e.preventDefault(); step(); } } }, header, thread, other, foot);
  // The sheet to write on by hand. What is on it stays with its chat until it is sent.
  const paper = pad({ photos: (files) => photos(files), down: () => step(), changed: (ink) => { chat.draft = kept(ink); }, done: (ink) => { const c = chat; c.draft = null; lower(); if (!send(input.value, ink)) c.draft = ink; ready(); } }); el.append(paper.el);
  const holdDraft = () => { if (paper.up() && chat) store.keep(chat, chat.t); }; document.addEventListener('visibilitychange', () => document.hidden && holdDraft()); addEventListener('pagehide', holdDraft);
  /** A page with nothing on it but what came by itself is not worth keeping. */
  const kept = (page) => (page.some((x) => isInk(x) || !x.auto) ? page : null);
  /** Reads photos in, and puts them on the sheet if it is up, or else beside the words. */
  async function photos(files) {
    const c = chat, onPage = paper.up(), got = [], room = onPage ? files.length : Math.max(0, MOST - (c.photos?.length ?? 0)); let bad = '';
    for (const f of files.slice(0, room)) { try { got.push(await read(f)); } catch (e) { console.warn('A photo could not be read', e); bad = 'That picture can’t be read here.'; } }
    if (files.length > room) bad = `${MOST} photos at most.`;
    if (got.length && onPage && paper.up() && c === chat) paper.add(got.map(printOf)); else if (got.length) { c.photos = [...(c.photos ?? []), ...got].slice(0, MOST); store.keep(c, c.t); }
    if (c === chat) { hold(bad); if (!touch() && !paper.up()) input.focus({ preventScroll: true }); }
  }
  const printOf = (photo) => ({ photo, about: 'a photo of mine' });
  /** The photos that will go with the next message. */
  function hold(bad = '') {
    const all = chat?.photos ?? []; notice.textContent = bad; notice.hidden = !bad; tray.hidden = !all.length;
    tray.replaceChildren(...all.map((p, i) => h('div', null, h('button', { type: 'button', title: 'Write on it', 'aria-label': `Photo ${i + 1}. Write on it.`, onclick: () => write(chat.draft) }, h('img', { src: p.src, alt: '' })), h('button', { type: 'button', class: 'off', title: 'Take it off', 'aria-label': `Take photo ${i + 1} off`, onclick: () => { chat.photos = all.filter((x) => x !== p); store.keep(chat, chat.t); hold(); (tray.querySelectorAll('.off')[i] ?? tray.querySelector('.off') ?? input).focus({ preventScroll: true }); } }, icon('close'))))); ready();
  }
  /** Opens the sheet on a page, and puts on it what is to be written on: a print, the photos that wait beside the words, and on a new page what the chat is about. */
  function write(page, print = null) { if (!chat) return; if (touch()) input.blur(); const from = page ?? []; const prints = [print ?? (from.length ? null : subject()), ...(chat.photos ?? []).map(printOf)].filter(Boolean); chat.photos = null; paper.open(from, prints); chat.draft = kept(paper.page()); hold(); place(); }
  function subject() {
    if (independent(chat)) return null;
    const here = about?.id === chat.id; if (here && about.frame) return { ...about.frame(), auto: true }; if (chat.id.startsWith('lesson ')) return null;
    // The question is set again at the width it will have on the page, or wider if a table or a line of code needs it, and in whole squares.
    const want = span(innerWidth), set = h('div', { class: 'asked proof', 'aria-hidden': 'true', style: `width:${want}px` }, (here && about.view?.()) || rich(chat.text ?? chat.title)); set.inert = true; el.append(set); let w = want;
    for (let i = 0; i < 3 && w < want * 2; i++) { const more = Math.max(1, ...[...set.querySelectorAll('.scroll,pre,.tex,.display')].map((x) => (x.clientWidth && x.scrollWidth - x.clientWidth > 3 ? x.scrollWidth / x.clientWidth : 1))); if (more < 1.005) break; w = Math.min(want * 2, Math.ceil(w * more) + 2); set.style.width = `${w}px`; }
    const square = (GRID * w) / want; set.style.height = `${Math.ceil(set.offsetHeight / square) * square}px`; // A short question takes no more of the page than it needs.
    const at = set.getBoundingClientRect(), all = document.createRange(); all.selectNodeContents(set); const end = Math.max(...[...set.querySelectorAll('.ask,li,p,td,th,pre,svg,canvas')].map((x) => { all.selectNodeContents(x); return ['svg', 'canvas', 'pre'].includes(x.localName) ? x.getBoundingClientRect().right : Math.max(...[...all.getClientRects()].map((r) => r.right)); }), at.left + 5 * square), wide = Math.min(w, Math.ceil((end - at.left + 18) / square) * square);
    const picture = shot(set, (2 * want) / w, wide); set.remove(); return { picture, w: Math.round((wide * want) / w), about: 'the question', auto: true };
  }
  /** Takes the sheet down. Beside the page it had put a step in the browser's history of its own. */
  function lower() {
    // Photos that nothing was written on go back beside the words.
    const page = paper.page(), back = page.filter((x) => x.photo); if (back.length && !page.some(isInk)) { chat.photos = back.slice(0, MOST).map((x) => ({ ...x.photo, src: x.print })); chat.draft = null; }
    holdDraft(); paper.close(); hold(); place(); if (wide.matches && pushed) { pushed = false; history.back(); } if (!touch()) input.focus({ preventScroll: true }); }
  room.append(el);
  // Longer messages get the full width, with the tools below the text.
  const grow = () => {
    const line = input.parentElement;
    input.style.height = 'auto';
    line.classList.remove('multiline');
    if (input.value && input.scrollHeight > input.clientHeight) line.classList.add('multiline');
    input.style.height = `${Math.min(24 * (short.matches ? 3 : 5) + 20, input.scrollHeight + 2)}px`;
  };
  const ready = () => {
    showSources();
    const run = !!chat?.run;
    byHand.hidden = run;
    submit.update(run, !!input.value.trim() || !!chat?.photos?.length);
    paper.busy(run);
    byHand.classList.toggle('begun', !!chat?.draft?.length);
  };
  for (const x of [thread, other]) x.addEventListener('scroll', () => el.classList.toggle('scrolled', x.scrollTop > 0), { passive: true });

  // pin: what stays at the top of the conversation while things around it find their size, until the learner scrolls.
  let pin = null, held = null, heldAt = ''; for (const e of ['wheel', 'touchmove', 'pointerdown', 'keydown']) thread.addEventListener(e, () => { pin = null; }, { passive: true });
  /** The picture an answer comes down to: its only one, at its end, after a few words. */
  const filmOf = (block) => { if (block.classList.contains('painted')) return block; const all = block.querySelectorAll('.painted'), a = all[0]?.parentElement; return all.length === 1 && a.lastElementChild === all[0] && all[0].offsetTop - a.offsetTop < thread.clientHeight * 0.4 ? all[0] : null; };
  function settle() {
    if (!thread.clientHeight) return; fit(); stages();
    // Where a question and its picture don't fit together, the picture is what stays in view, with its controls. An answer to be read is read from its top.
    const room = thread.clientHeight, turn = pin?.isConnected ? pin.closest('.turn') : null, film = turn && filmOf(pin), beyond = film && film.offsetTop + film.offsetHeight - pin.offsetTop + 20 > room, top = beyond ? film : pin;
    // The last answer has room enough below it for its top to come all the way up. Set once: setting it lower for a moment would move the scroll.
    if (turn || !thread.style.getPropertyValue('--tall')) thread.style.setProperty('--tall', `${beyond ? film.offsetTop - turn.offsetTop + room - 36 : room - 44}px`); if (!turn) return;
    const y = Math.max(0, top.offsetTop - (top === film || top.classList.contains('painted') ? 12 : 20)), at = `${y} ${thread.clientHeight}`; if (top === held && at === heldAt) return;
    const glide = held === pin && top === film && !matchMedia('(prefers-reduced-motion:reduce)').matches; held = top; heldAt = at; thread.scrollTo({ top: y, behavior: glide ? 'smooth' : 'instant' });
  }
  /** How wide a picture is: edge to edge, unless its words and controls (about 165 px) would then not fit below it. */
  let laid = '', larger = false;
  function stages() {
    // A keyboard on a phone comes and goes: pictures stay as they are.
    if (laid && short.matches && innerWidth < 600) return;
    const css = getComputedStyle(thread), column = thread.clientWidth - 2 * parseFloat(css.paddingLeft), edges = innerWidth < 680 || wide.matches, most = Math.max(267, Math.floor(((thread.clientHeight - 165) * 4) / 3)), inset = !edges || most < thread.clientWidth, width = inset ? Math.min(column, most) : thread.clientWidth;
    larger = Math.min(innerWidth, ((innerHeight - 56 - 165) * 4) / 3) > width * 1.12; const now = `${width} ${inset} ${larger}`; if (now === laid) return; laid = now;
    thread.style.setProperty('--stage', `${width}px`); thread.classList.toggle('inset', inset);
    for (const f of thread.querySelectorAll('.player')) f.contentWindow?.postMessage({ inset, larger }, '*');
  }
  /** Maths and code that are too wide: a little smaller, then to be scrolled, with the cut edge fading. */
  function fit() {
    for (const x of thread.querySelectorAll('.display:not([data-fit]),pre:not([data-fit])')) {
      x.dataset.fit = ''; const over = x.scrollWidth / x.clientWidth; if (over > 1.005 && x.localName !== 'pre') x.style.fontSize = `${Math.max(0.8, 0.99 / over)}em`;
      const edge = () => x.classList.toggle('cut', x.scrollWidth - x.clientWidth - x.scrollLeft > 2); edge(); x.addEventListener('scroll', edge, { passive: true });
    }
  }
  let across = 0; new ResizeObserver(() => { if (thread.clientWidth !== across) { across = thread.clientWidth; for (const x of thread.querySelectorAll('[data-fit]')) { delete x.dataset.fit; x.style.fontSize = ''; } } settle(); }).observe(thread);

  // Keep the panel in this tab's history entry. The shareable URL still points
  // at the problem or lesson. Chat contents and credentials never go in it.
  function remember() {
    if (!path.length) return;
    const tutor = { path, id: chat?.id, seeing };
    history.replaceState({ ...history.state, tutor }, '');
  }
  function restore() {
    if (!initial) return;
    const state = initial;
    initial = null;
    const hash = location.hash;
    store.ready.then(() => {
      if (location.hash !== hash || path.length || invited()) return;
      const c = store.chat(state.id) ?? (state.id?.startsWith('chat ') ? newChat(state.id) : about?.id === state.id ? chat : null);
      if (c) take(c);
      seeing = state.seeing === 'pictures' ? 'pictures' : 'chats';
      // The phone already has a Back entry after reload. Do not add a second.
      if (history.state?.asking) pushed = location.hash || '#';
      turnTo(!c && state.path.includes('chat') ? ['saved'] : state.path, false);
    });
  }
  function step() {
    const big = el.querySelector('.painted.big');
    if (paper.up()) lower();
    else if (big) { big.dispatchEvent(new Event('shrink')); place(); }
    else if (path.length > 1) turnTo(path.slice(0, -1), false);
    else close();
  }
  function navigate(to) {
    // Visiting the same section twice should never make a loop of Back steps.
    const at = path.indexOf(to);
    if (to === 'saved') { seeing = 'chats'; query = ''; }
    turnTo(at < 0 ? [...path, to] : path.slice(0, at + 1));
  }
  /** To what this chat is about. On a phone the chat makes way for it. */
  function visit() { showPage(chat.link); }
  function lessons(topic = '') {
    if (location.hash === '#my-lessons') {
      close();
      const field = page.querySelector('.lesson-prompt textarea');
      if (field && !field.disabled) {
        if (topic) {
          field.value = topic.slice(0, field.maxLength);
          field.dispatchEvent(new Event('input'));
        }
        field.focus();
      }
      return;
    }
    prepareLesson(topic);
    showPage('#my-lessons');
  }
  function showPage(to) {
    if (!wide.matches) { path = []; place(); }
    if (pushed) { pushed = false; location.replace(to); } else location.hash = to;
  }
  function place() {
    const on = !!path.length, over = on && (!wide.matches || paper.up()), was = !el.hidden;
    el.hidden = !on; room.classList.toggle('asking', on);
    page.inert = over; bar.inert = over;
    if (over) { el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); }
    else { el.removeAttribute('role'); el.removeAttribute('aria-modal'); }
    if (over && !pushed) { history.pushState({ ...history.state, asking: true }, ''); pushed = location.hash || '#'; }
    if (over && !was) name.focus({ preventScroll: true });
    for (const b of buttons) {
      if (!b.isConnected) buttons.delete(b);
      else b.setAttribute('aria-expanded', String(on && face === 'chat' && chat?.id === about?.id));
    }
    keyTab.setAttribute('aria-expanded', String(on && (face === 'key' || face === 'mix')));
    chatsTab.setAttribute('aria-expanded', String(on && face === 'saved'));
    const last = path.length <= 1, label = last ? 'Close' : 'Back';
    back.hidden = wide.matches && last;
    if (back.title !== label) { back.title = label; back.setAttribute('aria-label', label); back.replaceChildren(icon(last ? 'down' : 'prev')); }
    if (on && chat && face === 'chat') chat.unseen = false;
    dots();
    remember();
  }
  wide.addEventListener('change', () => {
    if (path.length && face === 'chat') turnTo(path, false);
    else place();
  });
  short.addEventListener('change', grow);
  addEventListener('popstate', () => {
    const same = pushed === (location.hash || '#');
    if (pushed) { pushed = false; if (same) step(); }
  });
  function begin() {
    if (about && chat?.id !== about.id) take(chatAbout());
    turnTo(inUse() || chat.turns.length ? ['chat'] : ['connect']);
  }
  function close() {
    const start = path[0];
    path = []; place();
    if (pushed) { pushed = false; history.back(); }
    else if (history.state?.tutor) {
      const { tutor, asking, ...rest } = history.state;
      history.replaceState(rest, '');
    }
    const b = [...buttons].find((x) => x.isConnected && x.offsetParent);
    (start === 'saved' ? chatsTab : start === 'key' ? keyTab : b ?? chatsTab).focus({ preventScroll: true });
    if (!about) take(null);
  }
  const dots = () => {
    for (const b of buttons) b.classList.toggle('news', !!chat?.unseen && chat?.id === about?.id);
  };
  chatsTab.append(icon('chats'));
  keyTab.append(icon('settings'));
  keyTab.onclick = () => path.length && (face === 'key' || face === 'mix') ? close() : turnTo(['key']);
  chatsTab.onclick = () => path.length && face === 'saved' ? step() : navigate('saved');

  // ---------- What it is about
  function button(what) {
    const follow = wide.matches && face === 'chat' && path.length > 0;
    about = what; pushed = false;
    const b = h('button', { type: 'button', class: 'copy ask-ai', title: 'Ask an AI', 'aria-label': 'Ask an AI', 'aria-expanded': 'false',
      onclick: () => path.length && face === 'chat' && chat?.id === what.id ? close() : begin() }, icon('ask'));
    take(chatAbout());
    if (follow) turnTo(['chat'], false);
    else { path = []; place(); }
    buttons.add(b);
    b.setAttribute('aria-expanded', String(follow));
    // The store may still be loading when the first problem is drawn.
    store.ready.then(() => {
      const kept = store.chat(what.id);
      if (about === what && chat?.id === what.id && kept && kept !== chat && !chat.turns.length) {
        take(kept);
        if (path.length && face === 'chat') turnTo(path, false);
      }
    });
    return b;
  }
  const chatAbout = () => store.chat(about.id) ?? { id: about.id, title: about.title, text: about.text, link: about.link, screen: '', turns: [], t: 0 };
  function leave() { initial = null; take(null); about = null; pushed = false; path = []; place(); }
  function readDraft(c) {
    try { return sessionStorage.getItem('overlearn-draft-' + c.id) ?? ''; } catch { return ''; }
  }
  function draft(words, c = chat) {
    if (!c) return;
    const key = 'overlearn-draft-' + c.id;
    try { if (words) sessionStorage.setItem(key, words); else sessionStorage.removeItem(key); } catch { /* private tab */ }
  }
  function take(c) {
    if (c === chat) return;
    holdDraft(); paper.close(); chat = c; pin = null; input.value = '';
    pinnedSources = null; expanded = false;
    if (c) {
      input.value = readDraft(c);
      try {
        const saved = JSON.parse(sessionStorage.getItem(scopeKey(c)));
        if (input.value && Array.isArray(saved)) pinnedSources = saved.filter(k => Object.hasOwn(sources, k));
      } catch {}
    }
  }

  /** The question, whole, as it stood when the chat was opened. Beside the question itself there is no need of it. */
  function pose() {
    const here = about?.id === chat.id; asked.hidden = here ? wide.matches : (chat.text ?? chat.title) === chat.title; if (asked.hidden) return;
    const live = here ? about.view?.() : null; asked.replaceChildren(...(live ? [live] : rich(chat.text ?? chat.title)));
    for (const x of asked.querySelectorAll('.scroll')) edged(x);
  }

  function turnTo(next, focus = true) {
    path = next;
    face = path.at(-1) === 'connect' ? 'key' : path.at(-1);
    const talking = face === 'chat', beside = wide.matches && about?.id === chat?.id;
    thread.hidden = foot.hidden = !talking; other.hidden = talking;
    historyButton.hidden = face === 'saved' || path.at(-2) === 'saved';
    startChat.hidden = face !== 'saved';
    makeLesson.hidden = !talking;
    settings.hidden = face === 'key' || face === 'mix';
    there.hidden = !talking || !chat?.link || about?.id === chat.id;
    there.title = chat?.id.startsWith('lesson ') ? 'Open the lesson' : 'Open the question';
    there.setAttribute('aria-label', there.title);
    el.classList.toggle('talking', talking); el.classList.remove('scrolled');
    name.replaceChildren(...(face === 'saved' ? ['Chats'] : face === 'mix' ? ['Practice mix'] : face === 'key' ? [general() ? 'Settings' : SETUP] : beside ? ['Ask'] : [].concat(tex(chat.title))));
    // Leave both lines for the topic. The same button opens the selected provider.
    model.textContent = '';
    const provider = modelName();
    settings.title = provider ? SETUP + ' (' + provider + ')' : SETUP;
    if (talking) pose();
    place();
    if (focus || el.contains(document.activeElement)) name.focus({ preventScroll: true });
    if (face === 'mix') other.replaceChildren(mix.panel(step));
    else if (face === 'key') keyPage();
    else if (face === 'saved') {
      other.replaceChildren();
      store.ready.then(() => { if (path === next) savedPage(); });
    } else {
      fill(); grow();
      if (focus && !touch()) input.focus({ preventScroll: true });
    }
    if (!talking) other.scrollTop = 0;
  }

  // ---------- The conversation: one block for each question with its answer
  function fill() {
    if (!chat) return;
    // Reload never resends a message or starts a second paid request.
    const interrupted = chat.turns.at(-1)?.who === 'you' && !chat.run && !chat.trouble;
    if (interrupted && paired()) {
      const saved = pending('chat/' + chat.id);
      if (saved && saved.data === chat.t && Object.hasOwn(APPS, saved.provider)) {
        // Resume by ID only. A restored tab cannot submit a duplicate question.
        void answer(chat, saved);
        return;
      }
    }
    // Appending a follow-up must not detach and reload earlier interactive
    // pictures. Rebuild only when opening a thread or replacing a failed turn.
    const previous = chat.turns.at(-2);
    if (chat.run && previous?.who === 'ai' && drawn.has(previous) && drawn.get(previous) === thread.lastElementChild?.lastElementChild) {
      const next = h('div', { class:'turn' }, turn(chat.turns.at(-1)), chat.run.el);
      thread.append(next);
      return focusTurn(next);
    }
    const blocks = [];
    for (const t of chat.turns) {
      if (t.who === 'you' || !blocks.length) blocks.push(h('div', { class:'turn' }));
      blocks.at(-1).append(turn(t));
    }
    const again = () => { if (!inUse()) navigate('key'); else if (!chat.run) answer(chat); };
    const doing = chat.run?.el ?? chat.trouble ?? (interrupted && h('p', { class: 'again' }, h('span', null, 'Interrupted.'), tool('replay', 'Try again', again)));
    if (doing) blocks.at(-1)?.append(doing);
    thread.replaceChildren(asked, ...blocks);
    focusTurn(blocks.at(-1));
  }
  function focusTurn(block) {
    foremost();
    pin = block ?? null;
    held = null;
    if (!pin) thread.scrollTop = 0;
    settle();
    requestAnimationFrame(settle);
  }
  /** What stands around the conversation, as it should be now. */
  function foremost() {
    const lesson = chat.id.startsWith('lesson '), mine = about?.id === chat.id, begun = chat.turns.length > 0, idle = !chat.run && !chat.trouble, undone = !!(mine && about.undone?.());
    const picture = chat.turns.some(t => picturesOf(t).length);
    input.placeholder = picture ? 'Ask or edit' : independent(chat) ? 'Ask anything' : 'Ask here';
    input.setAttribute('aria-label', picture ? 'Ask, or change the picture' : independent(chat) ? 'Ask anything' : lesson ? 'Ask about this lesson' : 'Ask about this question');
    counts.hidden = !undone;
    offers.classList.toggle('opening', !begun || personal(chat));
    if (personal(chat)) {
      const current = mine && about.lessonStep();
      const questions = current && idle && !chat.turns.some(t => t.step === current.index) ? current.followUps : [];
      offers.replaceChildren(...questions.map(q => h('button', { type:'button', onclick:() => send(q, null, { lessonQuestion:true }) }, q)));
    } else {
      const list = OFFERS[begun ? 'after' : independent(chat) ? 'general' : lesson ? 'lesson' : mine && about.done?.() ? 'answered' : 'question'];
      offers.replaceChildren(...list.map(([label, words = label]) => h('button', { type: 'button', disabled: !idle, onclick: () => send(words) }, label)));
    }
    makeLesson.disabled = !idle;
    hold();
  }
  function turn(t) {
    let x = drawn.get(t); if (x) return x;
    x = t.ink ? h('div', { class: 'you by-hand' }, written(t.ink), t.text ? h('p', null, t.text) : null) : t.photos ? h('div', { class: 'you by-hand' }, h('div', { class: 'photos' }, t.photos.map((p) => h('button', { type: 'button', title: 'Write on it', 'aria-label': 'Your photo. Write on it.', onclick: () => write(chat.draft, printOf(p)) }, h('img', { src: p.src, alt: '', width: p.w, height: p.h, style: `aspect-ratio:${p.w}/${p.h}` })))), t.text ? h('p', null, t.text) : null) : t.who === 'you' ? h('p', { class: 'you' }, t.text) : h('div', { class: 'answer' }, t.said.map(part));
    if (t.sources?.length) x.append(h('small', { class:'used-sources' }, t.sources.map(k => sources[k]).join(', ')));
    drawn.set(t, x); return x;
  }

  const part = (x) => (typeof x === 'string' ? h('div', { class: 'words' }, rich(x)) : x.code ? card(x) : h('p', { class: 'trouble' }, 'A picture here didn’t pass its check.'));

  /** A page written by hand, in the conversation. Tapped, it is there again to go on with, and the one that was sent stays as it was. */
  function written(ink) {
    const [l, t, r, b] = bounds(ink), w = r - l + 16, tall = b - t + 16, c = h('canvas', { style: `aspect-ratio:${w}/${tall};width:min(85cqi - 12px,${Math.ceil(w)}px,${Math.ceil((340 * w) / tall)}px)` });
    const paint = () => { const k = Math.min(3, devicePixelRatio || 1) * Math.min(1, 520 / w, 340 / tall); c.width = Math.ceil(w * k); c.height = Math.ceil(tall * k); const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, (8 - l) * k, (8 - t) * k); draw(g, ink, getComputedStyle(el).color); };
    paint(); load(ink).then(paint); dark.addEventListener('change', () => requestAnimationFrame(paint)); return h('button', { type: 'button', title: 'Go on writing', 'aria-label': 'Your page, written by hand. Go on writing.', onclick: () => write(ink) }, c);
  }
  /** A picture in the conversation. It keeps its place from the start, so nothing moves when it comes in. */
  function card(p) {
    const frame = h('iframe', { title: p.title, class: 'player', src: 'ask/box.html' }); frame.setAttribute('sandbox', 'allow-scripts');
    const shrink = tool('close', 'Close', () => enlarge(false)), note = h('p', { class: 'note', hidden: !p.rough }, p.rough ? 'Parts may be hard to read.' : ''), box = h('figure', { class: 'painted' }, h('figcaption', null, h('b', null, tex(p.title)), shrink), frame, note);
    cards.set(p, box); if (p.tail) frame.style.setProperty('--tail', `${p.tail}px`);
    function enlarge(on) { box.classList.toggle('big', on); frame.contentWindow?.postMessage({ big: on }, '*'); if (on) shrink.focus({ preventScroll: true }); else settle(); }
    box.addEventListener('shrink', () => enlarge(false));
    films.set(frame, (data) => {
      if (data.ready) {
        const first = fresh.delete(p); frame.contentWindow.postMessage({ pace: pace(), show: p.code, rest: !first, wait: first, inset: thread.classList.contains('inset'), larger }, '*');
        // A new one plays when it comes into view, so that none plays unseen further down.
        if (first) { const eye = new IntersectionObserver((seen) => { if (!seen.some((x) => x.isIntersecting)) return; eye.disconnect(); frame.contentWindow?.postMessage({ play: true }, '*'); }, { root: thread, threshold: 0.6 }); eye.observe(frame); }
      }
      if (data.height && !box.classList.contains('big')) { p.tail = Math.round(data.height - data.width * 0.75); frame.style.setProperty('--tail', `${p.tail}px`); settle(); }
      if (data.still && data.still !== p.still && typeof data.still === 'string' && data.still.startsWith('data:image/')) { p.still = data.still; const c = store.all().find((x) => x.turns.some((t) => t.said?.includes(p))); if (c) store.keep(c, c.t); }
      if (data.escape) step(); if (data.broken) { note.hidden = false; note.textContent = 'This picture stopped working. Ask for it again.'; } if (data.grow) enlarge(true); if (data.write) bring(data.write, p.title); if (data.pace) setPace(data.pace);
    });
    return box;
  }
  const films = new Map();
  /** A frame of a picture an AI made, to write on. It comes from the sealed box, so it is taken for a picture and words, and nothing more. */
  async function bring({ still, step, say }, title) {
    if (typeof still !== 'string' || !still.startsWith('data:image/png;base64,') || still.length > 2e7) return; const im = new Image(), c = chat; im.src = still; try { await im.decode(); } catch { return; } if (c !== chat || el.hidden || paper.up()) return;
    const picture = h('canvas', { width: im.naturalWidth, height: im.naturalHeight }); picture.getContext('2d').drawImage(im, 0, 0); write(chat.draft, { picture, about: `your picture “${title}” at step ${Number(step)}, where it says: ${String(say).slice(0, 600)}` });
  }
  onPace((x) => { for (const f of films.keys()) if (f.isConnected) f.contentWindow.postMessage({ pace: x }, '*'); });
  addEventListener('message', ({ source, data }) => { if (!data || typeof data !== 'object') return; for (const [f, hear] of films) if (f.isConnected && f.contentWindow === source) hear(data); });

  /** Sends words with the photos beside them, or a page written by hand with whatever words were typed. */
  function send(words, ink = null, { lessonQuestion = false } = {}) {
    const text = words.trim(), beside = ink ? null : chat?.photos; if (!(text || ink || beside?.length) || !chat || chat.run) return false;
    if (!inUse()) { navigate('key'); input.value = text; draft(text); return false; }
    if (!lessonQuestion && !ink && !beside?.length && /^(?:please\s+)?(?:(?:can|could|would) you\s+)?(?:make|create|build|add|write|generate)\s+(?:me\s+)?(?:a |an |a new )?(?:short |new |practice )?lesson (?:about|on|in|for)\s+./i.test(text)) {
      if (words === input.value) { input.value = ''; draft(''); }
      lessons(text); return true;
    }
    // A generated question cannot request access to other chats, progress or lessons.
    const chosen = lessonQuestion ? [] : words === input.value ? selected() : suggested(text);
    if (words === input.value) resetSources(chat);
    if (independent(chat) && !chat.turns.length) {
      chat.title = text.replace(/\s+/g,' ').slice(0,72) || (ink ? 'Handwriting' : 'Photo');
      name.textContent = chat.title;
    }
    const step = about?.id === chat.id ? about.lessonStep?.() : null;
    if (about?.id === chat.id) { if (about.undone?.()) about.helped?.(); chat.screen = about.screen(); }
    if (words === input.value) { input.value = ''; draft(''); grow(); } if (touch()) input.blur();
    // A question that never got its answer makes way for the next one.
    while (chat.turns.at(-1)?.who === 'you') chat.turns.pop();
    chat.turns.push({ who: 'you', text, ...(step ? { step:step.index } : {}), ...(chosen.length ? {sources: chosen} : {}), ...(ink ? { ink } : {}), ...(beside?.length ? { photos: beside } : {}) }); if (beside) chat.photos = null; store.keep(chat); answer(chat); return true;
  }

  async function answer(c, resumed) {
    // If the learner switches while a picture is being checked, its repairs
    // still belong to the provider they chose for this answer.
    const company = resumed?.provider ?? inUse();
    const task = resumed ?? (Object.hasOwn(APPS, company) ? receipt('chat/' + c.id, company, c.t) : undefined);
    const status = () => { const name = h('b'), since = h('span', { 'aria-hidden': 'true' }); return { el: h('p', { class: 'state', role: 'status' }, name, since), since, say: (x) => { if (name.textContent !== x) name.textContent = x; } }; };
    const state = status(), stop = new AbortController(), t0 = Date.now(), run = { stop, el: h('div', { class: 'answer' }, state.el) }; c.run = run; c.trouble = null; if (c === chat) fill();
    // What there is of the answer so far, part by part: { el, text } for words, { el, code, state, job, now } for a picture, now being what it has become.
    let all = [], said = '', trouble = null; const messages = [], fixed = (x) => { x.state.el.remove(); x.el.replaceWith(x.now.el); x.el = x.now.el; };
    let whole; const finished = new Promise((ok) => { whole = ok; });
    const tick = setInterval(() => { const n = Math.round((Date.now() - t0) / 1000), t = n >= 5 ? `${n} s` : ''; for (const x of [state, ...all.map((x) => x.state)]) if (x) x.since.textContent = t; }, 1000); state.say('Thinking');
    /** Looks at a picture as soon as all of it is there, and has it mended if it needs that. What it becomes takes its place at once. */
    async function inspect(x) {
      let code = x.code, faults = [], talkedOver = null;
      for (let k = 1; ; k++) {
        x.state.say('Checking'); faults = await faultsIn(code); stop.signal.throwIfAborted(); if (!faults.length || k === TRIES) break;
        x.state.say('Correcting'); await finished; stop.signal.throwIfAborted(); if (!said) throw new Error('The answer never ended'); const films = all.filter((y) => y.state), which = films.length > 1 ? ` (number ${films.indexOf(x) + 1} of ${films.length}, “${titleOf(x.code)}”)` : '';
        talkedOver ??= [...messages, { role: 'assistant', text: said }]; talkedOver.push({ role: 'user', text: mend(faults, which) });
        const again = await talk({ company, system: SYSTEM, messages: talkedOver, signal: stop.signal }); talkedOver.push({ role: 'assistant', text: again }); code = pictureIn(again) ?? code;
      }
      const lost = faults.some((f) => f.grave), title = titleOf(code); if (lost) console.warn('The picture did not pass:', faults);
      const as = lost ? { title, lost } : { title, code, ...(faults.length ? { rough: true } : {}) }; if (!lost) fresh.add(as); x.now = { as, el: part(as) }; fixed(x); if (c === chat) settle();
    }
    const show = (answer, ended = false) => {
      parts(answer).forEach((p, i) => {
        const words = typeof p === 'string'; let x = all[i];
        if (x && words === !!x.state) { for (const y of all.splice(i)) y.el.remove(); x = null; }
        if (!x) { const s = words ? null : status(); x = all[i] = { state: s, el: words ? h('div', { class: 'words' }) : h('div', { class: 'making' }, s.el) }; state.el.before(x.el); s?.say('Drawing'); }
        if (words) { if (x.text !== p) { x.text = p; x.el.replaceChildren(...rich(p)); } } else if ((p.done || ended) && !x.job) { x.code = p.code; x.job = inspect(x); x.job.catch(() => {}); }
      });
      state.say(all.length ? '' : 'Thinking'); if (c === chat) settle();
    };
    // Words come many times a second: one drawing for each frame is enough.
    let due = 0, latest = ''; const onText = (x) => { latest = x; due ||= requestAnimationFrame(() => { due = 0; show(latest); }); };
    try {
      const last = c.turns.at(-1);
      if (last.sources?.length) await store.ready;
      const extra = resumed ? '' : await context({ selected:last.sources, question:last.text, id:c.id,
        chats:last.sources?.includes('chats') ? store.all() : [] }, stop.signal);
      stop.signal.throwIfAborted();
      await Promise.all(c.turns.map((t) => t.ink && load(t.ink)));
      messages.push(...told(c.turns, extra ? c.screen + '\n\n' + extra : c.screen, pictures));
      said = await talk({ company, system: SYSTEM, messages, signal: stop.signal, task, onText }); cancelAnimationFrame(due); due = 0; show(said, true); whole(); await Promise.all(all.map((x) => x.job));
      const films = all.filter((x) => x.state); if (films.length && films.every((x) => x.now.as.lost)) trouble = films.length > 1 ? 'The pictures didn’t pass their check.' : 'The picture didn’t pass its check.';
    } catch (e) { stop.signal.aborted ? trouble = 'Stopped.' : { message: trouble, key: run.key } = troubleFor(e, company ?? 'claude'); } finally { whole(); }
    forgetJob(task);
    clearInterval(tick); cancelAnimationFrame(due); c.run = null;
    if (trouble) {
      state.el.remove(); for (const x of all) if (x.state && !x.now?.as.code) x.el.remove();
      run.el.append(h('div', { class: 'again' },
        h('span', { class: 'trouble', role: 'alert' }, trouble),
        run.key ? tool('settings', SETUP, () => navigate('key')) : null,
        tool('replay', 'Try again', () => { if (!inUse()) navigate('key'); else if (!c.run) answer(c); })));
      c.trouble = run.el;
    } else {
      // What was written stays where it is, as the finished answer.
      state.el.remove(); const made = { who: 'ai', said: all.map((x) => x.text ?? x.now.as) }; drawn.set(made, run.el); c.turns.push(made); store.keep(c);
    }
    if (c === chat) { settle(); foremost(); }
    if (c === chat && (el.hidden || face !== 'chat')) { c.unseen = true; dots(); }
  }

  // ---------- Saved: every picture, and every chat
  /** A row that was removed says so for a while, and can be taken back. after: what to do once it no longer can. */
  function removed(row, words, undo, after) { const gone = h('li', { class: 'gone' }, h('span', { role: 'status' }, words), tool('undo', 'Undo', () => { clearTimeout(late); gone.replaceWith(row); undo(); row.querySelector('button').focus(); })), late = setTimeout(() => { if (gone.contains(document.activeElement)) name.focus({ preventScroll: true }); const list = gone.parentNode; gone.remove(); after(list); }, 6000); row.replaceWith(gone); gone.lastChild.focus(); return gone; }
  const emptied = (list) => { if (list?.isConnected && !list.children.length) savedPage(); };
  const date = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
  const time = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
  function savedPage() {
    const row = (c, t, p) => {
      const last = c.turns.findLast((x) => x.who === 'you');
      const stamp = new Date(c.t), today = stamp.toDateString() === new Date().toDateString();
      const preview = independent(c) && c.turns.length <= 2 ? c.turns.at(-1)?.said?.find(x => typeof x === 'string') || 'New chat' : last?.text;
      const summary = p ? tex(c.title) : preview || (last?.photos ? 'A photo' : 'Written by hand');
      const subject = h('span', null, h('b', null, tex(p ? p.title : c.title)), h('small', null, summary));
      const thumb = p ? (p.still ? h('img', { src: p.still, alt: '', width: 80, height: 60 }) : h('i')) : null;
      const link = h('button', { type: 'button', class: 'row', onclick: () => reopen(c, p) }, thumb, subject,
        !p && c.t ? h('time', { title: stamp.toLocaleString() }, (today ? time : date).format(stamp)) : null);
      const li = h('li', null, link, tool('bin', p ? 'Remove this picture' : 'Remove this chat', () => {
        if (c.run) return;
        if (p) {
          const i = t.said.indexOf(p);
          t.said.splice(i, 1); drawn.delete(t); store.keep(c, c.t);
          removed(li, 'Picture removed', () => {
            t.said.splice(i, 0, p); drawn.delete(t); store.keep(c, c.t);
          }, emptied);
        } else {
          const turns = c.turns.splice(0), trouble = c.trouble, words = readDraft(c), ink = c.draft, photos = c.photos;
          c.trouble = c.draft = c.photos = null; draft('', c); if (independent(c)) { try { sessionStorage.removeItem(scopeKey(c)); } catch {} } forgetJob(pending('chat/' + c.id)); store.drop(c.id);
          if (c === chat) input.value = '';
          removed(li, 'Chat removed', () => {
            c.turns.push(...turns); c.trouble = trouble; c.draft = ink; c.photos = photos; draft(words, c); store.keep(c, c.t);
            if (c === chat) input.value = words;
          }, emptied);
        }
      }));
      return li;
    };
    const tabs = h('div', { class: 'spans', role: 'group', 'aria-label': 'What to show' },
      [['chats', 'All chats'], ['pictures', 'Pictures']].map(([id, label]) =>
        h('button', { type: 'button', 'aria-pressed': String(seeing === id), onclick: () => {
          seeing = id; query = ''; remember(); savedPage();
          other.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
        } }, label)));
    tabs.append(tool('notebook', 'My lessons', () => lessons()));
    const photos = seeing === 'pictures';
    const entries = () => store.all().filter((c) => c.turns.length).flatMap((c) => photos
      ? c.turns.flatMap((t) => picturesOf(t).map((p) => ({ c, t, p }))).reverse()
      : [{ c }]);
    if (!entries().length) {
      const empty = h('div', { class: 'empty-chats' },
        h('b', null, photos ? 'No pictures yet' : 'No chats yet'),
        photos || !about ? h('p', null, photos ? 'Ask for a drawing in chat.' : 'Tap the speech bubble on a question or lesson.') : null,
        about ? h('button', { type: 'button', class: 'go', onclick: begin }, about.kind === 'lesson' ? 'Ask about this lesson' : 'Ask about this question') : null);
      other.replaceChildren(tabs, empty);
      return;
    }
    const list = h('ul', { class: 'saved history-list' });
    const nothing = h('p', { class: 'nothing', role: 'status' }, photos ? 'No matching pictures.' : 'No matching chats.');
    const label = photos ? 'Search pictures' : 'Search chats';
    const search = h('input', { type: 'search', 'aria-label': label, placeholder: label, autocomplete: 'off', value: query,
      oninput: () => { query = search.value; filter(); },
      onkeydown: (e) => { if (e.key === 'Escape' && search.value) { e.stopPropagation(); e.preventDefault(); query = search.value = ''; filter(); } },
    });
    function filter() {
      const key = query.trim().toLowerCase(), all = entries();
      const matches = key ? all.filter(({ c, p }) =>
        [p?.title, c.title, c.text].some((x) => x?.toLowerCase().includes(key)) ||
        (!photos && c.turns.some((t) => t.text?.toLowerCase().includes(key) ||
          t.said?.some((part) => (typeof part === 'string' ? part : part.title)?.toLowerCase().includes(key))))) : all;
      list.replaceChildren(...matches.map(({ c, t, p }) => row(c, t, p)));
      nothing.hidden = !!matches.length;
    }
    other.replaceChildren(tabs, h('label', { class: 'chat-search' }, icon('search'), search), list, nothing);
    filter();
  }
  function reopen(c, p) { take(c); turnTo(['saved', 'chat'], false); if (p) { pin = cards.get(p); settle(); } }

  // ---------- The learner’s own computer or API keys
  function connected() {
    lost = null;
    if (path.at(-1) === 'connect' && chat) turnTo(['chat']);
    else if (path.at(-2) === 'chat') step();
    else keyPage();
  }
  function programs() {
    const message = h('p', { class: 'bad', role: 'alert' });
    const rows = Object.entries(APPS).map(([id, label]) => {
      const on = !invited() && inUse() === id, state = h('small', null, on ? 'Selected' : 'Use');
      const button = h('button', { type: 'button', class: 'row', 'aria-pressed': String(on), disabled: !paired() && !computer(),
        onclick: async () => {
          message.textContent = ''; state.textContent = 'Checking';
          for (const b of rows) b.disabled = true;
          try {
            await local(id);
            if (!button.isConnected || face !== 'key' || el.hidden) return;
            accept(); use(id); connected();
          } catch (e) { message.textContent = troubleFor(e, id).message; }
          finally { state.textContent = on ? 'Selected' : 'Use'; for (const b of rows) b.disabled = false; }
        },
      }, h('b', null, label), state, on ? icon('check') : icon('next'));
      return button;
    });
    return h('section', { class: 'programs', 'aria-label': 'Signed-in apps' },
      h('b', null, computer() === 'this computer' ? 'Use this computer' : 'Use your computer'),
      computer() && computer() !== 'this computer' ? h('p', { class: 'machine' }, invited() ? 'Only continue if you recognise this Tailscale device.' : 'Connected through Tailscale', h('strong', null, computer())) : null,
      h('p', null, paired() || computer()
        ? 'Your AI receives this chat and any attachments. Plan limits apply.'
        : 'Open the private link printed by npm run local in your terminal.'), rows, message,
      computer() ? h('button', { type: 'button', class: 'unpair', onclick: () => { disconnect(); keyPage(); } }, invited() ? 'Cancel' : 'Disconnect computer') : null);
  }
  function pairComputer() {
    const field = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: false,
      placeholder: 'Setup link or Tailscale name', 'aria-label': 'Setup link or Tailscale name' });
    const error = h('p', { class: 'bad', role: 'alert' });
    return h('details', { class: 'key-options' }, h('summary', null, 'Use Codex or Claude Code'),
      h('form', { class: 'pair-form', onsubmit: (event) => {
        event.preventDefault();
        if (!offerComputer(field.value)) { error.textContent = 'Use your setup link or full .ts.net name.'; field.focus(); return; }
        keyPage(); other.scrollTop = 0; other.querySelector('.programs button')?.focus();
      } },
      field, error, h('button', { class: 'go', type: 'submit' }, 'Choose an app'),
      h('details', null, h('summary', null, 'First-time setup'), h('p', { class: 'about-keys' }, 'Sign in with ', h('code', null, 'codex login'),
        ' or ', h('code', null, 'claude auth login'), '. With Node.js 22 or later installed, ',
        h('a', { href: '/overlearn-local.mjs', download: 'overlearn-local.mjs' }, 'download the helper'),
        ' and run ', h('code', null, 'node overlearn-local.mjs'), ' in the download folder. Open the setup link it prints and allow local network access. Keep the terminal open and the link private.'))));
  }
  let lost = null;
  const general = () => path.length === 1 && path[0] === 'key' && !invited();
  function keyPage() {
    model.textContent = modelName();
    const mine = Object.keys(COMPANIES).filter(has), rest = Object.keys(COMPANIES).filter((c) => !has(c)), names = (list) => list.map((c) => COMPANIES[c].name).join(', ').replace(/, ([^,]*)$/, ' or $1');
    const rowOf = (c) => {
      const pick = h('select', { id: `ask-model-${c}`, 'aria-label': `${COMPANIES[c].name} model`, onchange: () => { choose(c, pick.value); use(c); connected(); } }, modelsOf(c).map((m) => h('option', { value: m.id, selected: m.id === modelOf(c) }, m.name))), on = inUse() === c;
      const li = h('li', null, h('button', { type: 'button', class: 'row', 'aria-pressed': String(on), onclick: () => { use(c); connected(); } }, h('i', null, on ? icon('check') : null), h('b', null, COMPANIES[c].name)), pick, tool('close', `Remove the ${COMPANIES[c].name} key`, () => {
        const undo = forget(c), el = removed(li, `${COMPANIES[c].name} key removed`, () => { undo(); lost = null; keyPage(); }, (list) => { if (lost?.el === el) lost = null; if (list && !list.children.length) list.remove(); });
        // The page is at once what it will be without it: only the way back stands in its place for a while.
        lost = { c, el }; keyPage(); el.lastChild.focus();
      })); return li;
    };
    const said = h('p', { class: 'bad', role: 'alert' }), key = h('input', { id: 'ask-key', type: 'password', autocomplete: 'off', spellcheck: false, placeholder: mine.length ? 'Add another key' : 'Paste your key', 'aria-label': `A key from ${names(rest)}` }), ok = h('button', { type: 'submit', class: 'go' }, 'Connect'), whose = h('div', { class: 'whose', hidden: true });
    const attempt = async (c) => { const x = key.value.trim(); whose.hidden = true; said.textContent = ''; form.classList.add('busy'); ok.textContent = 'Checking the key'; try { await connect(c, x); if (face === 'key' && form.isConnected && !el.hidden) connected(); } catch (err) { said.textContent = err.message; } finally { form.classList.remove('busy'); ok.textContent = 'Connect'; } };
    const form = h('form', { class: 'keyform', onsubmit: (e) => {
      e.preventDefault(); const x = key.value.trim(); if (!x) { key.focus(); return; } if (form.classList.contains('busy')) return; const c = ownerOf(x); if (c) { attempt(c); return; }
      // Never guess: a key goes to one company only.
      said.textContent = 'Whose key is this?'; whose.hidden = false; whose.replaceChildren(...rest.map((r) => h('button', { type: 'button', onclick: () => attempt(r) }, COMPANIES[r].name)));
    } }, key, said, whose, ok, h('p', { class: 'get' }, 'Get a key from ', rest.map(c => h('a', { href: COMPANIES[c].page, target: '_blank', rel: 'noreferrer' }, COMPANIES[c].name))));
    const what = path.at(-1) === 'connect' && chat && !independent(chat) ? (chat.id.startsWith('lesson ') ? 'this lesson' : 'this question') : 'any question or lesson';
    const rows = Object.keys(COMPANIES).flatMap((c) => (has(c) ? [rowOf(c)] : lost?.c === c ? [lost.el] : []));
    const why = h('p', { class: 'why' }, `Connect to ask about ${what}.`);
    const aboutKeys = h('p', { class: 'about-keys' }, 'Key stored here and sent only to your provider. API fees may apply.');
    const options = [rows.length ? h('ul', { class: 'saved keys-kept' }, rows) : null, !mine.length ? aboutKeys : null, rest.length ? form : null].filter(Boolean);
    const practice = general() ? [h('button', { class: 'mix-open', type: 'button', onclick: () => navigate('mix') },
      icon('mix'), h('b', null, 'Practice mix'), h('span', null, mix.summary()), icon('next')), h('h3', { class: 'ai-title' }, 'AI settings')] : [];
    other.replaceChildren(...practice, ...(!general() && !inUse() ? [why] : []), ...(access() ? [programs(),
      h('details', { class: 'key-options', open: !!lost || (!invited() && mine.includes(inUse())) }, h('summary', null, 'Use an API key'), h('div', null, options))]
      : [pairComputer(), h('div', { class: 'api-options' }, h('b', null, 'API keys'), options)]));
    if (!general() && !access() && !touch() && !rows.length) key.focus({ preventScroll: true });
  }

  return {
    mix: () => turnTo(['mix']),
    setup: () => turnTo([chat ? 'connect' : 'key']),
    restore,
    /** Straight to the sheet, with what is being shown on it. */
    write: () => { begin(); if (inUse() && about?.frame) write(chat.draft, about.frame()); },
    button, leave, about: (id) => store.chat(id)?.turns.some((t) => t.who === 'ai'),
    refresh: () => { if (chat) foremost(); },
  };
}
