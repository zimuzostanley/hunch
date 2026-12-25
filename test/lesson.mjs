// node test/lesson.mjs <book>...   Runs every lesson with a stand-in canvas.
import katex from 'katex'; import { readdirSync } from 'node:fs';
globalThis.katex = katex; globalThis.document ??= {};
const { painter, W, H, ease, clamp } = await import('../site/lessons/stage.js');
const ids = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(new URL('../site/lessons/', import.meta.url)).filter((f) => f.endsWith('.js') && !['stage.js', 'space.js', 'index.js'].includes(f)).map((f) => f.slice(0, -3)); let failed = 0;
const texOk = (s) => { try { katex.renderToString(s, { throwOnError: true, strict: 'error' }); return null; } catch (e) { return e.message.slice(0, 110); } };
const wide = (s, size) => s.replace(/\\(frac|dfrac|tfrac)\{([^{}]*)\}\{([^{}]*)\}/g, (_, _f, a, b) => (a.length > b.length ? a : b)).replace(/\\begin\{.*?\}|\\end\{.*?\}/g, '').replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}^_\\& ]/g, '').length * size * 0.5;
/** Does the last step have a picture in space that the reader can turn? */
const turns = (L) => { if (!L.orbit) return false; const g = painter(new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 20 }) : () => {}), set: () => true }), { put() {}, trim() {} }), v = { ...structuredClone(L.state ?? {}), turn: 0, tilt: 0 }; g.begin(); if (L.view) g.view(L.view, L.stretch); L.draw(g, () => 1, v); return v.solid !== false; };
for (const id of ids) {
  const set = (await import(`../site/lessons/${id}.js`)).default, bad = new Map(), say = (n, x) => { const k = `ch${n}: ${x}`; bad.set(k, (bad.get(k) ?? 0) + 1); };
  for (const [n, L] of Object.entries(set)) {
    if (!L.title || L.title.length > 60) say(n, 'title missing or over 60 characters'); if (!(L.beats?.length >= 4 && L.beats.length <= 9)) say(n, 'needs 4 to 9 beats'); if (!L.controls?.length && !L.drag?.length && !turns(L)) say(n, 'nothing to touch at the end');
    L.beats.forEach((b, i) => { if (b.say.length > 230) say(n, `beat ${i} is ${b.say.length} characters`); if (/—|!(?!\$)/.test(b.say.replace(/\$[^$]*\$/g, ''))) say(n, `beat ${i} has an em dash or exclamation mark`); const p = b.say.split('$'); if (p.length % 2 === 0) say(n, `beat ${i}: odd dollar signs`); p.forEach((x, j) => { if (j % 2) { const e = texOk(x); if (e) say(n, `beat ${i} TeX ${e}`); } }); });
    let calls = [], words = [];
    const num = (where, a) => a.forEach((x) => { if (typeof x === 'number' && !Number.isFinite(x)) say(n, `${where} got ${x}`); });
    const ctx = new Proxy({ globalAlpha: 1, font: '', textAlign: 'center' }, { get: (o, k) => (k in o ? o[k] : (...a) => { if (['moveTo', 'lineTo', 'arc', 'rect', 'fillText'].includes(k)) num(k, a); calls.push(k + a.map((x) => (typeof x === 'number' ? x.toFixed(1) : x)).join()); if (k === 'fillText' && o.globalAlpha > 0.35) { const size = Number(o.font.match(/([\d.]+)px/)[1]), w = a[0].length * size * (/mono/.test(o.font) ? 0.6 : 0.52); words.push({ s: a[0], x: a[1] - { left: 0, start: 0, center: w / 2, right: w }[o.textAlign], y: a[2] - size / 2, w, t: size, size }); } }), set: (o, k, v) => { o[k] = v; if (k === 'globalAlpha' || k === 'fillStyle') calls.push(`${k}${typeof v === 'number' ? v.toFixed(2) : v}`); return true; } });
    const layer = { put(i, s, x, y, { size, align, o }) { num('tex', [x, y, o]); calls.push(`tex${s}${x.toFixed(1)}${y.toFixed(1)}${o.toFixed(2)}`); const e = texOk(s); if (e) say(n, `TeX ${e}: ${s.slice(0, 50)}`); if (o > 0.35) { const w = wide(s, size); words.push({ s, x: x - { left: 0, center: w / 2, right: w }[align], y: y - size / 2, w, t: size, size }); } }, trim() {} };
    const g = painter(ctx, layer), base = () => Object.assign(Object.fromEntries((L.controls ?? []).map((k) => [k.id, k.value])), structuredClone(L.state ?? {}));
    const shot = (beat, t, v, where, strict) => { calls = []; words = []; g.begin(); if (L.view) g.view(L.view, L.stretch); try { L.draw(g, (i) => { if (!(i >= 0 && i < L.beats.length)) say(n, `at(${i}) but there are ${L.beats.length} beats`); return i < beat ? 1 : i > beat ? 0 : ease(clamp(t)); }, v); } catch (e) { say(n, `threw at ${where}: ${e.message}`); }
      if (strict) { for (const a of words) { if (a.size < 10.5) say(n, `text under 11 px: ${a.s}`); if (a.x < 1 || a.x + a.w > W - 1 || a.y < 1 || a.y + a.t > H - 1) say(n, `off the stage at ${where}: ${a.s.slice(0, 40)}`); } for (let i = 0; i < words.length; i++) for (let j = 0; j < i; j++) { const [a, b] = [words[i], words[j]], ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), oy = Math.min(a.y + a.t, b.y + b.t) - Math.max(a.y, b.y); if (ox > 4 && oy > 4) say(n, `labels collide at ${where}: "${a.s.slice(0, 24)}" and "${b.s.slice(0, 24)}"`); } } return calls.join('|'); };
    let was = shot(0, 0, base(), 'the start');
    L.beats.forEach((_, i) => { const seen = new Set([was]); for (const t of [0.2, 0.4, 0.6, 0.8, 1]) { was = shot(i, t, base(), `beat ${i}`, t === 1); seen.add(was); } if (seen.size < 3) say(n, `beat ${i}: nothing moves`); });
    const end = L.beats.length - 1; for (const k of L.controls ?? []) { const seen = new Set(); for (const f of [0, 0.25, 0.5, 0.75, 1]) { const s = k.step ?? 0.01, val = Math.min(k.max, k.min + Math.round(((k.max - k.min) * f) / s) * s); seen.add(shot(end, 1, { ...base(), [k.id]: val }, `${k.id}=${val}`, false)); } if (seen.size < 2) say(n, `slider ${k.id} does nothing`); }
    for (const k of L.drag ?? []) for (const p of [[0, 0], [1, 1], [-2, 1.5], [3, -2], [40, 40]]) { const v = base(); k.set(v, p); shot(end, 1, v, `drag ${p}`, false); const q = k.at(v); num('drag', q); }
  }
  console.log(`${id}: ${Object.keys(set).length} lessons`); for (const [k, c] of bad) console.log(`  FAIL ${k}${c > 1 ? ` (${c} times)` : ''}`); if (bad.size) failed = 1;
}
process.exitCode = failed;
