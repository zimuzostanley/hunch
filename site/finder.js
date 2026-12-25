// The search on the Skills page: a lens beside the heading that opens into a box, and the list of what was found.
// What was typed lives in the address (#skills?q=...), so Back, a reload and a shared link all return to the same list.
import { icon } from './icons.js';
import { load } from './search.js';
import { h, tex } from './views.js';

const FIRST = 20, ALL = 30, MORE = 40, OPENING = { duration: 200, easing: 'cubic-bezier(.2,.7,.2,1)' };
const typed = () => { const m = location.hash.match(/^#skills\?q=(.*)$/); try { return m ? decodeURIComponent(m[1]) : ''; } catch { return ''; } };
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches, touch = () => matchMedia('(pointer:coarse)').matches;
const many = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;

/** Text with the found words marked whole. Formulas are typeset and never marked. */
function marked(text, says) {
  return text.split(/(\$[^$]*\$)/).flatMap((part, i) => (i % 2 ? tex(part) : part.split(/(c\+\+|[\p{L}\p{N}]+(?:[’'][\p{L}]+)?)/iu).map((x, j) => (j % 2 && says(x) ? h('mark', null, x) : x))));
}

/**
 * main: the element that scrolls. subjects(): the list of subjects, drawn when nothing is typed.
 * state(kind, about): what stands at the right of a result, such as the learner's progress, or null.
 */
export function finder({ main, subjects, state }) {
  let search = null, loading = null, failed = false, open = false, query = '', found = null, shown = FIRST, active = 0, moved = null, later = 0, slow = 0, writing = 0, address = '';

  // ---------- The heading and the box over it. One set of elements for good, so a redraw never costs the typed text or the focus.
  const lens = h('button', { type: 'button', 'aria-label': 'Search', title: 'Search ( / )', 'aria-expanded': 'false', onclick: () => begin(true) }, icon('search'));
  const input = h('input', { type: 'search', enterkeyhint: 'search', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: false, maxLength: 80, placeholder: 'Search skills and lessons', role: 'combobox', 'aria-label': 'Search skills and lessons', 'aria-controls': 'found', 'aria-expanded': 'false', 'aria-autocomplete': 'list', oninput: () => { query = input.value; shown = FIRST; active = 0; clearTimeout(writing); writing = setTimeout(remember, 300); draw(); main.scrollTop = 0; } });
  const cross = h('button', { type: 'button', 'aria-label': 'Close search', onclick: () => close(true) }, icon('close'));
  const glass = icon('search'), form = h('form', { role: 'search', onsubmit: (e) => { e.preventDefault(); if (touch()) input.blur(); else follow(); } }, glass, input, cross), title = h('h1', null, 'Skills');
  const box = h('div', { class: 'find' }, title, lens, form), status = h('div', { class: 'quiet', role: 'status' }), list = h('div'), page = h('div', { class: 'sheet' }, box, status, list);
  form.inert = true;
  for (const e of ['pointerenter', 'focus', 'touchstart']) lens.addEventListener(e, () => fetchIndex(), { passive: true });
  // Leaving an empty box closes it. A tap on the cross or the lens is handled there.
  input.addEventListener('blur', () => { if (writing) remember(); });
  input.addEventListener('blur', () => setTimeout(() => { if (open && !input.value && !form.contains(document.activeElement) && document.hasFocus()) close(false); }));
  list.addEventListener('touchmove', () => { if (document.activeElement === input) input.blur(); }, { passive: true });
  page.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { e.preventDefault(); close(true); } });
  input.addEventListener('keydown', (e) => {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && found?.hits.length) { e.preventDefault(); point(active + (e.key === 'ArrowDown' ? 1 : -1)); }
  });

  function fetchIndex() {
    if (search || loading) return; failed = false;
    loading = fetch('search.json').then((r) => { if (!r.ok) throw new Error(`search.json: ${r.status}`); return r.json(); }).then(async (index) => { await moved; search = load(index); }).catch((e) => { console.error(e); failed = true; }).finally(() => { loading = null; if (query && page.isConnected) draw(); });
  }

  // ---------- Opening and closing
  function begin(moving) {
    fetchIndex(); if (open) { if (moving) input.focus({ preventScroll: true }); return; }
    const from = lens.getBoundingClientRect(), wide = title.getBoundingClientRect().width; open = true; box.dataset.open = ''; form.inert = false; lens.setAttribute('aria-expanded', 'true');
    input.value = query; if (moving) input.focus({ preventScroll: true });
    if (!moving || still()) return;
    // The lens slides to the margin, wiping the heading away in front of it and uncovering the box behind it.
    const at = glass.getBoundingClientRect(), slide = from.left + (from.width - at.width) / 2 - at.left;
    moved = glass.animate([{ transform: `translateX(${slide}px)` }, { transform: 'none' }], OPENING).finished.catch(() => {});
    form.animate([{ clipPath: `inset(-4px -20px -4px ${slide}px)` }, { clipPath: 'inset(-4px -20px -4px 0)' }], OPENING);
    title.animate([{ opacity: 1, clipPath: `inset(0 ${wide - slide}px 0 0)` }, { opacity: 1, clipPath: `inset(0 ${wide}px 0 0)` }], OPENING);
    input.animate([{ opacity: 0 }, { opacity: 0, offset: 0.9 }, { opacity: 1 }], { duration: OPENING.duration });
  }
  function close(back) {
    open = false; query = ''; found = null; shown = FIRST; active = 0; clearTimeout(later); delete box.dataset.open; form.inert = true; input.value = ''; lens.setAttribute('aria-expanded', 'false');
    if (location.hash.startsWith('#skills')) remember(); draw(); main.scrollTop = 0; if (back) lens.focus({ preventScroll: true });
  }
  // The address is written when typing pauses, and always before leaving: Safari allows only about a hundred writes in half a minute.
  function remember() { clearTimeout(writing); writing = 0; history.replaceState({ shown, active, top: main.scrollTop }, '', query ? `#skills?q=${encodeURIComponent(query)}` : '#skills'); address = location.hash; }

  // ---------- One result
  const links = { skill: (a) => `#skill-${a.id.replace('%', '-pct').replace('/', '--')}`, lesson: (a) => `#lesson-${a.key.replace('/', '-')}`, chapter: (a) => `#subject-${a.sub}/${a.n}`, subject: (a) => `#subject-${a.sub}` };
  const where = { skill: (a) => [a.subject, a.chapter], lesson: (a) => ['Lesson', a.subject, a.chapter], chapter: (a) => ['Chapter', a.subject, [many(a.skills, 'skill'), a.lessons ? many(a.lessons, 'lesson') : null].filter(Boolean).join(', ')], subject: (a) => ['Subject', many(a.skills, 'skill')] };
  const because = { name: 'Also called ', topic: 'About ', lesson: 'In the lesson: ', questions: 'In its questions: ' };
  function result(hit, i) {
    const a = search.about(hit), why = found.why(hit.p), mark = state(hit.kind, a), line = where[hit.kind](a).filter(Boolean);
    return h('a', { href: links[hit.kind](a), id: `found-${i}`, role: 'option', 'aria-selected': String(!touch() && i === active), tabIndex: -1, 'data-s': a.sub, onclick: () => { active = i; remember(); } },
      h('b', null, marked(a.title, found.says)), mark, h('small', null, line.flatMap((t, j) => [j ? ' · ' : '', ...(j === 0 && hit.kind !== 'skill' ? [t] : marked(t, found.says))])), why ? h('small', null, because[why.by], marked(why.words, found.says)) : null);
  }
  function point(i) {
    const rows = list.querySelectorAll('[role=option]'); if (!rows.length) return; active = Math.max(0, Math.min(rows.length - 1, i));
    rows.forEach((r, j) => r.setAttribute('aria-selected', String(j === active))); input.setAttribute('aria-activedescendant', rows[active].id); rows[active].scrollIntoView({ block: 'nearest' });
  }
  const follow = () => list.querySelector('[role=option][aria-selected=true]')?.click();

  // ---------- The list
  const say = (text) => { clearTimeout(later); later = setTimeout(() => { status.textContent = text; }, 500); };
  function draw() {
    input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant');
    if (!query.trim()) { say(''); list.replaceChildren(subjects()); return; }
    if (!search) {
      if (failed) list.replaceChildren(h('div', { class: 'found' }, h('p', null, 'Search didn’t load. ', h('button', { type: 'button', class: 'text', onclick: () => { fetchIndex(); draw(); } }, 'Try again'))), subjects());
      else { fetchIndex(); clearTimeout(slow); slow = setTimeout(() => { if (!search && !failed && query && page.isConnected) list.replaceChildren(h('div', { class: 'found' }, h('p', null, 'Loading…'))); }, 150); }
      return;
    }
    found = search.find(query); const { hits } = found, n = hits.length <= ALL ? hits.length : Math.min(shown, hits.length);
    if (!n) { say('No results'); list.replaceChildren(h('div', { class: 'found' }, h('p', null, 'Nothing for ', h('b', null, `“${query.trim()}”`), '. Check the spelling, or pick a subject.')), subjects()); return; }
    const note = found.whole ? null : found.words === 2 ? 'Nothing has both words. These have one of them.' : 'Nothing has every word. These have some of them.', count = n < hits.length ? `${n} of ${hits.length}` : null;
    list.replaceChildren(h('div', { class: 'found' }, note ? h('p', null, note) : null, h('div', { id: 'found', role: 'listbox', 'aria-label': 'Results' }, hits.slice(0, n).map(result)),
      count ? h('button', { type: 'button', class: 'more', onclick: () => { shown = n + MORE; remember(); draw(); if (!touch()) { input.focus({ preventScroll: true }); point(n); } } }, h('b', null, 'Show more'), h('span', null, count)) : null));
    input.setAttribute('aria-expanded', 'true'); if (!touch()) input.setAttribute('aria-activedescendant', `found-${active}`);
    say(`${note ? `${note} ` : ''}${count ? `${count} results` : many(n, 'result')}`);
  }

  /** Puts the page up, or brings it up to date if it's already there. */
  function show() {
    if (writing) { if (page.isConnected && location.hash === address) remember(); else { clearTimeout(writing); writing = 0; } }
    const was = page.isConnected, q = typed(); address = location.hash;
    if (was && q === query) { const at = main.scrollTop; draw(); main.scrollTop = at; return; }
    const kept = q ? history.state : null; if (open && !q) { open = false; delete box.dataset.open; form.inert = true; lens.setAttribute('aria-expanded', 'false'); }
    query = q; input.value = q; shown = kept?.shown ?? FIRST; active = kept?.active ?? 0; if (!was) main.replaceChildren(page);
    if (q) { begin(false); draw(); if (!search) loading?.then(() => { main.scrollTop = kept?.top ?? 0; }); if (!touch()) { input.focus({ preventScroll: true }); input.setSelectionRange(q.length, q.length); } } else draw();
    main.scrollTop = kept?.top ?? 0;
  }
  return { show, begin: () => begin(true) };
}
