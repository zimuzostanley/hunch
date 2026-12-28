// How fast the pictures move: one choice, remembered, for lessons, a chat's pictures and the ones in questions.
import { h } from './dom.js';
import { icon } from './icons.js';

export const PACES = [0.1, 0.25, 0.5, 0.75, 1, 1.5, 2];
const KEY = 'overlearn-pace', pickers = new Set(), hearers = new Set();
let now = 1;
// A chat's picture sits in a sealed box with nothing to remember by: the page tells it, and it tells the page.
try { const kept = Number(localStorage.getItem(KEY)); if (PACES.includes(kept)) now = kept; } catch { /* private window, or that box */ }
export const pace = () => now;
/** Tells whoever asked when somebody picks another. */
export const onPace = (f) => { hearers.add(f); };
export function setPace(x, told = false) {
  if (!PACES.includes(x) || x === now) return; now = x; try { localStorage.setItem(KEY, String(x)); } catch { /* it lasts until the page closes */ }
  for (const p of pickers) if (p.isConnected) p.show(); else pickers.delete(p);
  if (!told) for (const f of hearers) f(x);
}
const shown = (x) => `${x}×`;
/** The speed as small text, 1×, beside a line of progress. Tapped, it opens the choices just above itself. again: shows a short picture once more, at the speed just picked. */
export function pacer(again) {
  const pick = (x) => { menu.hidePopover(); setPace(x); el.focus({ preventScroll: true }); again?.(); };
  const menu = h('div', { class: 'paces', popover: 'auto', role: 'menu', 'aria-label': 'Speed' }, [...PACES].reverse().map((x) => h('button', { type: 'button', role: 'menuitemradio', onclick: () => pick(x) }, icon('check'), shown(x))));
  const el = h('button', { type: 'button', class: 'pace', title: 'Speed', 'aria-haspopup': 'menu', 'aria-expanded': 'false', onclick: () => {
    if (!menu.showPopover) { setPace(PACES[(PACES.indexOf(now) + 1) % PACES.length]); return; } // an old browser goes round them instead
    if (up) { menu.hidePopover(); return; } menu.showPopover(); place(); menu.querySelector('[aria-checked=true]').focus({ preventScroll: true });
  } });
  let up = false;
  /** Above the button where there's room, else below it, and never off the screen. */
  function place() {
    const b = el.getBoundingClientRect(), w = menu.offsetWidth, t = menu.offsetHeight, y = b.top - t - 4 >= 4 ? b.top - t - 4 : Math.min(b.bottom + 4, innerHeight - t - 4);
    menu.style.left = `${Math.max(4, Math.min(innerWidth - w - 4, b.right - w))}px`; menu.style.top = `${Math.max(4, y)}px`;
  }
  const away = () => menu.hidePopover();
  // Escape puts these away first, and nothing around them.
  const escape = (e) => { if (e.key !== 'Escape') return; e.preventDefault(); e.stopPropagation(); away(); el.focus({ preventScroll: true }); };
  // Pressing the button while the choices are up has already closed them by the time it's a click.
  el.onpointerdown = () => { el.dataset.was = up ? 'up' : ''; };
  el.addEventListener('click', (e) => { if (el.dataset.was) { el.dataset.was = ''; e.stopImmediatePropagation(); if (up) menu.hidePopover(); } }, true);
  menu.addEventListener('toggle', (e) => { up = e.newState === 'open'; el.setAttribute('aria-expanded', String(up)); for (const [k, on, f] of [['scroll', document, away], ['resize', window, away], ['keydown', window, escape]]) on[up ? 'addEventListener' : 'removeEventListener'](k, f, true); });
  menu.onkeydown = (e) => {
    const all = [...menu.children], i = all.indexOf(document.activeElement), to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); all[(to + all.length) % all.length].focus(); } if (e.key === 'Tab') away();
  };
  const box = h('span', { class: 'pacer' }, el, menu); box.show = () => { el.textContent = shown(now); el.setAttribute('aria-label', `Speed, ${shown(now)}`); [...menu.children].forEach((b, i) => b.setAttribute('aria-checked', String(PACES.at(-1 - i) === now))); };
  box.show(); pickers.add(box); return box;
}
