// The lesson stage: a dark picture that is a pure function of where you are in
// the lesson, so it can play, pause and scrub either way. Drawn on a 400 x 300
// canvas with maths labels laid over it.
import { pace, pacer } from '../pace.js';
import { icon } from '../icons.js';
import { h, tex, quotes } from '../dom.js';

export const W = 400, H = 300;
export const INK = { ink: '#f4f3ee', soft: '#8b93a1', faint: '#2c3440', blue: '#58c4dd', yellow: '#ffd866', red: '#fc6255', green: '#83c167', pink: '#e48bc0', back: '#0e1116' };
const colour = (c) => INK[c] ?? c ?? INK.ink;
/** The colour of writing on a shape of colour c and fill strength f: dark where the fill is bright. */
export const inkOn = (c, f = 0.25) => (f > 0.55 && !['faint', 'back', 'soft'].includes(c) ? 'back' : 'ink');
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * t * (t * (6 * t - 15) + 10));
export const mix = (a, b, t) => (Array.isArray(a) ? a.map((x, i) => mix(x, b[i], t)) : a + (b - a) * t);
/** Part of a 0..1 progress, eased again: during(t, 0.5, 1) starts halfway. */
export const during = (t, a, b) => ease(clamp((t - a) / (b - a)));

/** Everything a lesson can draw with. Points are in the view's own units; sizes, widths and font sizes are in stage pixels (the stage is 400 x 300). Every option object takes c (colour name) and o (opacity 0..1). */
export function painter(c, layer) {
  let box = [0, 0, W, H], view = [0, W, H, 0], used = 0, sx = 1, sy = 1, ox = 0, oy = 0;
  const setView = (v, stretch) => { view = v; const [a, b, lo, hi] = v; sx = box[2] / (b - a); sy = box[3] / (hi - lo); if (!stretch) sx = sy = Math.min(sx, sy); ox = box[0] + box[2] / 2 - (sx * (a + b)) / 2; oy = box[1] + box[3] / 2 + (sy * (lo + hi)) / 2; };
  const X = (x) => ox + sx * x, Y = (y) => oy - sy * y, P = (p) => [X(p[0]), Y(p[1])];
  const pen = ({ c: col, o = 1, w = 2, dash } = {}) => { c.globalAlpha = clamp(o); c.strokeStyle = c.fillStyle = colour(col); c.lineWidth = w; c.setLineDash(dash ? [5, 5] : []); };
  // fill says how solid the inside is, 0 to 1; the name of a colour gives it that colour instead.
  const inside = (o) => { const f = o.fill ?? 0.25, n = typeof f === 'number'; return { ...o, c: typeof f === 'string' ? f : o.c, o: clamp(o.o ?? 1) * (n ? f : f ? 0.25 : 0) }; };
  const trace = (pts, close) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...P(p)) : c.moveTo(...P(p)))); if (close) c.closePath(); };
  const g = {
    /** Units for what follows: [left, right, bottom, top]. Kept in proportion unless stretch is true. */
    view: (v, stretch = false) => setView(v, stretch),
    /** Draw inside a rectangle [x, y, w, h] of the stage (pixels), with its own units. */
    panel(rect, v, draw, stretch = true) { const was = [box, view, sx, sy, ox, oy]; box = rect; setView(v, stretch); c.save(); c.beginPath(); c.rect(...rect); c.clip(); draw(g); c.restore(); [box, view, sx, sy, ox, oy] = was; },
    X, Y,
    /** A line through points; upto draws only the first part of it (0..1). */
    line(pts, o = {}) { if ((o.o ?? 1) <= 0) return; let q = pts; if (o.upto !== undefined && o.upto < 1) { const n = (pts.length - 1) * clamp(o.upto), k = Math.floor(n); if (n <= 0) return; q = pts.slice(0, k + 1); if (k < pts.length - 1) q.push(mix(pts[k], pts[k + 1], n - k)); } pen(o); trace(q); c.stroke(); },
    poly(pts, o = {}) { if ((o.o ?? 1) <= 0) return; pen(inside(o)); trace(pts, true); c.fill(); if (o.w !== 0) { pen(o); c.stroke(); } },
    /** One small tile of a lit surface: filled only, and grown by a hair so that no gap shows between neighbours. */
    tile(pts, col, o = 1) { const n = pts.length; let mx = 0, my = 0, area = 0, round = 0; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n], a = X(p[0]), b = Y(p[1]), e = X(q[0]), f = Y(q[1]); mx += p[0] / n; my += p[1] / n; area += a * f - e * b; round += Math.abs(e - a) + Math.abs(f - b); } mx = X(mx); my = Y(my); c.globalAlpha = o; c.fillStyle = col; c.beginPath(); for (let i = 0; i < n; i++) { const x = X(pts[i][0]), y = Y(pts[i][1]), d = Math.sqrt((x - mx) ** 2 + (y - my) ** 2) || 1, k = o < 1 ? 0 : 0.55 / d; c[i ? 'lineTo' : 'moveTo'](x + (x - mx) * k, y + (y - my) * k); } c.closePath(); c.fill(); if (o >= 1 && Math.abs(area) < 1.6 * round) { c.strokeStyle = col; c.lineWidth = 0.9; c.setLineDash([]); c.stroke(); } },
    rect: (x, y, w, t, o) => g.poly([[x, y], [x + w, y], [x + w, y + t], [x, y + t]], o),
    dot(p, o = {}) { if ((o.o ?? 1) <= 0) return; pen(o); c.beginPath(); c.arc(...P(p), o.r ?? 5, 0, 7); if (o.ring) c.stroke(); else c.fill(); },
    /** r is in the view's units. from and to are degrees, anticlockwise. */
    circle(p, r, o = {}) { if ((o.o ?? 1) <= 0) return; const a = o.from ?? 0, b = o.to ?? 360, n = Math.max(2, Math.ceil(Math.abs(b - a) / 4)); const pts = Array.from({ length: n + 1 }, (_, i) => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [p[0] + r * Math.cos(t), p[1] + r * Math.sin(t)]; }); if (o.fill) { pen(inside(o)); trace([p, ...pts], true); c.fill(); } pen(o); trace(pts); if (o.w !== 0) c.stroke(); },
    /** upto grows it from its tail. */
    arrow(a, b, o = {}) { const e = o.upto === undefined ? b : mix(a, b, clamp(o.upto)), [x, y] = P(a), [u, v] = P(e), d = Math.hypot(u - x, v - y); if (d < 1 || (o.o ?? 1) <= 0) return; const w = o.w ?? 3, s = Math.min(6 + w * 1.8, d * 0.7), t = Math.atan2(v - y, u - x); pen({ ...o, w }); c.beginPath(); c.moveTo(x, y); c.lineTo(u - s * 0.8 * Math.cos(t), v - s * 0.8 * Math.sin(t)); c.stroke(); c.setLineDash([]); c.beginPath(); c.moveTo(u, v); c.lineTo(u - s * Math.cos(t - 0.42), v - s * Math.sin(t - 0.42)); c.lineTo(u - s * Math.cos(t + 0.42), v - s * Math.sin(t + 0.42)); c.fill(); },
    /** y = f(x) from a to b. */
    plot(f, a, b, o = {}) { const n = o.n ?? 160, end = a + (b - a) * clamp(o.upto ?? 1); if (end <= a) return; let run = []; const flush = () => { if (run.length > 1) g.line(run, { w: 3, ...o, upto: undefined }); run = []; }; for (let i = 0; i <= n; i++) { const x = a + ((end - a) * i) / n, y = f(x); if (Number.isFinite(y) && Math.abs(y) < 1e4) run.push([x, y]); else flush(); } flush(); },
    /** The region between f and base (a number or a function). */
    area(f, a, b, o = {}) { if (b === a) return; const n = 80, base = typeof o.base === 'function' ? o.base : () => o.base ?? 0, xs = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); g.poly([...xs.map((x) => [x, f(x)]), ...xs.reverse().map((x) => [x, base(x)])], { w: 0, fill: 0.4, ...o }); },
    /** Axes through the origin (or the edge nearest it), with number marks every `step`. */
    axes({ step, ystep = step, o = 1, c: col = 'soft', x = [view[0], view[1]], y = [view[2], view[3]] } = {}) { const cx = clamp(0, x[0], x[1]), cy = clamp(0, y[0], y[1]); g.line([[x[0], cy], [x[1], cy]], { c: col, w: 1.5, o }); g.line([[cx, y[0]], [cx, y[1]]], { c: col, w: 1.5, o }); const marks = (lo, hi, s, f) => { for (let k = Math.ceil(lo / s + 1e-9); k * s < hi - s * 0.05; k++) if (k) f(Math.round(k * s * 1e6) / 1e6); }; if (step) marks(x[0], x[1], step, (t) => { pen({ c: col, o, w: 1 }); c.beginPath(); c.moveTo(X(t), Y(cy) - 3); c.lineTo(X(t), Y(cy) + 3); c.stroke(); g.text(String(t).replace('-', '−'), [t, cy], { c: col, o, size: 11, dy: 13 }); }); if (ystep) marks(y[0], y[1], ystep, (t) => { pen({ c: col, o, w: 1 }); c.beginPath(); c.moveTo(X(cx) - 3, Y(t)); c.lineTo(X(cx) + 3, Y(t)); c.stroke(); g.text(String(t).replace('-', '−'), [cx, t], { c: col, o, size: 11, dx: -8, align: 'right' }); }); },
    /** Grid lines moved by a matrix [a, b, c, d] with rows (a b), (c d). */
    grid(m = [1, 0, 0, 1], { n = 8, c: col = 'blue', o = 0.35, w = 1 } = {}) { const f = (x, y) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y]; for (let i = -n; i <= n; i++) { g.line([f(i, -n), f(i, n)], { c: col, o: i ? o : o * 2, w }); g.line([f(-n, i), f(n, i)], { c: col, o: i ? o : o * 2, w }); } },
    /** Plain words. dx and dy nudge it in pixels. align: left, center or right. */
    text(s, p, { size = 14, dx = 0, dy = 0, align = 'center', bold, mono, ...o } = {}) { if ((o.o ?? 1) <= 0) return; if (!mono) s = quotes(String(s)); pen(o); c.font = `${bold ? 700 : 400} ${size}px ${mono ? 'ui-monospace, Menlo, monospace' : 'KaTeX_Main, serif'}`; c.textAlign = align; c.textBaseline = 'middle'; const lines = String(s).split('\n'); lines.forEach((t, i) => c.fillText(t, X(p[0]) + dx, Y(p[1]) + dy + (i - (lines.length - 1) / 2) * size * 1.3)); },
    /** Typeset maths: g.tex('\\frac{dy}{dx}', [x, y]). */
    tex(s, p, { size = 16, dx = 0, dy = 0, align = 'center', c: col, o = 1 } = {}) { layer.put(used++, s, X(p[0]) + dx, Y(p[1]) + dy, { size, align, colour: colour(col), o: clamp(o) }); },
    /** Values as bars standing side by side: bars([3, 1, 4], {x, w, scale}). */
    bars(vals, { x = 0, w = 1, gap = 0.12, y = 0, scale = 1, ...o } = {}) { vals.forEach((v, i) => v && g.rect(x + i * w + (gap * w) / 2, y, w * (1 - gap), v * scale, { w: 0, fill: 0.85, ...o, ...(o.each?.(i) ?? {}) })); },
    /** A row of labelled cells, for arrays, blocks and packets. */
    cells(items, p, { w = 1, t = 1, size = 14, each, ...o } = {}) { items.forEach((s, i) => { const e = { ...o, ...(each?.(i) ?? {}) }, q = [p[0] + i * w, p[1]]; g.rect(q[0], q[1], w, t, { w: 1.5, fill: 0.16, ...e }); if (s !== '' && s !== null) g.text(s, [q[0] + w / 2, q[1] + t / 2], { size, o: e.o, c: e.textc ?? 'ink' }); }); },
    /** A graph node: a disc with a name in it. */
    node(name, p, { r = 13, c: col = 'soft', o = 1, size = 13, fill = true } = {}) { if (o <= 0) return; pen({ c: 'back', o }); c.beginPath(); c.arc(...P(p), r, 0, 7); c.fill(); pen({ c: col, o, w: 2 }); c.beginPath(); c.arc(...P(p), r, 0, 7); if (fill) c.fill(); c.stroke(); g.text(name, p, { size, o, c: fill ? 'back' : 'ink', bold: true }); },
    begin() { box = [0, 0, W, H]; used = 0; c.globalAlpha = 1; c.setLineDash([]); c.fillStyle = INK.back; c.fillRect(0, 0, W, H); c.lineCap = c.lineJoin = 'round'; }, end: () => layer.trim(used),
  };
  return g;
}
export const wait = (say) => Math.max(3.4, 1.4 + say.replace(/\$[^$]*\$/g, 'xxxx').length / 15);

/** Mounts a lesson in root. Returns a function that stops it. */
export function mount(root, lesson, { done, write } = {}) {
  const canvas = h('canvas', { class: 'scene', role: 'img', 'aria-label': lesson.title }), over = h('div', { class: 'over', 'aria-hidden': 'true' }), box = h('div', { class: 'stagebox' }, canvas, over), c = canvas.getContext('2d');
  const labels = []; let scale = 1;
  const layer = {
    put(i, s, x, y, { size, align, colour: col, o }) {
      const l = (labels[i] ??= { el: over.appendChild(h('span')), s: null }); if (l.s !== s) { l.s = s; l.el.replaceChildren(...tex(`$${s}$`)); }
      l.el.style.cssText = `display:${o ? 'block' : 'none'};opacity:${o};color:${col};font-size:${size * scale}px;left:${x * scale}px;top:${y * scale}px;transform:translate(${{ left: '0', center: '-50%', right: '-100%' }[align]},-50%)`;
    }, trim(n) { for (let i = n; i < labels.length; i++) labels[i].el.style.display = 'none'; },
  };
  const g = painter(c, layer), v = Object.fromEntries((lesson.controls ?? []).map((k) => [k.id, k.value])); Object.assign(v, structuredClone(lesson.state ?? {}), lesson.orbit ? { turn: 0, tilt: 0 } : null);
  const spans = lesson.beats.map((b) => b.secs ?? wait(b.say)), total = spans.reduce((a, b) => a + b, 0), starts = spans.map((_, i) => spans.slice(0, i).reduce((a, b) => a + b, 0)), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let now = 0, playing = !still, raf = 0, last = 0, beat = -1, free = false;
  const say = h('p', { class: 'say', 'aria-live': 'polite' }), bar = h('input', { type: 'range', id: 'lesson-time', min: 0, max: total, step: 0.05, value: 0, 'aria-label': 'Place in the lesson', oninput: () => { pause(); seek(Number(bar.value)); } });
  const face = (el, name, label) => { if (el.title === label) return; el.title = label; el.setAttribute('aria-label', label); el.replaceChildren(icon(name)); }, button = (name, label, onclick) => { const el = h('button', { type: 'button', onclick }); face(el, name, label); return el; }, toggle = button('pause', 'Pause', () => (playing ? pause() : play())), back = button('prev', 'Previous', () => { const i = Math.max(0, now - starts[beat] > 1 && playing ? beat : beat - 1); seek(playing ? starts[i] : endOf(i)); }), on = button('next', 'Next', () => { if (beat === spans.length - 1) { seek(total); return; } seek(playing ? starts[beat + 1] : endOf(beat + 1)); });
  const hands = h('div', { class: 'hands', hidden: true });
  for (const k of lesson.controls ?? []) { const out = h('output'), show = () => { out.textContent = k.format ? k.format(v[k.id]) : String(v[k.id]).replace('-', '−'); }, input = h('input', { type: 'range', id: `lesson-${k.id}`, min: k.min, max: k.max, step: k.step ?? 0.01, value: k.value, oninput: () => { v[k.id] = Number(input.value); show(); paint(); } }); show(); hands.append(h('label', null, h('span', null, tex(k.label)), input, out)); }
  const at = (i) => { const t = now - starts[i]; return ease(clamp(t / Math.min(spans[i] * 0.72, lesson.beats[i].move ?? 3))); };
  // A lesson with orbit can be turned at any moment, by dragging or with the arrow keys. orbit may limit the tilt: [down, up] in degrees.
  const [low, high] = Array.isArray(lesson.orbit) ? lesson.orbit : [-20, 45], level = lesson.orbit ? h('button', { type: 'button', class: 'level', disabled: true, onclick: () => orbit(0, 0) }, 'Drag to turn') : null;
  function orbit(turn, tilt) { v.turn = ((turn + 540) % 360) - 180; v.tilt = clamp(tilt, low, high); level.disabled = !v.turn && !v.tilt; level.textContent = level.disabled ? 'Drag to turn' : 'Turn back'; if (!playing) later(); }
  let due = 0; const later = () => { due ||= requestAnimationFrame(() => { due = 0; paint(); }); };
  // A step with nothing in space (v.solid is false after it is drawn) offers no turning.
  let solid = null; const offer = () => { const yes = v.solid !== false; if (yes === solid) return; solid = yes; box.classList.toggle('orbit', yes); level.style.visibility = yes ? '' : 'hidden'; canvas.tabIndex = yes ? 0 : -1; canvas.setAttribute('aria-label', yes ? `${lesson.title}. The arrow keys turn it.` : lesson.title); };
  if (lesson.orbit) { canvas.onkeydown = (e) => { if (!solid) return; const d = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (!d || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); orbit(v.turn + d[0], v.tilt + d[1]); }; }
  // Just short of the end of a beat, so its own words are still showing.
  const endOf = (i) => (i === spans.length - 1 ? total : starts[i] + spans[i] - 0.02);
  let size = 0;
  function paint() {
    const w = canvas.clientWidth; if (!w) return; const d = Math.min(3, devicePixelRatio || 1);
    if (size !== w * d) { size = w * d; canvas.width = Math.round(w * d); canvas.height = Math.round((w * d * H) / W); scale = w / W; }
    c.setTransform((w * d) / W, 0, 0, (w * d) / W, 0, 0); g.begin(); if (lesson.view) g.view(lesson.view, lesson.stretch); lesson.draw(g, at, v); if (lesson.orbit) offer(); if (free && lesson.drag) g.view(lesson.view, lesson.stretch); if (free) for (const k of lesson.drag ?? []) g.dot(k.at(v), { c: 'ink', r: 9, ring: true }); g.end();
  }
  function seek(t) {
    now = clamp(t, 0, total); let i = starts.findLastIndex((x) => x <= now + 1e-6); if (i !== beat) { beat = i; say.replaceChildren(...tex(lesson.beats[i].say)); }
    bar.value = now; bar.style.setProperty('--at', `${(now / total) * 100}%`); back.disabled = i === 0; const end = now >= total - 0.01; if (end && !free) { free = true; hands.hidden = !(lesson.controls ?? []).length; if (hands.hidden === false || lesson.drag) box.classList.add('live'); done?.(); }
    if (end) { playing = false; face(toggle, 'replay', 'Replay'); } on.disabled = end; paint();
  }
  const tick = (t) => { if (!root.isConnected) return stop(); if (playing) { seek(now + Math.min(0.1, (t - (last || t)) / 1000) * pace()); last = t; raf = requestAnimationFrame(tick); } };
  function play() { if (now >= total - 0.01) seek(0); playing = true; last = 0; face(toggle, 'pause', 'Pause'); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
  function pause() { playing = false; cancelAnimationFrame(raf); if (now >= total - 0.01) face(toggle, 'replay', 'Replay'); else face(toggle, 'play', 'Play'); }
  let held = null, spin = null; const point = (e) => { const r = canvas.getBoundingClientRect(); g.begin(); if (lesson.view) g.view(lesson.view, lesson.stretch); const px = ((e.clientX - r.left) * W) / r.width, py = ((e.clientY - r.top) * H) / r.height; return { world: [(px - g.X(0)) / (g.X(1) - g.X(0)), (py - g.Y(0)) / (g.Y(1) - g.Y(0))], px, py }; };
  canvas.onpointerdown = (e) => { if (!free || !lesson.drag) return turning(e); const { px, py } = point(e), near = lesson.drag.map((k) => { const p = k.at(v); return [Math.hypot(g.X(p[0]) - px, g.Y(p[1]) - py), k]; }).sort((a, b) => a[0] - b[0])[0]; paint(); if (near[0] < 60) { held = near[1]; canvas.setPointerCapture(e.pointerId); } else turning(e); };
  const turning = (e) => { if (!lesson.orbit || !solid || spin || e.button) return; spin = { id: e.pointerId, x: e.clientX, y: e.clientY, turn: v.turn, tilt: v.tilt }; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = (e) => { if (spin?.id === e.pointerId) { const k = 200 / canvas.clientWidth; orbit(spin.turn + (e.clientX - spin.x) * k, spin.tilt + (e.clientY - spin.y) * k); } if (!held) return; held.set(v, point(e).world); paint(); }; canvas.onpointerup = canvas.onpointercancel = () => { held = spin = null; };
  const hide = () => document.hidden && playing && pause(); document.addEventListener('visibilitychange', hide);
  const sizes = new ResizeObserver(paint); sizes.observe(canvas);
  function stop() { playing = false; cancelAnimationFrame(raf); cancelAnimationFrame(due); sizes.disconnect(); document.removeEventListener('visibilitychange', hide); }
  root.append(box, h('div', { class: 'talk' }, say, h('div', { class: 'time' }, bar, pacer()), h('div', { class: 'play' }, back, toggle, on, level, write ? h('button', { type: 'button', class: 'mark-up', title: 'Write on it', 'aria-label': 'Write on it', onclick: () => { pause(); write(); } }, icon('pen')) : null), hands));
  seek(0); if (still) { seek(endOf(0)); pause(); } else play();
  Promise.all(['', '700 '].map((x) => document.fonts?.load(`${x}14px KaTeX_Main`))).then(() => root.isConnected && paint(), () => {});
  return { stop, play, pause: () => { if (playing) pause(); }, now: () => ({ beat, sliders: (lesson.controls ?? []).map((k) => [k.label, k.format ? k.format(v[k.id]) : String(v[k.id])]) }), seek: (i) => { pause(); seek(endOf(i)); }, count: spans.length };
}
