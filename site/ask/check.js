// Looks at a picture an AI has made before anyone sees it: runs it at many moments and with everything moved, and says what is wrong in words the AI can act on.
import { painter, INK, W, H, ease, clamp, mix, during } from '../lessons/stage.js';
import { space } from '../lessons/space.js';

/** Runs the code and hands back the picture. Only ever called where the code can do no harm. */
export function built(code) {
  const L = new Function('clamp', 'mix', 'during', 'ease', 'space', `'use strict';\n${code}`)(clamp, mix, during, ease, space);
  if (!L || typeof L.draw !== 'function' || !Array.isArray(L.beats)) throw new Error('the code has to return an object with beats and a draw function');
  return L;
}

const wide = (s, size) => s.replace(/\\(frac|dfrac|tfrac)\{([^{}]*)\}\{([^{}]*)\}/g, (_, _f, a, b) => (a.length > b.length ? a : b)).replace(/\\begin\{.*?\}|\\end\{.*?\}/g, '').replace(/\\(?:text|mathrm|operatorname|mathbf)\{([^{}]*)\}/g, '$1').replace(/\\[,;:! ]/g, '').replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}^_\\& ]/g, '').length * size * 0.5;

const rgb = (c) => { const m = /^#(..)(..)(..)/.exec(c); return m ? m.slice(1).map((x) => parseInt(x, 16)) : (String(c).match(/[\d.]+/g) ?? [128, 128, 128]).slice(0, 3).map(Number); };
const over = (a, b, o) => a.map((x, i) => x * o + b[i] * (1 - o));
const light = (c) => c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
/** How well one colour stands out from another: 1 not at all, 21 black on white. */
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const within = (p, [x, y]) => { let yes = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) yes = !yes; return yes; };

/** Every fault found, as { text, grave }. A grave one means the picture doesn't work; the others only that it isn't good enough yet. */
export function faults(L, katex) {
  const bad = new Map(), say = (text, grave = false) => bad.set(text, { text, grave: grave || !!bad.get(text)?.grave }), short = (s) => String(s).slice(0, 30);
  const tex = (s, where) => { try { katex.renderToString(s, { throwOnError: true, strict: false }); } catch (e) { say(`${where}: bad LaTeX "${short(s)}" (${String(e.message).slice(0, 80)})`); } };
  const n = L.beats.length;
  if (!L.title || L.title.length > 60) say('the title is missing or over 60 characters');
  if (n < 2 || n > 7) say(`there are ${n} steps; 3 to 5 are wanted`);
  if (!L.controls?.length && !L.drag?.length && !L.orbit) say('there is nothing to touch: add a slider or something to drag');
  L.beats.forEach((b, i) => { const s = b?.say; if (typeof s !== 'string') return say(`step ${i} has no words`, true); if (s.length > 210) say(`step ${i} says ${s.length} characters; at most 170`); const p = s.split('$'); if (p.length % 2 === 0) say(`step ${i} has an odd number of dollar signs`); p.forEach((x, j) => j % 2 && tex(x, `step ${i}`)); });
  let calls = [], words = [], shapes = [], path = [], ink = null, shots = 0; const t0 = performance.now();
  const seen = (x, y) => { if (!ink) return; ink[0] = Math.min(ink[0], x); ink[1] = Math.max(ink[1], x); ink[2] = Math.min(ink[2], y); ink[3] = Math.max(ink[3], y); };
  const ctx = new Proxy({ globalAlpha: 1, font: '', textAlign: 'center' }, { get: (o, k) => (k in o ? o[k] : (...a) => {
    if (k === 'measureText') return { width: 20 };
    if (['moveTo', 'lineTo', 'arc', 'rect', 'fillText'].includes(k)) { const nums = a.filter((x) => typeof x === 'number'); if (nums.some((x) => !Number.isFinite(x))) say('something is drawn at a place that is not a number (NaN or Infinity)', true); if (k !== 'fillText' && k !== 'rect' && o.globalAlpha > 0.12) seen(a[0], a[1]); }
    if (k === 'beginPath') path = []; else if (k === 'moveTo' || k === 'lineTo') path.push([a[0], a[1]]); else if (k === 'arc') path = Array.from({ length: 12 }, (_, i) => [a[0] + a[2] * Math.cos((i * Math.PI) / 6), a[1] + a[2] * Math.sin((i * Math.PI) / 6)]); else if (k === 'fill' && path.length > 2 && o.globalAlpha > 0.02) shapes.push({ path, c: rgb(o.fillStyle), o: o.globalAlpha });
    calls.push(k + a.map((x) => (typeof x === 'number' ? x.toFixed(1) : x)).join());
    if (k === 'fillText' && o.globalAlpha > 0.35) { const size = Number(o.font.match(/([\d.]+)px/)[1]), w = a[0].length * size * 0.5; words.push({ s: a[0], x: a[1] - { left: 0, center: w / 2, right: w }[o.textAlign], y: a[2] - size / 2, w, t: size, c: rgb(o.fillStyle), o: o.globalAlpha, under: shapes.length }); }
  }), set: (o, k, v) => { if (k === 'globalAlpha' && !Number.isFinite(v)) { say('an opacity (o or fill) is not a number'); return true; } o[k] = v; if (k === 'globalAlpha' || k === 'fillStyle') calls.push(`${k}${v}`); return true; } });
  const layer = { put(_, s, x, y, { size, align, o, colour }) { if (![x, y, o].every(Number.isFinite)) say(`the label "${short(s)}" is at a place that is not a number`, true); calls.push(`tex${s}${x.toFixed(1)}${y.toFixed(1)}${o.toFixed(2)}`); if (o > 0) tex(s, 'a label'); if (o > 0.35) { const w = wide(s, size); words.push({ s, x: x - { left: 0, center: w / 2, right: w }[align], y: y - size / 2, w, t: size, c: rgb(colour), o, under: Infinity }); } }, trim() {} };
  const g = painter(ctx, layer), base = () => ({ ...Object.fromEntries((L.controls ?? []).map((k) => [k.id, k.value])), ...structuredClone(L.state ?? {}), ...(L.orbit ? { turn: 0, tilt: 0 } : {}) });
  const shot = (beat, t, v, where, strict) => {
    shots++; calls = []; words = []; shapes = []; g.begin(); if (L.view) g.view(L.view, L.stretch);
    try { L.draw(g, (i) => { if (!(i >= 0 && i < n)) say(`at(${i}) is used, but there are only steps 0 to ${n - 1}`); return i < beat ? 1 : i > beat ? 0 : ease(clamp(t)); }, v); } catch (e) { say(`draw failed at ${where}: ${e.message}`, true); return ''; }
    if (strict) {
      for (const a of words) { if (a.t < 10.5) say(`the text "${short(a.s)}" is too small; use 12 or more`); if (a.x < 0 || a.x + a.w > W || a.y < 0 || a.y + a.t > H) say(`"${short(a.s)}" runs off the stage at ${where}`); }
      for (const a of words) { if (!a.s.trim()) continue;
        // Its letters are looked at in three places, against everything drawn below them; what is drawn later may cover them.
        const bad = [0.2, 0.5, 0.8].filter((f) => { const p = [a.x + a.w * f, a.y + a.t / 2]; let back = rgb(INK.back), top = null; shapes.forEach((s, i) => { if (!within(s.path, p)) return; if (i >= a.under) top ??= a.c; back = over(s.c, back, s.o); if (top) top = over(s.c, top, s.o); }); return contrast(top ?? a.c, back) < 1.9; });
        if (bad.length > 1) say(`"${short(a.s)}" can't be read against what is drawn there, at ${where}`);
      }
      for (let i = 0; i < words.length; i++) for (let j = 0; j < i; j++) { const [a, b] = [words[i], words[j]], ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.t, b.y + b.t) - Math.max(a.y, b.y); if (ox > 2 && oy > 1.5) say(`"${short(a.s)}" and "${short(b.s)}" are on top of each other at ${where}`); }
    }
    return calls.join('|');
  };
  let was = shot(0, 0, base(), 'the start');
  L.beats.forEach((_, i) => { const all = new Set([was]); for (const t of [0.25, 0.5, 0.75, 1]) { was = shot(i, t, base(), `the end of step ${i}`, t === 1); all.add(was); } if (all.size < 3 && !(i === n - 1 && (L.controls?.length || L.drag?.length || L.orbit))) say(`nothing moves in step ${i}`); });
  ink = [W, 0, H, 0]; const end = n - 1, still = shot(end, 1, base(), 'the end'); if (ink[1] - ink[0] < 0.5 * W && ink[3] - ink[2] < 0.5 * H) say('the drawing is small: make it fill the stage'); ink = null;
  for (const k of L.controls ?? []) { const all = new Set(); if (k.label?.split('$').length % 2 === 0) say(`the label of slider ${k.id} has an odd number of dollar signs`); for (const f of [0, 0.25, 0.5, 0.75, 1]) { const s = k.step ?? 0.01, x = Math.min(k.max, k.min + Math.round(((k.max - k.min) * f) / s) * s); all.add(shot(end, 1, { ...base(), [k.id]: x }, `the end, with ${k.id} at ${Number(x.toFixed(3))}`, true)); } if (all.size < 2) say(`slider ${k.id} changes nothing`); }
  const [l, r, b, t] = L.view ?? [0, W, H, 0];
  (L.drag ?? []).forEach((k, i) => { let moved = false; for (const p of [[0.15, 0.2], [0.85, 0.2], [0.5, 0.5], [0.15, 0.85], [0.85, 0.85]]) { const v = base(), q = [l + (r - l) * p[0], b + (t - b) * p[1]]; try { k.set(v, q); const at = k.at(v); if (!at?.every(Number.isFinite)) say(`handle ${i} ends up nowhere when it is dragged`, true); } catch (e) { say(`dragging handle ${i} failed: ${e.message}`, true); } if (shot(end, 1, v, `the end, with handle ${i} dragged to (${q.map((x) => x.toFixed(1)).join(', ')})`, true) !== still) moved = true; } if (!moved) say(`dragging handle ${i} changes nothing`); });
  if (L.orbit) for (const [turn, tilt] of [[60, 0], [-120, 25], [170, -15]]) shot(end, 1, { ...base(), turn, tilt }, 'the end, turned');
  if ((performance.now() - t0) / shots > 25) say(`drawing it once takes ${Math.round((performance.now() - t0) / shots)} ms; keep it under 10, with fewer points`);
  return [...bad.values()];
}

/** The same from the code: what is wrong with it, or an empty list. */
export function look(code, katex) {
  try { return faults(built(code), katex); } catch (e) { return [{ text: `the code doesn't run: ${e.message}`, grave: true }]; }
}
