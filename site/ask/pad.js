// The sheet to write on by hand: the whole screen, squared like an exercise book, with a pen, a finger or a mouse.
import { h } from '../dom.js';
import { icon } from '../icons.js';
import { GRID, bounds, boxOf, draw, finish, piece, touches } from './ink.js';

const LONGEST = 8000, RUB = 11, STILL = 500;
// Once a pen has been here, it alone writes: a finger moves the page, and a resting hand does nothing.
let penned = false;

/** done: what happens with the ink when it is sent. down: takes the sheet away. changed: each time there is something new to keep. */
export function pad({ done, down, changed }) {
  const tool = (name, label, onclick) => h('button', { type: 'button', class: 'tool', title: label, 'aria-label': label, onclick }, icon(name));
  const sheet = h('canvas', { class: 'leaf', tabIndex: 0, role: 'img', 'aria-label': 'A sheet to write on' }), c = sheet.getContext('2d', { alpha: false, desynchronized: true });
  const rubber = tool('eraser', 'Eraser', () => { rubbing = !rubbing; face(); }), undo = tool('undo', 'Undo', () => { if (past.length) set(past.pop()); }), clear = tool('bin', 'Clear', () => { if (ink.length) { past.push(ink); set([]); y = 0; } }), send = h('button', { type: 'button', class: 'send', title: 'Send', 'aria-label': 'Send', onclick: () => go() }, icon('send'));
  const el = h('div', { class: 'pad', role: 'group', 'aria-label': 'Write by hand', hidden: true }, h('div', { class: 'tools' }, tool('down', 'Close', () => down()), rubber, undo, clear, send), sheet);
  let ink = [], past = [], rubbing = false, y = 0, scale = 1, W = 0, T = 0, colours = null;

  // ---------- What is on the screen
  const page = document.createElement('canvas'), under = page.getContext('2d', { alpha: false });
  const limit = () => Math.max(0, Math.min(LONGEST - T / scale, (ink.length ? bounds(ink)[3] : 0) - (T / scale) * 0.4));
  /** Drawn out of sight and put up in one go, so that no half-drawn page is ever seen. Only what has changed since the last time is drawn: on a full page, moving it slides what is there. */
  let shown = null;
  function paint() {
    if (!W) return; const d = sheet.width / W, k = d * scale, tall = page.height; y = Math.round(Math.max(0, Math.min(limit(), y)) * k) / k;
    const top = Math.round(y * k), strips = [], by = shown ? top - shown.top : 0;
    if (!shown || Math.abs(by) >= tall) strips.push([0, tall]);
    else {
      if (by) { under.setTransform(1, 0, 0, 1, 0, 0); under.drawImage(page, 0, -by); strips.push(by > 0 ? [tall - by, tall] : [0, -by]); }
      if (ink !== shown.ink) { const now = new Set(ink), was = new Set(shown.ink), other = [...ink.filter((x) => !was.has(x)), ...shown.ink.filter((x) => !now.has(x))]; if (other.length) { const b = bounds(other); strips.push([Math.floor(b[1] * k) - top - 2, Math.ceil(b[3] * k) - top + 2]); } }
    }
    for (const [from, to] of strips) {
      const a = Math.max(0, from), b = Math.min(tall, to); if (b <= a) continue; under.save(); under.setTransform(1, 0, 0, 1, 0, 0); under.beginPath(); under.rect(0, a, page.width, b - a); under.clip();
      under.fillStyle = colours.paper; under.fillRect(0, a, page.width, b - a); under.fillStyle = colours.line; const thin = Math.max(1, Math.round(d * 0.6)), step = GRID * k;
      for (let x = step; x < page.width; x += step) under.fillRect(Math.round(x), a, thin, b - a); for (let n = Math.max(1, Math.floor((top + a) / step)); n * step <= top + b; n++) under.fillRect(0, Math.round(n * step) - top, page.width, thin);
      under.setTransform(k, 0, 0, k, 0, -top); draw(under, ink, colours.ink, (top + a) / k - 2, (top + b) / k + 2); under.restore();
    }
    shown = { ink, top }; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(page, 0, 0); c.setTransform(k, 0, 0, k, 0, -top); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = colours.ink;
  }
  let due = 0; const later = () => { due ||= requestAnimationFrame(() => { due = 0; paint(); }); };
  function size() {
    const w = sheet.clientWidth, t = sheet.clientHeight; if (!w || !t) return; const d = Math.min(3, devicePixelRatio || 1); drop();
    if (W !== w || T !== t || sheet.width !== Math.round(w * d)) { W = w; T = t; sheet.width = page.width = Math.round(w * d); sheet.height = page.height = Math.round(t * d); }
    // Turned to its narrow side, the tablet still shows all that was written across the wide one.
    scale = ink.length ? Math.min(1, W / (bounds(ink)[2] + 12)) : 1;
    const css = getComputedStyle(el); colours = { paper: css.backgroundColor, ink: css.color, line: css.getPropertyValue('border-left-color') }; shown = null; paint();
  }
  new ResizeObserver(size).observe(sheet); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => requestAnimationFrame(size));
  function face() { const at = document.activeElement; rubber.setAttribute('aria-pressed', String(rubbing)); sheet.classList.toggle('rubbing', rubbing); undo.disabled = !past.length; clear.disabled = !ink.length; send.disabled = !ink.length; send.classList.toggle('on', !!ink.length); if (at?.disabled && el.contains(at)) sheet.focus({ preventScroll: true }); }
  function set(next) { ink = next; face(); later(); changed(ink); }

  // ---------- The hand
  let live = null, moving = null, penAt = -Infinity, glide = 0; const fingers = new Map();
  const spot = (e) => { const r = sheet.getBoundingClientRect(); return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale + y]; };
  const thick = (e) => { const p = e.pointerType === 'pen' && e.pressure > 0 ? e.pressure : 0.5; return 1.1 + 2.8 * p; };
  const near = (x) => Math.round(x * 10) / 10;
  function add(e) {
    const s = live.stroke, [x, v] = spot(e), n = s.length; if (n && Math.hypot(x - s[n - 3], v - s[n - 2]) < 0.6 / scale) return;
    // The thickness follows the hand a little behind it, so that a line swells and thins without steps.
    s.push(near(x), near(v), near(n ? s[n - 1] * 0.7 + thick(e) * 0.3 : thick(e) * (e.pointerType === 'pen' ? 0.8 : 1))); piece(c, s, n);
  }
  function rub(e) { const to = spot(e), kept = ink.filter((s) => !touches(s, live.at, to, RUB / scale)); live.at = to; if (kept.length !== ink.length) { if (!live.rubbed) past.push(ink); live.rubbed = true; ink = kept; face(); later(); } }
  /** Lets go of what is being drawn, as if it had not begun. */
  function drop() { if (!live) return; const was = live; live = null; if (was.stroke) paint(); else if (was.rubbed) changed(ink); }
  const together = () => { const all = [...fingers.values()]; return all.reduce((a, p) => a + p, 0) / all.length; };
  function hold() { cancelAnimationFrame(glide); moving = { from: together(), y, v: 0, last: together(), t: performance.now() }; }
  sheet.onpointerdown = (e) => {
    e.preventDefault(); sheet.focus({ preventScroll: true }); const pen = e.pointerType === 'pen';
    if (pen) { penned = true; penAt = e.timeStamp; fingers.clear(); moving = null; cancelAnimationFrame(glide); if (live?.id !== e.pointerId) drop(); }
    if (e.pointerType === 'touch') {
      if (live?.pen || e.timeStamp - penAt < STILL) return; fingers.set(e.pointerId, e.clientY);
      if (penned || fingers.size > 1) { drop(); sheet.setPointerCapture(e.pointerId); hold(); return; }
    }
    if (live || (e.pointerType === 'mouse' && e.button)) return; sheet.setPointerCapture(e.pointerId); cancelAnimationFrame(glide);
    // The other end of a pen rubs out, and so does the button on its side.
    const other = pen && (e.buttons & 34 || e.button === 5 || e.button === 2); live = { id: e.pointerId, pen, ...(rubbing || other ? { at: spot(e) } : { stroke: [] }) }; if (live.stroke) add(e); else rub(e);
  };
  sheet.onpointermove = (e) => {
    if (e.pointerType === 'pen') { penned = true; penAt = e.timeStamp; }
    if (live?.id === e.pointerId) { const all = e.getCoalescedEvents?.() ?? []; for (const x of all.length ? all : [e]) if (live.stroke) add(x); else rub(x); return; }
    if (!fingers.has(e.pointerId) || !moving) return; fingers.set(e.pointerId, e.clientY);
    const at = together(), dt = e.timeStamp - moving.t; if (dt > 0) { moving.v = moving.v * 0.6 + ((moving.last - at) / dt) * 0.4; moving.last = at; moving.t = e.timeStamp; } y = moving.y + (moving.from - at) / scale; later();
  };
  function up(e, lost) {
    if (live?.id === e.pointerId) {
      if (e.pointerType === 'pen') penAt = e.timeStamp;
      if (lost && !live.pen) drop(); else { const { stroke, rubbed } = live; live = null; if (stroke) { finish(c, stroke); boxOf(stroke); past.push(ink); if (past.length > 200) past.shift(); ink = [...ink, stroke]; face(); changed(ink); } else if (rubbed) changed(ink); }
    }
    if (!fingers.delete(e.pointerId) || !moving) return; if (fingers.size) { hold(); return; }
    // It runs on for a moment, as pages do.
    let v = Math.max(-5, Math.min(5, moving.v)), last = performance.now(); moving = null; const run = (t) => { const dt = Math.max(0, Math.min(40, t - last)); last = t; y += (v * dt) / scale; v *= 0.996 ** dt; const was = y; paint(); if (Math.abs(v) > 0.03 && y === was) glide = requestAnimationFrame(run); }; if (Math.abs(v) > 0.1 && !lost) glide = requestAnimationFrame(run); 
  }
  sheet.onpointerup = (e) => up(e, false); sheet.onpointercancel = (e) => up(e, true); sheet.oncontextmenu = (e) => e.preventDefault();
  // Some browsers begin to select, or to go back a page, from a touch that nobody turned down.
  sheet.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  sheet.addEventListener('wheel', (e) => { e.preventDefault(); if (live) return; y += (e.deltaY * (e.deltaMode ? 24 : 1)) / scale; later(); }, { passive: false });
  const go = () => { if (!ink.length || live) return; const all = ink; ink = []; past = []; done(all); };
  el.onkeydown = (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') { e.preventDefault(); undo.click(); } else if (e.key === 'Enter' && !e.target.closest('button')) { e.preventDefault(); go(); }
  };
  face();
  return {
    el, up: () => !el.hidden,
    open(start = []) { ink = start; past = []; y = 0; rubbing = false; face(); el.hidden = false; W = 0; size(); y = limit(); paint(); sheet.focus({ preventScroll: true }); },
    close() { drop(); cancelAnimationFrame(glide); fingers.clear(); moving = null; el.hidden = true; },
  };
}
