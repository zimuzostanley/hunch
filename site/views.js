// What each kind of problem looks like. A view gives back
// {field, panel, value(), reveal(given), hint?()} and calls changed(ready).
import { apply, bearing, bets, best, growth, norm, solutions, times } from './boards.js';
import { fmt } from './easy.js';

export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === false || v === null) continue;
    if (k.startsWith('on')) el[k] = v; else if (k in el && k !== 'style') el[k] = v; else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(3).filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}
export const matrix = (rows) => h('span', { class: 'mat', role: 'img', style: `--n:${rows[0].length}`, 'aria-label': `matrix, rows ${rows.map((r) => r.join(' ')).join(' and ')}` }, rows.flat().map((x) => h('span', null, fmt(x))));
const square = (m) => matrix([[m[0], m[1]], [m[2], m[3]]]);
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const rad = (d) => (d * Math.PI) / 180;

/** A canvas that redraws itself at its own size. draw(g, w, h). */
function board(draw, label) {
  const el = h('canvas', { role: 'img', 'aria-label': label }), g = el.getContext('2d'); let raf = 0;
  const paint = () => {
    const w = el.clientWidth, t = el.clientHeight, d = devicePixelRatio || 1; if (!w) return;
    if (el.width !== Math.round(w * d) || el.height !== Math.round(t * d)) { el.width = Math.round(w * d); el.height = Math.round(t * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, t); g.lineCap = g.lineJoin = 'round'; g.font = '600 15px "Schibsted Grotesk", sans-serif'; draw(g, w, t);
  };
  const sizes = new ResizeObserver(paint); sizes.observe(el);
  const play = (ms, step) => new Promise((done) => {
    cancelAnimationFrame(raf); if (still()) { step(1); paint(); done(); return; }
    let t0 = 0; const tick = (now) => { if (!el.isConnected) return done(); t0 ||= now; const t = Math.min(1, (now - t0) / ms); step(t); paint(); if (t < 1) raf = requestAnimationFrame(tick); else done(); };
    raf = requestAnimationFrame(tick);
  });
  return { el, paint, play };
}
const seg = (g, a, b, c, w = 2, dash = []) => { g.beginPath(); g.setLineDash(dash); g.moveTo(...a); g.lineTo(...b); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.setLineDash([]); };
const dot = (g, [x, y], r, fill, line) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = 3; g.stroke(); } };
const arrow = (g, a, b, c, w = 5) => { const t = Math.atan2(b[1] - a[1], b[0] - a[0]), s = 8 + w; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 4) return; seg(g, a, [b[0] - s * 0.7 * Math.cos(t), b[1] - s * 0.7 * Math.sin(t)], c, w); g.beginPath(); g.moveTo(...b); g.lineTo(b[0] - s * Math.cos(t - 0.45), b[1] - s * Math.sin(t - 0.45)); g.lineTo(b[0] - s * Math.cos(t + 0.45), b[1] - s * Math.sin(t + 0.45)); g.fillStyle = c; g.fill(); };
const word = (g, s, x, y, c, w) => { const n = g.measureText(s).width; g.fillStyle = c; g.fillText(s, Math.max(4, Math.min(w - n - 4, x)), y); };

// ---------- Type a number
function num(q, { changed, check }) {
  const input = h('input', { id: 'answer', inputMode: matchMedia('(pointer: coarse)').matches ? 'none' : 'decimal', autocomplete: 'off', 'aria-label': 'Your answer', oninput: () => changed(value() !== null) });
  const value = () => { const s = input.value.replace(/[,\s%°]/g, '').replace('−', '-'); return s && Number.isFinite(Number(s)) ? Number(s) : null; };
  const put = (k) => { input.value = k === '⌫' ? input.value.slice(0, -1) : k === '−' ? (input.value.startsWith('−') ? input.value.slice(1) : `−${input.value}`) : input.value.length < 12 ? input.value + k : input.value; changed(value() !== null); };
  const go = h('button', { type: 'button', class: 'go', onclick: check }, 'Check');
  const keys = h('div', { class: 'keys' }, ['7', '8', '9', '⌫', '4', '5', '6', '−', '1', '2', '3', go, '0', '.'].map((k) => (typeof k === 'string' ? h('button', { type: 'button', 'aria-label': { '⌫': 'Delete', '−': 'Minus' }[k], style: k === '0' ? 'grid-column:span 2' : null, onclick: () => put(k) }, k) : k)));
  const size = typeof q.ask === 'string' ? (q.wordy ? 'long' : q.ask.length > 11 ? 'mid' : '') : '';
  return {
    keyed: true, value, focus: () => input.focus({ preventScroll: true }), inner: [go],
    field: h('h1', { class: `ask ${size}` }, typeof q.ask === 'string' ? q.ask : matrix(q.ask.rows), q.say ? h('p', null, `${q.say} …`) : null),
    panel: [h('div', { class: 'typed' }, input, q.unit ? h('span', null, q.unit) : null), keys],
    reveal: () => {},
  };
}

// ---------- Matrices: play cards in order, or write one
const SPAN = 8.6;
function plane(q) {
  // Each stage is a matrix; t runs from 0 to the number of stages.
  const s = { stages: [], t: 0, done: false };
  const part = (m, t) => [1 + (m[0] - 1) * t, m[1] * t, m[2] * t, 1 + (m[3] - 1) * t];
  const now = () => s.stages.reduce((M, m, i) => (s.t <= i ? M : times(part(m, Math.min(1, s.t - i)), M)), [1, 0, 0, 1]);
  const b = board((g, w, t) => {
    const u = Math.min(w, t) / 2 / SPAN, P = ([x, y]) => [w / 2 + x * u, t / 2 - y * u], M = now(), n = Math.ceil(Math.max(w, t) / 2 / u);
    for (let i = -n; i <= n; i++) { const c = i ? 'rgba(255,255,255,.13)' : 'rgba(255,255,255,.5)'; seg(g, P([i, -n]), P([i, n]), c, 1); seg(g, P([-n, i]), P([n, i]), c, 1); }
    if (s.t) for (let i = -8; i <= 8; i++) { const c = 'rgba(255,207,51,.3)'; seg(g, P(apply(M, [i, -8])), P(apply(M, [i, 8])), c, 1.3); seg(g, P(apply(M, [-8, i])), P(apply(M, [8, i])), c, 1.3); }
    const names = q.starts.length > 1 ? ['A', 'B'] : [''], gap = Math.max(11, u * 0.42);
    q.goals.forEach((p, i) => { dot(g, P(p), gap, null, '#ffcf33'); const [x, y] = P(p); word(g, names[i], x + gap + 4, y + gap + 6, '#ffcf33', w); });
    q.starts.forEach((p, i) => { const [x, y] = P(apply(M, p)); if (s.t) dot(g, P(p), 4, 'rgba(255,255,255,.6)'); dot(g, [x, y], 8, '#fff'); word(g, names[i], x - 20, y - 9, '#fff', w); });
  }, 'A grid with the points to move and where they must land');
  const go = async (stages) => { s.stages = stages; s.t = 0; for (let i = 0; i < stages.length; i++) await b.play(650, (t) => { s.t = i + (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2); }); };
  const scrub = (stages) => h('label', null, 'Drag to run it', h('input', { type: 'range', id: 'scrub', min: 0, max: stages.length, step: 0.01, value: stages.length, oninput: (e) => { s.stages = stages; s.t = Number(e.target.value); b.paint(); } }));
  return { ...b, go, scrub };
}
const routes = (q) => q.starts.map((p, i) => h('span', { style: 'display:block' }, `${q.starts.length > 1 ? `${'AB'[i]}: ` : ''}(${p.map(fmt).join(', ')}) to (${q.goals[i].map(fmt).join(', ')})`));
function cards(q, { changed }) {
  const b = plane(q), order = [], hand = h('div', { class: 'cards' }), slots = h('div', { class: 'slots' });
  const show = () => {
    slots.replaceChildren(...Array.from({ length: q.k }, (_, i) => (order[i] === undefined ? h('span', { class: 'slot' }) : h('button', { type: 'button', class: 'slot on', 'aria-label': `Take back move ${i + 1}`, onclick: () => { order.splice(i, 1); show(); } }, square(q.cards[order[i]])))));
    hand.replaceChildren(...q.cards.map((m, i) => h('button', { type: 'button', class: 'card', disabled: order.includes(i) || order.length === q.k, onclick: () => { order.push(i); show(); } }, square(m))));
    changed(order.length === q.k);
  };
  show();
  return {
    field: b.el, title: `Pick ${['', 'one matrix', 'two matrices', 'three matrices', 'four matrices'][q.k]}, in order, to take ${q.starts.length > 1 ? 'both points' : 'the point'} home.`, sub: routes(q), panel: [slots, hand], value: () => [...order],
    reveal: async (given, right) => {
      const ans = solutions(q)[0].map((i) => q.cards[i]);
      if (given) await b.go(given.map((i) => q.cards[i])); if (!right) await b.go(ans);
      return b.scrub(right ? given.map((i) => q.cards[i]) : ans);
    },
  };
}
function forge(q, { changed }) {
  const b = plane(q), m = [0, 0, 0, 0]; let touched = false;
  const cell = (i) => { const out = h('output', null, '0'), step = (d) => { m[i] = Math.max(-9, Math.min(9, m[i] + d)); out.textContent = fmt(m[i]); touched = true; changed(true); }; return h('div', null, h('button', { type: 'button', 'aria-label': 'Less', onclick: () => step(-1) }, '−'), out, h('button', { type: 'button', 'aria-label': 'More', onclick: () => step(1) }, '+')); };
  return {
    field: b.el, title: q.was ? 'Write the matrix that undoes this one:' : 'Write the one matrix that takes both points home.', sub: q.was ? null : routes(q), extra: q.was && square(q.was), panel: [h('div', { class: 'forge' }, [0, 1, 2, 3].map(cell))], value: () => (touched ? [...m] : null),
    reveal: async (given, right) => { if (given) await b.go([given]); if (!right) await b.go([q.m]); return b.scrub([q.m]); },
  };
}

// ---------- Aim: an angle, and often a distance
function aim(q, { changed }) {
  let angle = 0, range = 150, given = null, t = 0, after = false;
  const dark = '#04192a', on = q.eigen ? '#fff' : dark, faint = q.eigen ? 'rgba(255,255,255,.3)' : 'rgba(4,25,42,.25)', yours = q.eigen ? '#ffcf33' : '#c9243a', truth = q.eigen ? '#7be8bd' : '#2743e0';
  const far = q.image ? Math.max(q.wall, q.roof ?? 0, Math.abs(q.target[0]), Math.abs(q.target[1])) * 1.12 : q.circle || q.eigen ? 1.3 : 325;
  const b = board((g, w, k) => {
    const u = Math.min(w, k) / 2 / far, P = ([x, y]) => [w / 2 + x * u, k / 2 - y * u], O = P([0, 0]), dir = [Math.cos(rad(angle)), Math.sin(rad(angle))];
    seg(g, [0, O[1]], [w, O[1]], faint, 1); seg(g, [O[0], 0], [O[0], k], faint, 1);
    const R = q.circle || q.eigen ? 1 : far * 0.94;
    if (!q.image) { dot(g, O, R * u, null, faint); }
    for (let d = 0; d < 360; d += 15) { const l = d % 45 ? 5 : 10, z = q.image ? 34 / u : R; seg(g, P([Math.cos(rad(d)) * (z - l / u), Math.sin(rad(d)) * (z - l / u)]), P([Math.cos(rad(d)) * z, Math.sin(rad(d)) * z]), faint, 2); }
    if (q.image) { seg(g, [P([q.wall, 0])[0], 0], [P([q.wall, 0])[0], k], on, 5); if (q.roof) seg(g, [0, P([0, q.roof])[1]], [w, P([0, q.roof])[1]], on, 5); }
    if (given && q.target && (!q.image || t >= 0)) {
      if (q.beacon) { seg(g, O, P(q.beacon), faint, 2, [5, 6]); seg(g, P(q.beacon), P(q.target), faint, 2, [5, 6]); dot(g, P(q.beacon), 6, null, on); word(g, 'beacon', P(q.beacon)[0] + 10, P(q.beacon)[1] + 18, on, w); }
      if (q.from) { arrow(g, P(q.from), P(q.target), faint, 3); dot(g, P(q.from), 6, null, on); word(g, 'was here', P(q.from)[0] + 10, P(q.from)[1] + 18, on, w); }
      dot(g, P(q.target), 12, null, truth); dot(g, P(q.target), 4, truth); word(g, 'target', P(q.target)[0] + 17, P(q.target)[1] - 8, truth, w);
    }
    if (q.image) { // the shot, folded back off the walls
      const path = (a, stop, c) => { let d = [Math.cos(rad(a)), Math.sin(rad(a))], x = [0, 0], left = stop, n = 0; g.beginPath(); g.moveTo(...O); while (left > 0 && n++ < 4) { const hits = [[d[0] > 0 ? (q.wall - x[0]) / d[0] : Infinity, 0], [q.roof && d[1] > 0 ? (q.roof - x[1]) / d[1] : Infinity, 1]].filter(([v]) => v > 1e-6).sort((p, r) => p[0] - r[0])[0], go = Math.min(left, hits?.[0] ?? Infinity); x = [x[0] + d[0] * go, x[1] + d[1] * go]; g.lineTo(...P(x)); left -= go; if (left > 0) d = hits[1] ? [d[0], -d[1]] : [-d[0], d[1]]; } g.strokeStyle = c; g.lineWidth = 4; g.stroke(); return x; };
      const total = Math.hypot(...q.image); if (given) { if (t >= 1) path(q.answers[0], total, truth); dot(g, P(path(after ? angle : given.angle, total * Math.min(1, t), yours)), 6, yours); } else arrow(g, O, [O[0] + 62 * dir[0], O[1] - 62 * dir[1]], yours);
      dot(g, O, 5, on); return;
    }
    if (q.lines && given) q.lines.forEach(({ v }) => { const n = Math.hypot(...v), e = v.map((x) => (x / n) * 3); seg(g, P(e), P(e.map((x) => -x)), truth, 4); });
    else if (given && t >= 1) q.answers.forEach((a) => { const z = q.range ?? 1; arrow(g, O, P([Math.cos(rad(a)) * z, Math.sin(rad(a)) * z]), truth, 4); });
    const z = q.bearingOnly ? 1 : range; arrow(g, O, P([dir[0] * z, dir[1] * z]), yours);
    if (q.lines && given) { const v = apply(q.m, dir), n = Math.max(1, Math.hypot(...v) / 1.2); arrow(g, O, P(v.map((x) => x / n)), on, 3); }
    dot(g, O, 5, on);
  }, 'An arrow to aim');
  const A = h('b'), R = h('b'), slide = (id, max, get, set, out, say) => { const i = h('input', { type: 'range', id, min: 0, max, value: get(), 'aria-label': id === 'angle' ? 'Angle' : 'Distance', oninput: () => set(Number(i.value)) }); return { row: h('div', { class: 'dial' }, out, h('button', { type: 'button', 'aria-label': 'Less', onclick: () => set(get() - 1) }, '−'), i, h('button', { type: 'button', 'aria-label': 'More', onclick: () => set(get() + 1) }, '+')), sync: () => { i.value = get(); out.textContent = say(get()); } }; };
  const sync = () => { a.sync(); d.sync(); changed(true); b.paint(); };
  const a = slide('angle', 359, () => angle, (v) => { angle = norm(v); sync(); }, A, (v) => `${v}°`), d = slide('distance', 320, () => range, (v) => { range = Math.max(10, Math.min(320, v)); sync(); }, R, (v) => `${v} away`);
  const drag = (e) => { if (given && !after) return; if (e.type === 'pointermove' && !e.buttons) return; const z = b.el.getBoundingClientRect(), x = e.clientX - z.left - z.width / 2, y = z.height / 2 - (e.clientY - z.top); angle = Math.round(bearing([x, y])) % 360; if (!q.bearingOnly) range = Math.max(10, Math.min(320, Math.round((Math.hypot(x, y) / (Math.min(z.width, z.height) / 2)) * far))); sync(); };
  b.el.onpointerdown = (e) => { b.el.setPointerCapture(e.pointerId); drag(e); }; b.el.onpointermove = drag;
  a.sync(); d.sync();
  const deg = [10, 20, 30, 40, 45, 50, 60, 70, 80], table = !q.circle && !q.eigen && h('details', null, h('summary', null, 'Trig table'), h('table', null, h('tr', null, ['', 'sin', 'cos', 'tan'].map((x) => h('th', null, x))), deg.map((v) => h('tr', null, [`${v}°`, ...['sin', 'cos', 'tan'].map((fn) => Math[fn](rad(v)).toFixed(2))].map((x) => h('td', null, x))))));
  return {
    field: b.el, title: q.ask, extra: q.eigen && square(q.m), panel: [a.row, q.bearingOnly ? null : d.row, table], value: () => ({ angle, range }), ready: true,
    reveal: async (g0) => { given = g0 ?? { angle, range }; b.paint(); await b.play(q.image ? 1100 : 500, (x) => { t = x; }); after = q.eigen || q.image; return q.eigen ? h('p', null, 'Turn the yellow arrow. The white one is where the matrix sends it.') : q.image ? h('p', null, 'Turn the angle to try other shots.') : null; },
  };
}

// ---------- Bets: stake or pass, then watch forty futures
function bet(q, { changed }) {
  let share = 0, seen = false; const pays = Math.round(q.pays * 100);
  const luck = Array.from({ length: 40 }, () => Array.from({ length: 100 }, () => Math.random() < q.p));
  const b = board((g, w, k) => {
    const lo = Math.log(20), hi = Math.log(50000), Y = (v) => k - 24 - ((Math.log(Math.max(20, v)) - lo) / (hi - lo)) * (k - 40), X = (i) => 62 + (i / 100) * (w - 70);
    for (const v of [100, 1000, 10000]) { seg(g, [62, Y(v)], [w, Y(v)], v === 1000 ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.22)', 1); g.fillStyle = '#fff'; g.fillText(`£${fmt(v)}`, 0, Y(v) + 5); }
    word(g, '100 bets like this', w - 140, k - 4, '#fff', w);
    luck.forEach((run) => { let m = 1000; g.beginPath(); g.moveTo(X(0), Y(m)); run.forEach((win, i) => { m = Math.max(1, Math.min(1e9, m * (win ? 1 + q.pays * share : 1 - share))); g.lineTo(X(i + 1), Math.max(2, Y(m))); }); g.strokeStyle = m >= 1000 ? 'rgba(255,207,51,.75)' : 'rgba(255,255,255,.4)'; g.lineWidth = 1.5; g.stroke(); });
  }, 'Forty possible futures, making this bet 100 times');
  const out = h('b', null, '£0'), why = h('p');
  const say = () => { out.textContent = `£${fmt(share * 1000)}`; if (seen) { const e = growth(q.p, q.pays, share), n = share ? Math.round((Math.exp(e) - 1) * 1000) / 10 : 0; why.textContent = share ? `At ${Math.round(share * 100)}% of your money each time, it ${n > 0 ? 'grows' : n < 0 ? 'shrinks' : 'stays level'}${n ? ` about ${Math.abs(n)}% a bet` : ''} in the long run.` : 'Staking nothing, nothing changes.'; b.paint(); } };
  const slider = h('input', { type: 'range', id: 'stake', min: 0, max: 75, value: 0, 'aria-label': 'Stake', oninput: () => { share = Number(slider.value) / 100; say(); changed(true); } });
  const head = h('div', { class: 'ask long' }, q.ask + '.', h('p', null, `Win £${pays} for every £100 you stake.`));
  const stake = h('div', null, h('p', null, 'You have £1,000. Stake what you’d risk, or leave it at £0 to pass.'), h('div', { class: 'dial', style: 'grid-template-columns:auto 1fr' }, out, slider)), holder = h('div', { style: 'display:contents' }, head);
  return {
    field: holder, panel: [stake], value: () => share, ready: true, check: () => (share ? `Stake £${fmt(share * 1000)}` : 'Pass'),
    reveal: () => {
      const [won, came] = bets[q.bet].play(Math.random, q.of); seen = true;
      if (!share) { share = q.edge > 0 ? Math.round(best(q.p, q.pays) * 100) / 100 : 0.1; slider.value = share * 100; }
      head.style.margin = '0'; holder.append(b.el); say();
      return h('div', null, h('p', null, `This time: ${came}. ${won ? 'It came in.' : 'It didn’t come in.'} One result says little, so judge the choice, not the luck.`), h('div', { class: 'dial', style: 'grid-template-columns:auto 1fr;margin-top:8px' }, out, slider), why);
    },
  };
}

// ---------- Proofs
const press = (el, on) => el.setAttribute('aria-pressed', on);
function flaw(q, { changed }) {
  let line = null, because = null; const say = h('div');
  const pick = (i) => { line = i; because = null; rows.forEach((x, j) => press(x, j === i)); press(all, i === -1); const need = i >= 0; say.replaceChildren(...(need ? [reasons] : [])); [...opts.children].forEach((x) => press(x, false)); changed(!need); };
  const rows = q.lines.map((t, i) => h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => pick(i) }, h('i', null, i + 1), h('span', null, t)));
  const all = h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => pick(-1) }, 'Every line holds');
  const opts = h('div', { class: 'opts' }, q.because.map((t, i) => h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { because = i; [...opts.children].forEach((x, j) => press(x, j === i)); changed(true); } }, t))), reasons = h('div', null, h('p', { style: 'margin-bottom:8px' }, 'What’s wrong with it?'), opts);
  return {
    field: h('div', { class: 'lines' }, rows), title: `Claim: ${q.claim}`, sub: 'Tap the first line that doesn’t follow.', panel: [h('div', { class: 'opts' }, all), say], value: () => (line === null || (line >= 0 && because === null) ? null : { line, because }),
    reveal: (given) => { rows.forEach((x, i) => { x.disabled = true; if (i === q.bad) x.classList.add('true'); else if (given?.line === i) x.classList.add('false'); }); return q.bad < 0 ? null : h('p', { class: 'asked' }, `Line ${q.bad + 1}: ${q.because[q.right].replace(/^./, (c) => c.toLowerCase())}.`); },
  };
}
function next(q, { changed }) {
  let at = null; const opts = h('div', { class: 'opts' }, q.opts.map((t, i) => h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { at = i; [...opts.children].forEach((x, j) => press(x, j === i)); changed(true); } }, t)));
  return {
    field: h('div', { class: 'lines' }, q.lines.map((t) => h('p', { class: 'given' }, t))), title: `Claim: ${q.claim}`, sub: 'Which line carries the proof on?', panel: [opts], value: () => at,
    reveal: () => h('div', { class: 'opts' }, h('button', { type: 'button', class: 'true', disabled: true }, q.opts[q.right])),
  };
}
function order(q, { changed }) {
  const picked = []; const rows = q.mix.map((n) => h('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { const i = picked.indexOf(n); if (i >= 0) picked.splice(i); else picked.push(n); show(); } }, h('i'), h('span', null, q.lines[n])));
  const show = () => { rows.forEach((x, j) => { const i = picked.indexOf(q.mix[j]); press(x, i >= 0); x.firstChild.textContent = i >= 0 ? i + 1 : '·'; }); changed(picked.length === q.mix.length); };
  const box = h('div', { class: 'lines' }, rows); show();
  return {
    field: box, title: `Claim: ${q.claim}`, sub: 'Tap the lines in the order that makes a proof.', panel: [], value: () => (picked.length === q.mix.length ? [...picked] : null),
    reveal: (given) => { box.replaceChildren(...q.lines.map((t, i) => h('button', { type: 'button', disabled: true, class: given ? (given[i] === i ? 'true' : 'false') : '' }, h('i', null, i + 1), h('span', null, t)))); return null; },
  };
}
export const views = { num, cards, forge, aim, bet, flaw, next, order };
