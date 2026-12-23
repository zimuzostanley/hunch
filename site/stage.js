// The three boards. Each gives back {el, under, value(), hint(), reveal(given)}
// and calls changed() when there's an answer to check.
import { I, apply, during, fmt, moves, pc, skills, solve, times, towards } from './core.js';

export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === false) continue;
    if (k.startsWith('on')) el[k] = v;
    else if (k === 'html') el.innerHTML = v; // only ever our own drawings
    else if (k in el && k !== 'style' && k !== 'list') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const C = { grid: 'rgba(255,255,255,.1)', axis: 'rgba(255,255,255,.34)', moved: 'rgba(116,227,168,.3)', chalk: '#f3f8f6', dim: 'rgba(243,248,246,.45)', yours: '#ffd04a', truth: '#74e3a8', off: 'rgba(255,255,255,.17)' };

function surface(draw, label) {
  const el = h('canvas', { role: 'img', 'aria-label': label }), g = el.getContext('2d');
  let raf = 0;
  const paint = () => {
    const w = el.clientWidth, ht = el.clientHeight, d = devicePixelRatio || 1;
    if (!w) return;
    if (el.width !== Math.round(w * d) || el.height !== Math.round(ht * d)) { el.width = Math.round(w * d); el.height = Math.round(ht * d); }
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, w, ht);
    draw(g, w, ht);
  };
  const sizes = new ResizeObserver(paint);
  sizes.observe(el);
  const play = (ms, step) => new Promise((done) => {
    cancelAnimationFrame(raf);
    if (still()) { step(1); paint(); return done(); }
    const t0 = performance.now();
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - t0) / ms));
      step(t); paint();
      if (t < 1 && el.isConnected) raf = requestAnimationFrame(tick); else done();
    };
    raf = requestAnimationFrame(tick);
  });
  return { el, paint, play };
}

// ---------- Arithmetic
const tile = (x, y, w, ht, off, label, size = 17, top) => `<rect x="${x + 1.5}" y="${y + 1.5}" width="${Math.max(1, w - 3)}" height="${ht - 3}" rx="3" fill="${off ? 'none' : C.truth}" stroke="${off ? C.dim : C.truth}" ${off ? 'stroke-dasharray="4 4"' : ''}/><text x="${x + w / 2}" y="${y + ht / 2 + size / 3}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${off ? C.chalk : '#0b2d2c'}">${label}</text>${top ? `<text x="${x + w / 2}" y="${y - 7}" text-anchor="middle" font-size="14" fill="${C.chalk}">${top}</text>` : ''}`;
function picture(fig) {
  const W = 360, side = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="15" fill="${C.chalk}">${s}</text>`;
  if (fig.bar) {
    const all = fig.bar.reduce((n, b) => n + b.v, 0);
    let x = 0;
    return `<svg viewBox="0 0 ${W} 84" aria-hidden="true">${fig.bar.map((b) => { const w = (b.v / all) * W, out = tile(x, 24, w, 58, b.off, b.label, w < 34 ? 12 : 17, b.top ?? (w > 26 ? fig.each : '')); x += w; return out; }).join('')}</svg>`;
  }
  if (fig.square) {
    const { m, k } = fig.square, s = 132, c = 26;
    return `<svg viewBox="0 0 ${W} 160" aria-hidden="true"><path d="M116 22h${s}v${s - c}h-${c}v${c}h-${s - c}z" fill="${C.truth}"/>${tile(116 + s - c, 22 + s - c, c, c, true, k * k, 13)}<text x="172" y="92" text-anchor="middle" font-size="20" font-weight="700" fill="#0b2d2c">${fmt(m * m - k * k)}</text>${side(182, 14, m)}${side(100, 94, m)}</svg>`;
  }
  const { cols, rows, off = [], extra } = fig.area, wide = cols.reduce((a, b) => a + b, 0), high = rows.reduce((a, b) => a + b, 0);
  // Not to scale once a strip would be too thin to read.
  const share = (list, total, size, least) => { const raw = list.map((v) => Math.max(least, (v / total) * size)), sum = raw.reduce((a, b) => a + b, 0); return raw.map((v) => (v / sum) * size); };
  const room = extra ? 250 : 290, ws = share(cols, wide, room, 58), hs = share(rows, high, 116, 34);
  let y = 22, out = '', x = 44;
  cols.forEach((v, i) => { out += side(x + ws[i] / 2, 14, v); x += ws[i]; });
  rows.forEach((r, j) => {
    x = 44; out += side(22, y + hs[j] / 2 + 5, r);
    cols.forEach((v, i) => { out += tile(x, y, ws[i], hs[j], off.includes(j), fmt(v * r), 18); x += ws[i]; });
    y += hs[j];
  });
  if (extra) out += tile(306, 94, 44, 44, false, extra, 16);
  return `<svg viewBox="0 0 ${W} 142" aria-hidden="true">${out}</svg>`;
}
const triangle = ({ o, h: hyp, a, ang, deg }) => {
  // Drawn at its real angle.
  const r = (deg * Math.PI) / 180, w = Math.min(190, 108 / Math.tan(r)), ht = w * Math.tan(r), x = 150 - w / 2, y = 124, X = x + w, m = Math.min(34, w * 0.4);
  const t = (tx, ty, s, end = 'middle', size = 18) => `<text x="${tx}" y="${ty}" text-anchor="${end}" font-size="${s === '?' ? 24 : size}" font-weight="700" fill="${s === '?' ? C.yours : C.chalk}">${s}</text>`;
  return `<svg viewBox="0 0 300 150" aria-hidden="true"><path d="M${x} ${y}H${X}V${y - ht}Z" fill="rgba(243,248,246,.08)" stroke="${C.chalk}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${X - 10} ${y}v-10h10" fill="none" stroke="${C.dim}" stroke-width="1.5"/><path d="M${x + m} ${y}A${m} ${m} 0 0 0 ${x + m * Math.cos(r)} ${y - m * Math.sin(r)}" fill="none" stroke="${C.dim}" stroke-width="1.5"/>${t(x - 8, y + 4, ang, 'end', 15)}${t(X + 12, y - ht / 2 + 7, o, 'start')}${t(x + w / 2 - 12, y - ht / 2 - 4, hyp, 'end')}${t(x + w / 2, 147, a)}</svg>`;
};
export function sumBoard(q, { changed, check }) {
  const a = solve(q), word = skills[q.skill].kind === 'word', unit = a.unit ? ` ${a.unit}` : '';
  const draw = (svg) => h('div', { class: 'draw', html: svg });
  const input = h('input', { id: 'answer', inputMode: matchMedia('(pointer: coarse)').matches ? 'none' : 'numeric', autocomplete: 'off', maxLength: 7, 'aria-label': `${a.ask}. Your answer` });
  const value = () => { const s = input.value.replace(/[,\s]/g, ''); return /^-?\d*\.?\d+$/.test(s) ? Number(s) : null; };
  input.oninput = () => { input.value = input.value.replace(/[^\d.,-]/g, ''); changed(value() !== null); };
  const el = h('div', { class: `stage sum ${word ? 'word' : ''}` }, word ? null : h('div', { class: 'sum-ask' }, a.ask), a.tri ? draw(triangle(a.tri)) : null, h('label', { class: 'typed' }, input, unit ? h('span', null, unit.trim()) : null));
  const key = (label, act, props) => h('button', { type: 'button', onpointerdown: (e) => e.preventDefault(), onclick: act, ...props }, label);
  const type = (s) => { if (input.value.length < 7) { input.value += s; input.oninput(); } };
  const under = h('div', { class: 'keys' }, ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => key(d, () => type(d))), key('⌫', () => { input.value = input.value.slice(0, -1); input.oninput(); }, { 'aria-label': 'Delete' }), key('0', () => type('0')), key('Check', check, { class: 'primary' }));
  return {
    el, under, value, focus: () => input.focus({ preventScroll: true }),
    reveal() {
      under.remove();
      el.classList.add('open');
      if (word) el.replaceChildren(...[h('div', { class: 'sum-ask' }, h('em', null, `${fmt(a.answer)}${unit}`)), a.tri ? draw(triangle(a.tri).replaceAll(C.yours, C.truth).replace('>?<', `>${fmt(a.answer)}<`)) : null].filter(Boolean));
      else el.replaceChildren(h('div', { class: 'sum-ask' }, `${a.ask} = `, h('em', null, fmt(a.answer))), draw(picture(a.fig)));
    },
  };
}

// ---------- Trigonometry: one arrow round a circle of radius 1
export function circleBoard(q, { changed }) {
  const a = solve(q), rad = (d) => (d * Math.PI) / 180;
  let at = 0, moved = false, open = false, grow = 0, hinted = false, free = false, size = 0;
  const board = surface((g, w) => {
    size = w;
    const R = w * 0.36, o = w / 2, X = (d, k = 1) => [o + R * k * Math.cos(rad(d)), o - R * k * Math.sin(rad(d))];
    const line = (p, z, c, wd, dash) => { g.beginPath(); g.moveTo(...p); g.lineTo(...z); g.strokeStyle = c; g.lineWidth = wd; g.setLineDash(dash ?? []); g.stroke(); g.setLineDash([]); };
    const word = (d, k, s, c, wt = 400) => { g.font = `${wt} ${w > 480 ? 16 : 14}px ${getComputedStyle(document.body).fontFamily}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, ...X(d, k)); };
    line([0, o], [w, o], C.axis, 1); line([o, 0], [o, w], C.axis, 1);
    g.beginPath(); g.arc(o, o, R, 0, 7); g.strokeStyle = C.dim; g.lineWidth = 2; g.stroke();
    if (open || hinted) for (let d = 0; d < 360; d += 15) if (d % 30 === 0 || d % 45 === 0) line(X(d, 0.97), X(d, 1.03), C.chalk, 1.5);
    if (hinted && !open) [0, 90, 180, 270].forEach((d) => word(d + (d % 180 ? 9 : 7), 1.15, `${d}°`, C.chalk));
    const arm = (d, c, wd) => { const p = X(d); line([o, o], p, c, wd); g.beginPath(); g.arc(...p, 9, 0, 7); g.fillStyle = c; g.fill(); };
    if (a.guide && (hinted || open)) { const v = a.guide.v * R; if (a.guide.fn === 'sin') line([o - R * 1.2, o - v], [o + R * 1.2, o - v], C.dim, 1.5, [5, 5]); else line([o + v, o - R * 1.2], [o + v, o + R * 1.2], C.dim, 1.5, [5, 5]); }
    if (!open || !free) arm(at, C.yours, 3.5);
    if (!open) { g.beginPath(); g.arc(...X(at), 17, 0, 7); g.strokeStyle = C.yours; g.globalAlpha = 0.5; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; }
    if (open) {
      a.targets.forEach((d) => { arm(d * grow, C.truth, 4); if (grow === 1 && !free) word(d, 1.24, `${d}°`, C.truth, 700); });
      if (!free) { g.beginPath(); g.arc(o, o, R * 0.2, 0, -rad(a.targets[0] * grow), true); g.strokeStyle = C.truth; g.lineWidth = 2; g.stroke(); }
      if (free) { // sine and cosine, live
        const p = X(at); line(p, [p[0], o], C.yours, 3); line([o, o], [p[0], o], C.truth, 3); arm(at, C.chalk, 3.5); word(at, 1.24, `${Math.round(at)}°`, C.chalk, 700);
        g.textAlign = 'left'; g.font = `600 ${w > 480 ? 17 : 14}px ${getComputedStyle(document.body).fontFamily}`;
        g.fillStyle = C.yours; g.fillText(`sin ${fmt(Math.sin(rad(at)))}`, 12, 20); g.fillStyle = C.truth; g.fillText(`cos ${fmt(Math.cos(rad(at)))}`, 12, 42);
      }
    }
  }, 'A circle with an arrow you can turn. Use the arrow keys');
  const el = h('div', { class: 'stage plane live', tabIndex: 0 }, board.el);
  const put = (d) => { if (open && grow < 1) return; at = ((Math.round(d) % 360) + 360) % 360; moved = true; if (open) free = true; else changed(true); board.paint(); };
  const from = (e) => { const b = board.el.getBoundingClientRect(); put((Math.atan2(b.top + size / 2 - e.clientY, e.clientX - b.left - size / 2) * 180) / Math.PI); };
  el.onpointerdown = (e) => { el.setPointerCapture(e.pointerId); from(e); };
  el.onpointermove = (e) => { if (el.hasPointerCapture(e.pointerId)) from(e); };
  el.onkeydown = (e) => { const d = { ArrowLeft: 5, ArrowUp: 5, ArrowRight: -5, ArrowDown: -5 }[e.key]; if (d) { e.preventDefault(); put(at + d); } };
  return { el, value: () => (moved ? at : null), hint() { hinted = true; board.paint(); }, async reveal() { open = true; await board.play(1100, (t) => { grow = ease(t); }); } };
}

// ---------- Proofs: choose a line
export function proofBoard(q, { changed }) {
  const a = solve(q);
  let picked = null;
  const list = a.opts ?? [...a.lines, 'Every line holds'];
  const buttons = list.map((s, i) => h('button', { type: 'button', class: `line ${a.lines && i === a.lines.length ? 'all' : ''}`, 'aria-pressed': 'false', onclick: () => { picked = i; buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); changed(true); } }, s));
  const el = h('div', { class: 'stage proof' }, (a.given ?? []).map((s) => h('p', null, s)), a.given ? h('p', { class: 'which' }, 'What comes next?') : null, buttons);
  return { el, value: () => picked, reveal() { buttons.forEach((b, i) => { b.disabled = true; if (i === a.right) b.classList.add('truth'); }); } };
}

// ---------- Matrices
const HALF = 5.6, half = (x) => Math.round(x * 2) / 2 || 0;
export function planeBoard(q, { changed }) {
  const a = solve(q), id = q.skill, area = id === 'area', eigen = id === 'eigen', R = 1.7, span = area ? 6.5 : HALF;
  const full = id === 'twice' ? times(moves[q.q].m, moves[q.p].m) : q.m;
  const at = (t) => (id !== 'twice' ? towards(full, t) : t < 0.5 ? during(q.p, t * 2) : times(during(q.q, t * 2 - 1), moves[q.p].m));
  let given = id === 'back' ? apply(full, q.v) : q.v; // white
  let guess = null, open = false, settled = false, basis = false, t = 0, truth = null, size = 0;
  if (eigen) { // start well away from both answers
    const far = (g) => Math.min(...a.lines.map(({ v }) => { const d = Math.abs(((g - Math.atan2(v[1], v[0])) * 180) / Math.PI) % 180; return Math.min(d, 180 - d); }));
    const g = Array.from({ length: 18 }, (_, i) => (i * Math.PI) / 18).sort((x, y) => far(y) - far(x))[0];
    guess = [R * Math.cos(g), R * Math.sin(g)];
  }
  const board = surface((g, w) => {
    size = w;
    const k = w / (2 * span), X = ([x, y]) => [w / 2 + x * k, w / 2 - y * k];
    const line = (p, r, c, wd, dash) => { g.beginPath(); g.moveTo(...X(p)); g.lineTo(...X(r)); g.strokeStyle = c; g.lineWidth = wd; g.setLineDash(dash ?? []); g.stroke(); g.setLineDash([]); };
    const lines = (m, c, ax, n) => { for (let i = -n; i <= n; i++) { line(apply(m, [i, -n]), apply(m, [i, n]), i ? c : ax, 1); line(apply(m, [-n, i]), apply(m, [n, i]), i ? c : ax, 1); } };
    const arrow = (v, c, wd = 3.5, from = [0, 0]) => {
      const [x0, y0] = X(from), [x, y] = X(v), L = Math.hypot(x - x0, y - y0);
      if (L < 3) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fillStyle = c; g.fill(); return; }
      const u = [(x - x0) / L, (y - y0) / L], s = Math.min(15, L * 0.6);
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x - u[0] * s * 0.8, y - u[1] * s * 0.8); g.strokeStyle = c; g.lineWidth = wd; g.stroke();
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - u[0] * s - u[1] * s * 0.45, y - u[1] * s + u[0] * s * 0.45); g.lineTo(x - u[0] * s + u[1] * s * 0.45, y - u[1] * s - u[0] * s * 0.45); g.fillStyle = c; g.fill();
    };
    const knob = (v, c) => { g.beginPath(); g.arc(...X(v), 9, 0, 7); g.fillStyle = c; g.fill(); g.beginPath(); g.arc(...X(v), 17, 0, 7); g.strokeStyle = c; g.globalAlpha = 0.5; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; };
    const word = (v, s, c) => { const [x, y] = X(v); g.font = `600 13px ${getComputedStyle(document.body).fontFamily}`; const tw = g.measureText(s).width; g.fillStyle = c; g.fillText(s, Math.min(w - tw - 6, Math.max(6, x + (v[0] < 0 ? -tw - 12 : 12))), Math.min(w - 8, Math.max(16, y + (v[1] < 0 ? 18 : -8)))); };
    lines(I, C.grid, C.axis, Math.ceil(span));
    const M = at(t);
    if (t > 0) lines(M, C.moved, C.moved, 12);
    if (basis) { // where the two unit steps land
      const n = id === 'twice' ? moves[q.p].m : full;
      if (id === 'twice') { arrow(apply(n, q.v), C.dim, 2.5); } else { arrow([n[0], n[2]], C.dim, 2.5); arrow([n[1], n[3]], C.dim, 2.5); if (!open) { word([n[0], n[2]], '(1, 0)', C.chalk); word([n[1], n[3]], '(0, 1)', C.chalk); } }
    }
    if (area) {
      const quad = (m, fill, c, dash) => { g.beginPath(); [[0, 0], [1, 0], [1, 1], [0, 1]].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...X(apply(m, p)))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } g.strokeStyle = c; g.lineWidth = 2.5; g.setLineDash(dash ?? []); g.stroke(); g.setLineDash([]); };
      if (open) quad(M, 'rgba(116,227,168,.4)', C.truth);
      quad(I, open ? null : 'rgba(243,248,246,.5)', C.chalk);
      if (guess !== null) { const s = Math.sqrt(guess); quad([s, 0, 0, s], null, C.yours, [6, 5]); }
      return;
    }
    if (eigen) {
      if (open) a.lines.forEach(({ v }) => line(v.map((x) => x * -12), v.map((x) => x * 12), C.truth, 1.5, [5, 6]));
      if (!open) { arrow(guess, C.yours); knob(guess, C.yours); return; }
      arrow(apply(M, given), C.truth, 4); arrow(given, C.chalk, 3.5); if (settled) knob(given, C.chalk);
      return;
    }
    if (open && guess) { if (Math.hypot(guess[0] - a.target[0], guess[1] - a.target[1]) > 0.55) line(guess, a.target, C.yours, 1.5, [4, 5]); }
    if (guess && (guess[0] || guess[1])) arrow(guess, C.yours);
    arrow(given, C.chalk);
    if (open) { arrow(truth, C.truth, 4); if (settled) knob(id === 'back' ? truth : given, id === 'back' ? C.truth : C.chalk); }
    else knob(guess ?? [0, 0], C.yours);
  }, area ? 'A unit square on a grid' : eigen ? 'A grid with an arrow you can turn. Use the arrow keys' : `A grid with an arrow to (${given?.map(fmt).join(', ')}). Use the arrow keys to move your answer`);
  const el = h('div', { class: `stage plane ${area ? '' : 'live'}`, tabIndex: area ? -1 : 0 }, board.el);
  const spot = (e) => { const b = board.el.getBoundingClientRect(), k = size / (2 * span); return [(e.clientX - b.left - size / 2) / k, (size / 2 - (e.clientY - b.top)) / k]; };
  const held = () => (!open ? guess ?? [0, 0] : id === 'back' ? truth : given);
  const put = (p) => {
    if (open && !settled) return;
    const v = eigen ? (() => { const n = Math.hypot(...p); return n < 0.05 ? held() : p.map((x) => (x / n) * R); })() : p.map((x) => Math.max(-5, Math.min(5, half(x))));
    if (!open) { guess = v; changed(true); }
    else if (id === 'back') { truth = v; given = apply(full, v); guess = null; }
    else { given = v; truth = eigen ? null : apply(full, v); guess = null; }
    board.paint();
  };
  let hold = null;
  if (!area) {
    el.onpointerdown = (e) => { const p = spot(e), w = held(); el.setPointerCapture(e.pointerId); const near = Math.hypot(p[0] - w[0], p[1] - w[1]) < (34 / size) * 2 * span; hold = near ? [w[0] - p[0], w[1] - p[1]] : [0, 0]; if (!near) put(p); };
    el.onpointermove = (e) => { if (hold) { const p = spot(e); put([p[0] + hold[0], p[1] + hold[1]]); } };
    el.onpointerup = el.onpointercancel = () => { hold = null; };
    el.onkeydown = (e) => {
      const d = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, 0.5], ArrowDown: [0, -0.5] }[e.key];
      if (!d) return;
      e.preventDefault();
      const w = held();
      if (eigen) { const g = Math.atan2(w[1], w[0]) + ((d[0] < 0 || d[1] > 0 ? 1 : -1) * Math.PI) / 60; put([Math.cos(g), Math.sin(g)]); } else put([w[0] + d[0], w[1] + d[1]]);
    };
  }
  let under = null;
  if (area) {
    const out = h('output', null, '?');
    const input = h('input', { type: 'range', id: 'area', min: 0, max: 10, step: 1, 'aria-label': 'Your guess for the area' });
    input.value = 1;
    input.oninput = () => { guess = Number(input.value); out.textContent = input.value; changed(true); board.paint(); };
    input.onpointerup = input.oninput;
    under = h('div', { class: 'slide' }, 'Area', input, out);
  }
  return {
    el, under, value: () => guess,
    hint() { basis = true; board.paint(); },
    async reveal() {
      open = true; basis = false;
      if (eigen) { given = guess ?? a.lines[0].v.map((x) => x * R); guess = null; }
      under?.querySelector('input').setAttribute('disabled', '');
      const back = id === 'back', step = (x) => { t = back ? 1 - ease(x) : ease(x); if (!eigen && !area) truth = apply(back ? times(at(t), I) : at(t), q.v); };
      step(0);
      await board.play(id === 'twice' ? 2400 : 1500, step);
      settled = true; basis = !eigen && id !== 'twice'; board.paint();
    },
  };
}

// ---------- Chance: 1,000 rounds, one dot each, filling left to right like a bar
const COLS = 40, ROWS = 25, N = COLS * ROWS;
export function dotsBoard(q, { changed, onKnob }) {
  const s = skills[q.skill];
  let guess = null, runs = null, seen = 0, sort = 0, home = null, first = true;
  const board = surface((g, w, ht) => {
    const cw = w / COLS, ch = ht / ROWS, r = Math.min(cw, ch) * 0.33;
    const spot = (i) => [(Math.floor(i / ROWS) + 0.5) * cw, ((i % ROWS) + 0.5) * ch];
    for (let i = 0; i < N; i++) {
      let [x, y] = spot(i), c = C.off;
      if (!runs) { if (guess !== null && i < guess * 10) c = C.yours; }
      else if (i < seen) { if (runs[i]) c = C.truth; if (sort) { const [a, b] = spot(home[i]); x += (a - x) * sort; y += (b - y) * sort; } }
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill();
    }
    if (runs && first && guess !== null) { g.fillStyle = C.yours; g.fillRect(Math.min(w - 3, Math.max(0, (guess / 100) * w - 1.5)), 0, 3, ht); }
  }, '1,000 dots, one for each time it’s played out');
  const mine = h('b', null, '?'), real = h('b', null, ''), realSay = h('span', null, '');
  const reads = h('div', { class: 'reads' }, h('div', { class: 'y' }, 'Your guess', mine), h('div', { class: 'g' }, realSay, real));
  const el = h('div', { class: 'stage dots' }, board.el, reads);
  const out = h('output', null, '?');
  const input = h('input', { type: 'range', id: 'guess', min: 0, max: 100, step: 1, 'aria-label': 'Your guess, in percent' });
  input.value = 50;
  input.oninput = () => { guess = Number(input.value); mine.textContent = out.textContent = `${guess}%`; changed(true); board.paint(); };
  input.onpointerup = input.oninput;
  const under = h('div', { class: 'slide' }, input, out);
  const roll = (n) => {
    runs = Array.from({ length: N }, () => s.run(s.list[n], Math.random));
    const hits = runs.filter(Boolean).length; let a = 0, b = hits;
    home = runs.map((x) => (x ? a++ : b++));
    return hits;
  };
  const tell = (k) => { real.textContent = k ? `${Math.round((runs.slice(0, k).filter(Boolean).length / k) * 100)}%` : '0%'; };
  return {
    el, under, value: () => guess,
    async reveal() {
      roll(q.n);
      realSay.textContent = `Played ${fmt(N)} times`;
      const knobOut = h('output', null, fmt(s.list[q.n]));
      const knob = h('input', { type: 'range', id: 'knob', min: 0, max: s.list.length - 1, step: 1, 'aria-label': s.knob, disabled: true });
      knob.value = q.n;
      knob.oninput = () => { const n = Number(knob.value); knobOut.textContent = fmt(s.list[n]); knob.setAttribute('aria-valuetext', fmt(s.list[n])); first = n === q.n; reads.firstChild.style.visibility = first ? '' : 'hidden'; roll(n); tell(N); board.paint(); onKnob(n); };
      under.replaceChildren(s.knob, knob, knobOut);
      await board.play(2000, (t) => { seen = Math.round(N * t * t); tell(seen); });
      await board.play(600, (t) => { sort = ease(t); });
      knob.disabled = false;
    },
  };
}
export const boards = { sum: sumBoard, word: sumBoard, circle: circleBoard, proof: proofBoard, plane: planeBoard, chance: dotsBoard };
export { pc };
