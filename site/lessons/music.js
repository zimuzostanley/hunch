// Animated lessons for the music theory book. They are silent, so pitch is always a place: a key on a keyboard, or an hour on a clock of twelve half steps.
// Everything is laid out in stage pixels (400 x 300, y downwards). Notes are MIDI numbers, where middle C is 60.
// Colours: blue is where we start, pink what is compared with it or moved to, yellow the count or the answer, green what stays the same.
import { clamp, during, mix } from './stage.js';

const { PI, abs, cos, floor, max, min, round, sin } = Math, TAU = 2 * PI;
const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (a) => a.reduce((s, x) => s + x, 0), mod = (a, m) => ((a % m) + m) % m, gcd = (a, b) => (b ? gcd(b, a % b) : a), minus = (s) => String(s).replace('-', '−');
const pixels = { view: [0, 400, 300, 0], stretch: true };
const SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'], FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'], BLACK = new Set([1, 3, 6, 8, 10]), MAJOR = [0, 2, 4, 5, 7, 9, 11], black = (m) => BLACK.has(mod(m, 12));
const word = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, align: 'left', c: 'soft', ...o });
const slider = (id, label, min, max, step, value, format) => ({ id, label, min, max, step, value, ...(format ? { format } : {}) });
const plural = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;
/** Where a key is drawn: the middle of the key across, and low enough down to be on its own part. */
const whites = (lo, m) => { let n = 0; for (let k = lo; k < m; k++) if (!black(k)) n++; return n; };
const board = (lo, hi, x, y, w, h) => { const n = whites(lo, hi + 1), ww = w / n, at = (m) => { const a = floor(m), f = m - a, X = (k) => x + ww * (black(k) ? whites(lo, k) : whites(lo, k) + 0.5), Y = (k) => y + h * (black(k) ? 0.42 : 0.82); return f < 1e-6 ? [X(a), Y(a)] : mix([X(a), Y(a)], [X(a + 1), Y(a + 1)], f); }; return { lo, hi, x, y, w, h, ww, at }; };
const keys = (g, b, o = 1, hot = () => null) => { for (const dark of [false, true]) for (let m = b.lo; m <= b.hi; m++) { if (black(m) !== dark) continue; const k = whites(b.lo, m), bw = b.ww * 0.62, q = dark ? [b.x + k * b.ww - bw / 2, bw, b.h * 0.6] : [b.x + k * b.ww + 0.7, b.ww - 1.4, b.h]; g.rect(q[0], b.y, q[1], q[2], { c: dark ? 'back' : 'ink', w: 0, fill: dark ? 1 : 0.85, o }); if (dark) g.rect(q[0], b.y, q[1], q[2], { c: 'soft', w: 1, fill: 0, o }); const tint = hot(m); if (tint) g.rect(q[0], b.y, q[1], q[2], { c: tint[0], w: 0, fill: 0.75, o: o * tint[1] }); } };
/** A chord's notes with the right letters: half steps above the root, and how many letters up each one is. */
const spell = (pc, chord) => { const tries = [SHARP[pc], FLAT[pc]].map((root) => chord.map(([k, up]) => { const i = ('CDEFGAB'.indexOf(root[0]) + up) % 7, d = mod(pc + k - MAJOR[i] + 6, 12) - 6; return 'CDEFGAB'[i] + (d > 0 ? '♯' : '♭').repeat(abs(d)); })), odd = (t) => t.join('').length + (/♯♯|♭♭/.test(t.join('')) ? 9 : 0); return odd(tries[1]) < odd(tries[0]) ? tries[1] : tries[0]; };
/** Hours on the clock: C at the top, one half step each hour. */
const hour = (k, [cx, cy], r) => [cx + r * sin((TAU * k) / 12), cy - r * cos((TAU * k) / 12)];
const clock = (g, c, r, { o = 1, names = SHARP, look = () => null, size = 11 } = {}) => { g.circle(c, r, { c: 'faint', w: 2, o }); range(12, (k) => { const e = look(k); g.node(names[k], hour(k, c, r), { r: size, size: 11, c: e ? e : black(k) ? 'faint' : 'soft', o, fill: Boolean(e) }); }); };
const arc = (g, a, b, rise, o) => g.line(range(25, (i) => { const t = i / 24; return [mix(a[0], b[0], t), mix(a[1], b[1], t) - rise * 4 * t * (1 - t)]; }), o);

export default {
  1: {
    title: 'Twelve steps and home again', ...pixels,
    beats: [
      { say: 'A keyboard looks like a wall of keys. But the black ones come in twos and threes, and that pattern repeats.' },
      { say: 'So you can find any note by its neighbours. The white key just left of each pair is always C.' },
      { say: 'Walk from one C to the next, touching every key, black and white. It takes 12 steps, called half steps.', move: 6 },
      { say: 'After 12 the pattern starts again, so bend one stretch round into a clock. Each hour is one half step.', move: 5 },
      { say: 'An interval is now just a number of hours. From C to G is 7 half steps, a fifth.', move: 4 },
      { say: 'Start from A instead and walk the same 7. You land on E. Different keys, same distance, same interval.', move: 4 },
      { say: 'Pick a start and a distance, and predict the note before you look.' },
    ],
    controls: [slider('s', 'start', 0, 11, 1, 5, (x) => SHARP[x]), slider('n', 'half steps', 0, 12, 1, 4)],
    draw(g, at, v) {
      const end = at(6), b = board(48, 71, 18, 22, 364, 82), C = [120, 200], R = 76, bend = at(3), from = end > 0.5 ? v.s : at(5) ? 9 : 0, n = end ? (end > 0.5 ? v.n * (2 * end - 1) : 0) : at(5) ? 7 * at(5) : 7 * at(4), low = 48, stop = from + n;
      keys(g, b, 1, (m) => (!at(4) ? null : m === low + from ? ['blue', 1] : m === low + round(stop) && n > 0 ? ['pink', 1] : null)); for (const m of [48, 60]) { const p = b.at(m); g.dot(p, { c: 'blue', r: 6, o: at(1) * (1 - bend) }); g.text('C', [p[0], b.y + b.h + 12], { size: 13, c: 'blue', o: at(1) }); }
      range(4, (i) => { const [a, z] = [[49, 51], [54, 58], [61, 63], [66, 70]][i], x0 = b.at(a)[0] - 9, x1 = b.at(z)[0] + 9; g.line([[x0, 15], [x1, 15]], { c: 'yellow', w: 3, o: during(at(0), i / 6, i / 6 + 0.4) * (1 - at(2)) }); });
      if (at(2) && !bend) { const s = 12 * at(2); range(floor(s) + 1, (k) => g.dot(b.at(48 + k), { c: 'yellow', r: 4 })); g.dot(b.at(48 + s), { c: 'pink', r: 7 }); g.text(plural(round(s), 'half step'), [200, 150], { size: 18, c: 'yellow' }); }
      if (bend) { g.circle(C, R, { c: 'faint', w: 2, o: during(bend, 0.7, 1) }); range(12, (k) => { const p = mix(b.at(48 + k), hour(k, C, R), during(bend, k / 40, k / 40 + 0.7)), e = at(4) ? (k === from ? 'blue' : k === mod(round(stop), 12) && n > 0 ? 'pink' : null) : null; g.node(SHARP[k], p, { r: 12, size: 11, c: e ?? (black(k) ? 'faint' : 'soft'), fill: Boolean(e) }); }); }
      if (at(4) && n > 0.05) { const N = 40; g.line(range(N + 1, (i) => hour(from + (n * i) / N, C, R - 22)), { c: 'yellow', w: 4 }); }
      const names = ['same note', 'a half step', 'a whole step', 'minor third', 'major third', 'a fourth', 'tritone', 'a fifth', 'minor sixth', 'major sixth', 'minor seventh', 'major seventh', 'an octave'], k = round(n); word(g, `from ${SHARP[from]} to ${SHARP[mod(from + k, 12)]}`, 236, 172, { c: 'ink', size: 16, o: at(4) }); word(g, plural(k, 'half step'), 236, 200, { c: 'yellow', size: 16, o: at(4) }); word(g, names[k], 236, 228, { size: 14, o: at(4) });
    },
  },
  2: {
    title: 'One pattern, every key', ...pixels,
    beats: [
      { say: 'The scale of C major uses only the white keys, from C to C.' },
      { say: 'Its steps aren’t equal. Counting half steps, the gaps are 2, 2, 1, 2, 2, 2, 1. That list of gaps is what makes it major.', move: 5 },
      { say: 'Pick the whole pattern up and set it down on G. One note no longer fits the white keys: F has to become F♯.', move: 5 },
      { say: 'On the clock, C major is a shape with seven corners. Turn it to start on G, and only one corner has moved.', move: 5 },
      { say: 'Turn it by a fifth again, to D, and one more note changes. Each fifth upwards adds one sharp.', move: 4 },
      { say: 'Go the other way from C, and each fifth downwards adds one flat: F has B♭, then B♭ adds E♭.', move: 5 },
      { say: 'Travel round by fifths. Keys that are close here share almost all their notes.' },
    ],
    controls: [slider('k', 'fifths from C', -5, 5, 1, -4, (x) => minus(x > 0 ? `+${x}` : x))],
    draw(g, at, v) {
      const end = at(6), pos = end ? (end < 1 ? round(mix(-2, v.k, end)) : v.k) : at(5) ? (at(5) < 0.34 ? 0 : at(5) < 0.67 ? -1 : -2) : at(4) ? 2 : at(2) ? 1 : 0, slide = end ? 1 : at(5) ? 1 : at(4) ? at(4) : at(2), root = mod(7 * pos, 12), from = at(4) && !at(5) ? 7 : 0, now = end || at(5) ? root : at(2) || at(4) ? mix(from, at(4) ? 2 : 7, slide) : 0, names = pos < 0 ? FLAT : SHARP, scale = [...MAJOR, 12], b = board(60, 84, 18, 26, 364, 78), C = [108, 206], R = 74, notes = new Set(MAJOR.map((k) => mod(k + root, 12))), settled = slide === 1 || at(5) > 0 || end > 0;
      keys(g, b, 1, (m) => { const i = m - 60 - root; return settled && i >= 0 && i <= 12 && scale.includes(i) ? [MAJOR.includes(mod(m, 12)) ? 'blue' : 'pink', 0.55 * at(0)] : null; }); scale.forEach((k, i) => { const p = b.at(60 + now + k), out = settled && !MAJOR.includes(mod(root + k, 12)); g.dot(p, { c: out ? 'pink' : 'blue', r: 6, o: during(at(0), i / 12, i / 12 + 0.3) }); if (i < 7) { const q = b.at(60 + now + scale[i + 1]), o = during(at(1), i / 9, i / 9 + 0.25), gap = scale[i + 1] - k; g.text(gap, [(p[0] + q[0]) / 2, 14], { size: 13, c: gap === 1 ? 'pink' : 'yellow', o }); } });
      const o = at(3); if (o) { const turn = at(4) && !at(5) ? mix(7, 14, at(4)) : at(5) || end ? 7 * pos : mix(0, 7, during(o, 0.45, 1)); if (at(3) < 1 || !at(4)) g.poly(MAJOR.map((k) => hour(k, C, R)), { c: 'soft', w: 1.5, fill: 0, o: 0.8 * o }); else g.poly(MAJOR.map((k) => hour(k, C, R)), { c: 'soft', w: 1.5, fill: 0, o: 0.5 }); g.poly(MAJOR.map((k) => hour(k + turn, C, R)), { c: 'blue', w: 2.5, fill: 0.14, o }); const calm = abs(turn - 7 * pos) < 0.01; clock(g, C, R, { o, names, look: (k) => (calm && notes.has(k) ? (MAJOR.includes(k) ? 'blue' : 'pink') : null) }); }
      const list = pos >= 0 ? [6, 1, 8, 3, 10].slice(0, pos) : [10, 3, 8, 1, 6].slice(0, -pos), t = at(3) ? 1 : at(2); word(g, `${names[root]} major`, 214, 146, { size: 18, c: 'ink', o: settled || !at(2) ? at(0) : 0 }); word(g, pos === 0 ? 'no sharps or flats' : `${plural(abs(pos), pos > 0 ? 'sharp' : 'flat')}: ${list.map((k) => names[k]).join(' ')}`, 214, 174, { c: 'pink', o: settled ? t : 0 }); word(g, MAJOR.map((k) => names[mod(root + k, 12)]).join(' '), 214, 202, { c: 'blue', o: settled ? t : 0 }); word(g, `${7 - abs(pos)} of 7 shared with C`, 214, 230, { o: settled ? o : 0 });
    },
  },
  3: {
    title: 'A chord is a shape', ...pixels,
    beats: [
      { say: 'Play C, E and G together. That is the chord of C major.' },
      { say: 'On the clock it is a triangle. Its gaps are 4 half steps, then 3, and the outside of the chord spans a fifth, 7.' },
      { say: 'Move only the middle note, down one half step. The gaps swap to 3 and 4, and the chord is now minor.', move: 4 },
      { say: 'Slide the major triangle round to any root. The gaps stay 4 and 3, so every major chord is this same shape.', move: 6 },
      { say: 'Now stay inside the C major scale, and build on each note by taking every other one. The scale decides which are minor.', move: 9 },
      { say: 'Add one more third on top and you get a seventh chord. On G it is G, B, D and F.', move: 4 },
      { say: 'Build your own from a root and two gaps. Which pairs of gaps have a name?' },
    ],
    controls: [slider('r', 'root', 0, 11, 1, 2, (x) => SHARP[x]), slider('a', 'first gap', 2, 5, 1, 3), slider('b', 'second gap', 2, 5, 1, 4)],
    draw(g, at, v) {
      const end = at(6), C = [108, 204], R = 76, deg = min(6, floor(at(4) * 6.999)), dia = (d) => MAJOR[mod(d, 7)] + 12 * floor(d / 7), triad = at(4) ? [dia(deg), dia(deg + 2), dia(deg + 4)] : null; let root = 0, mid = 4, top = 7; if (at(2)) mid = mix(4, 3, at(2)); if (at(3)) { root = mix(0, 9, during(at(3), 0.2, 1)); mid = mix(3, 4, during(at(3), 0, 0.2)); } if (triad) { root = triad[0]; mid = triad[1] - root; top = triad[2] - root; } if (at(5)) { root = 7; mid = 4; top = 7; } if (end) { root = end > 0.5 ? v.r : 7; mid = end > 0.5 ? v.a : 4; top = end > 0.5 ? v.a + v.b : 7; }
      const seven = at(5) * (1 - end), show = end > 0 && end < 1 ? abs(2 * end - 1) : 1, pc = [root, root + mid, root + top], calm = pc.every((k) => abs(k - round(k)) < 1e-6), hot = pc.map((k) => mod(round(k), 12)), b = board(60, 84, 18, 20, 364, 78), cols = ['blue', 'pink', 'blue'], ga = round(mid), gb = round(top - mid), kind = { '4,3': 'major', '3,4': 'minor', '3,3': 'diminished', '4,4': 'augmented', '2,5': 'sus2', '5,2': 'sus4' }[`${ga},${gb}`], r = mod(round(root), 12), said = kind && spell(r, [[0, 0], [ga, kind === 'sus2' ? 1 : kind === 'sus4' ? 3 : 2], [ga + gb, 4]]), names = (said ?? []).some((q) => q.includes('♭')) ? [...FLAT] : [...SHARP]; if (said) hot.forEach((k, i) => { names[k] = said[i]; });
      keys(g, b, 1, (m) => { const i = calm ? pc.findIndex((k) => round(k) + 60 === m) : -1; return i >= 0 ? [cols[i], 0.55 * during(at(0), i / 5, i / 5 + 0.5) * show] : seven && m === 77 ? ['green', 0.6 * seven] : null; }); pc.forEach((k, i) => g.dot(b.at(60 + k), { c: cols[i], r: 6, o: during(at(0), i / 5, i / 5 + 0.5) * show }));
      const o = at(1), P = pc.map((k) => hour(k, C, R)); if (seven) { const F = hour(5, C, R); g.poly([P[0], P[1], P[2], mix(P[2], F, seven)], { c: 'yellow', w: 3, fill: 0.16, o }); } else g.poly(P, { c: 'yellow', w: 3, fill: 0.16, o: o * show });
      clock(g, C, R, { o, names, look: (k) => (!calm ? null : k === hot[0] ? 'blue' : k === hot[1] ? 'pink' : k === hot[2] ? 'blue' : seven > 0.6 && k === 5 ? 'green' : null) });
      const x = 216, name = seven ? 'G7' : kind ? `${names[r]} ${kind}` : 'no common name'; word(g, name, x, 138, { size: 18, c: 'ink', o: calm ? at(0) * show : 0 }); word(g, `gaps ${ga} and ${gb}${seven ? ', then 3' : ''}`, x, 166, { c: 'yellow', size: 15, o: calm ? o * show : 0 }); word(g, `notes ${hot.map((k) => names[k]).join(' ')}${seven ? ' F' : ''}`, x, 192, { c: 'blue', o: calm && kind ? o * show : 0 }); word(g, 'middle note in pink', x, 216, { size: 12, c: 'pink', o: at(2) * (1 - seven) * show });
      const list = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']; if (triad && !end) list.forEach((s, i) => word(g, s, x + 4 + i * 25, 246, { align: 'center', size: 14, c: i === (at(5) ? 4 : deg) ? 'yellow' : 'soft', o: i <= deg ? 1 : 0.35 })); word(g, 'capitals are major chords', x, 272, { size: 12, o: triad && !end ? 1 : 0 });
    },
  },
  4: {
    title: 'The shortest way to the next chord', ...pixels,
    beats: [
      { say: 'C major, with C at the bottom.' },
      { say: 'Lift the lowest note up an octave. The names are still C, E and G, so it is still C major. This is an inversion.', move: 4 },
      { say: 'So a chord can be played in several places. That matters when you change chords. First, back to C at the bottom.', move: 4 },
      { say: 'To reach F major, you could move the whole hand up. Each finger travels 5 half steps, 15 in all.', move: 4 },
      { say: 'Or notice that both chords contain C. Hold it, and slide the others: 1 step and 2 steps. Only 3 in all.', move: 4 },
      { say: 'The same from C to G. Hold the G and let the other two fall, 1 and 2. The result is an inversion of G major.', move: 4 },
      { say: 'Choose any chord to go to. The picture always takes the shortest way. Which chords are nearest to C?' },
    ],
    controls: [slider('r', 'next root', 0, 11, 1, 9, (x) => SHARP[x]), slider('m', 'minor', 0, 1, 1, 1, (x) => (x ? 'yes' : 'no'))],
    draw(g, at, v) {
      const end = at(6), b = board(53, 81, 14, 126, 372, 96), base = [60, 64, 67], best = (root, minor) => { const pcs = [root, root + (minor ? 3 : 4), root + 7].map((k) => mod(k, 12)), near = (p, m) => { const d = mod(p - m, 12); return d > 6 ? m + d - 12 : m + d; }; let win = null; for (const [i, j, k] of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) { const to = [near(pcs[i], 60), near(pcs[j], 64), near(pcs[k], 67)], cost = sum(to.map((m, q) => abs(m - base[q]))); if (!win || cost < win.cost) win = { to, cost }; } return win; };
      let to = base, t = 0, label = 'C major', hold = false; if (end) { ({ to } = best(v.r, v.m)); t = end; label = `${(v.m ? [0, 2, 5, 7, 10, 3] : [5, 10, 3, 8, 1]).includes(v.r) ? FLAT[v.r] : SHARP[v.r]} ${v.m ? 'minor' : 'major'}`; hold = true; } else if (at(5)) { to = [59, 62, 67]; t = at(5); label = 'G major'; hold = true; } else if (at(4)) { to = [60, 65, 69]; t = at(4); label = 'F major'; hold = true; } else if (at(3)) { to = [65, 69, 72]; t = at(3); label = 'F major'; }
      const inv = at(1) * (1 - at(2)), moving = at(3) > 0, start = moving ? base : [60 + 12 * inv, 64, 67], total = sum(to.map((m, i) => abs(m - base[i])));
      keys(g, b, 1, (m) => (moving && t > 0.98 && to.includes(m) ? [base.includes(m) ? 'green' : 'pink', 0.55] : null)); start.forEach((m, i) => { const p = b.at(floor(m)), q = b.at(60 + 12), pt = i || moving ? p : [mix(b.at(60)[0], q[0], inv), b.at(60)[1] - 110 * 4 * inv * (1 - inv) * 0.5]; g.dot(pt, { c: 'blue', r: 7, o: during(at(0), i / 5, i / 5 + 0.5) * (moving ? 0.55 : 1) }); });
      if (moving) base.forEach((m, i) => { const a = b.at(m), z = b.at(to[i]), d = to[i] - m; if (d) { arc(g, [a[0], 118], [z[0], 118], 22 + 5 * abs(d), { c: 'yellow', w: 2.5, upto: t }); g.text(abs(d), [(a[0] + z[0]) / 2, 104 - 22 - 5 * abs(d)], { size: 14, c: 'yellow', o: t }); const e = mix(a, z, t); g.dot(e, { c: 'pink', r: 7 }); } else { g.dot(a, { c: 'green', r: 8 }); g.text('hold', [a[0], 112], { size: 12, c: 'green', o: hold ? t : 0 }); } });
      const order = (moving ? to : [60 + 12 * round(inv), 64, 67]).slice().sort((x, y) => x - y), nm = label.includes('♯') ? SHARP : [0, 2, 5, 7, 10, 3, 8, 1].some((r) => label.startsWith(FLAT[r])) ? FLAT : SHARP; const sharpMajor = ['D major', 'G major'].includes(label), use = sharpMajor ? SHARP : nm; word(g, moving ? `C major to ${label}` : 'C major', 14, 20, { size: 17, c: 'ink' }); word(g, `from the bottom: ${order.map((m) => use[mod(m, 12)]).join(' ')}`, 14, 246, { c: moving ? 'pink' : 'blue', size: 14, o: at(0) * (moving ? t : 1) }); word(g, moving ? `total movement: ${plural(total, 'half step')}` : inv > 0.9 ? 'same notes, new bottom: an inversion' : '', 14, 274, { c: 'yellow', size: 15, o: moving ? t : inv });
    },
  },
  5: {
    title: 'Dividing a stretch of time', ...pixels,
    beats: [
      { say: 'A bar is a stretch of time, here four beats long. Time runs from left to right.' },
      { say: 'Note lengths come from halving. One whole note fills the bar, or two halves, four quarters, eight eighths.', move: 6 },
      { say: 'A dot after a note makes it half as long again. A dotted quarter lasts one and a half beats, and an eighth completes the two.', move: 4 },
      { say: 'Any mixture works, provided the lengths add up to four. That sum is how you check a bar.' },
      { say: 'Two hands share one bar. Draw both on the same grid, and see exactly which notes are struck together.', move: 6 },
      { say: 'When the counts don’t fit, find a grid that suits both. Three against two needs six slots, and they meet only at the start.', move: 5 },
      { say: 'Set how many equal notes each hand plays. When do they meet more than once?' },
    ],
    controls: [slider('a', 'right hand', 1, 8, 1, 6), slider('b', 'left hand', 1, 8, 1, 4)],
    draw(g, at, v) {
      const end = at(6), X = 24, Wd = 352, px = (beat) => X + (beat * Wd) / 4, block = (from, len, y, h, c, o, s) => { if (o <= 0) return; g.rect(px(from) + 1.5, y, (len * Wd) / 4 - 3, h, { c, w: 1.5, fill: 0.3, o }); if (s) g.text(s, [px(from + len / 2), y + h / 2], { size: 13, c: 'ink', o }); }, early = 1 - during(at(2), 0, 0.25), mid = during(at(2), 0.2, 0.5) * (1 - during(at(4), 0, 0.2)), late = max(at(4), at(5), end);
      if (late < 1 || !at(5)) { const o = 1 - at(5); range(5, (i) => g.line([[px(i), 34], [px(i), late ? mix(262, 200, at(4)) : 262]], { c: i % 4 ? 'faint' : 'soft', w: i % 4 ? 1.5 : 2.5, o: during(at(0), i / 8, i / 8 + 0.4) * o })); range(4, (i) => g.text(`beat ${i + 1}`, [px(i + 0.5), 20], { size: 12, c: 'soft', o: during(at(0), i / 8, i / 8 + 0.5) * o })); }
      [[1, 'whole note, 4 beats'], [2, 'half, 2'], [4, '1'], [8, '½']].forEach(([n, s], r) => range(n, (i) => block((4 / n) * i, 4 / n, 46 + r * 52, 38, ['blue', 'pink', 'green', 'yellow'][r], during(at(1), r / 4.5 + i / (n * 12), r / 4.5 + 0.2 + i / (n * 12)) * early, s)));
      if (mid) { block(0, 1, 52, 40, 'blue', mid, '1'); block(1, 0.5 * during(at(2), 0.5, 0.8), 52, 40, 'yellow', at(2) > 0.52 ? mid : 0, at(2) > 0.8 ? '½' : ''); block(1.5, 0.5, 52, 40, 'pink', during(at(2), 0.8, 1) * mid, '½'); word(g, 'quarter, its dot, then an eighth: 1 + ½ + ½ = 2 beats', px(0) + 6, 110, { c: 'yellow', o: during(at(2), 0.8, 1) * mid }); let s = 0; [[1.5, '1½'], [0.5, '½'], [0.5, '½'], [0.5, '½'], [1, '1']].forEach(([len, t], i) => { block(s, len, 156, 40, i ? 'pink' : 'blue', during(at(3), i / 7, i / 7 + 0.35) * mid, t); s += len; }); word(g, '1½ + ½ + ½ + ½ + 1 = 4 beats', px(0) + 6, 214, { c: 'yellow', o: during(at(3), 0.7, 1) * mid }); }
      if (late) { const a = end > 0.5 ? v.a : at(5) ? 3 : 8, b = end > 0.5 ? v.b : at(5) ? 2 : 4, slots = (a * b) / gcd(a, b), both = gcd(a, b), lateShow = end && end < 1 ? abs(2 * end - 1) : at(5) && at(5) < 1 ? abs(2 * at(5) - 1) : 1, a0 = at(5) && at(5) < 0.5 ? 8 : a, b0 = at(5) && at(5) < 0.5 ? 4 : b, prog = at(5) ? 1 : at(4), sl = (a0 * b0) / gcd(a0, b0); range(sl + 1, (i) => g.line([[px((4 * i) / sl), 48], [px((4 * i) / sl), 196]], { c: 'faint', w: 1.5, o: prog * lateShow })); range(a0, (i) => block((4 * i) / a0, 4 / a0, 60, 46, 'blue', during(prog, 0.15 + (0.6 * i) / a0, 0.3 + (0.6 * i) / a0) * lateShow, a0 < 9 ? i + 1 : '')); range(b0, (i) => block((4 * i) / b0, 4 / b0, 138, 46, 'pink', during(prog, 0.15 + (0.6 * i) / b0, 0.3 + (0.6 * i) / b0) * lateShow, b0 < 9 ? i + 1 : '')); range(gcd(a0, b0), (i) => { const x = px((4 * i) / gcd(a0, b0)) + 1.5, o = during(prog, 0.15 + (0.6 * i) / gcd(a0, b0), 0.35 + (0.6 * i) / gcd(a0, b0)) * lateShow; g.line([[x, 54], [x, 190]], { c: 'yellow', w: 4, o }); g.dot([x, 54], { c: 'yellow', r: 6, o }); });
        const o = during(prog, 0.8, 1) * lateShow; if (at(5) !== 0 || at(4)) { word(g, `right hand: ${a0}`, 24, 220, { c: 'blue', o }); word(g, `left hand: ${b0}`, 140, 220, { c: 'pink', o }); word(g, `struck together: ${plural(at(5) < 0.5 && at(5) ? 4 : both, 'time')}`, 24, 248, { c: 'yellow', size: 15, o }); word(g, `a grid of ${at(5) < 0.5 && at(5) ? 8 : slots} slots fits both`, 24, 276, { o }); } }
    },
  },
  6: {
    title: 'The staff is a keyboard on its side', ...pixels,
    beats: [
      { say: 'Written music is a ladder of five lines. Notes sit on the lines and in the spaces between.' },
      { say: 'Each place, line or space, is the next white key. Climb the ladder and you walk to the right on the keyboard.', move: 7 },
      { say: 'The ladder alone doesn’t say where it starts. The clef does. The treble clef curls round one line and says: this is G.' },
      { say: 'The bass clef starts lower, for the left hand. Its two dots sit either side of the line for F.', move: 4 },
      { say: 'One place is left between the two staffs. It gets a short line of its own, a ledger line, and it is middle C.' },
      { say: 'Black keys have no place of their own. F♯ sits exactly where F does, with a sharp sign in front of it.', move: 4 },
      { say: 'Move the note, and name it before you read the answer. Beyond the lines, short ledger lines carry on the ladder.' },
    ],
    controls: [slider('d', 'places from middle C', -14, 7, 1, 5, (x) => minus(x)), slider('i', 'second note above', 0, 7, 1, 2)],
    draw(g, at, v) {
      const end = at(6), low = at(3), cy = mix(150, 104, low), st = 6.2, Y = (d) => cy - st * d, midi = (d) => 60 + 12 * floor(d / 7) + MAJOR[mod(d, 7)], letter = (d) => 'CDEFGAB'[mod(d, 7)], b = board(36, 84, 14, 222, 372, 66), name = (d) => `${letter(d)}${4 + floor(d / 7)}`;
      const lines = (ds, o) => ds.forEach((d, i) => g.line([[70, Y(d)], [330, Y(d)]], { c: 'soft', w: 1.5, upto: during(o, i / 8, i / 8 + 0.5) })); lines([2, 4, 6, 8, 10], at(0)); lines([-2, -4, -6, -8, -10], low); g.line([[70, Y(4)], [330, Y(4)]], { c: 'yellow', w: 2.5, o: at(2) * (1 - 0.5 * end) }); g.line([[70, Y(-4)], [330, Y(-4)]], { c: 'pink', w: 2.5, o: low * (1 - 0.5 * end) }); word(g, 'G line', 20, Y(4), { c: 'yellow', o: at(2) }); word(g, 'F line', 20, Y(-4), { c: 'pink', o: low }); word(g, 'treble', 340, Y(6), { c: 'yellow', o: at(2) }); word(g, 'bass', 340, Y(-6), { c: 'pink', o: low });
      const ledger = (d, x, o) => { for (let k = 12; k <= d; k += 2) g.line([[x - 13, Y(k)], [x + 13, Y(k)]], { c: 'soft', w: 1.5, o }); for (let k = -12; k >= d; k -= 2) g.line([[x - 13, Y(k)], [x + 13, Y(k)]], { c: 'soft', w: 1.5, o }); if (d === 0) g.line([[x - 13, Y(0)], [x + 13, Y(0)]], { c: 'soft', w: 1.5, o }); }, note = (d, x, c, o, s) => { ledger(d, x, o); g.dot([x, Y(d)], { c, r: 6, o }); if (s) g.text(s, [x, Y(d) - 14], { size: 12, c, o }); };
      const climb = at(1) * (1 - during(at(2), 0, 0.6)), step = min(8, floor(at(1) * 8.999)); let hot = [];
      if (at(1) && climb > 0) { range(step + 1, (i) => note(i + 2, 96 + i * 26, i === step ? 'pink' : 'blue', at(2) ? climb : 1)); if (!at(2)) hot = range(step + 1, (i) => [midi(i + 2), i === step ? 'pink' : 'blue', 0.7]); range(step + 1, (i) => g.text(letter(i + 2), [96 + i * 26, Y(-1.6)], { size: 13, c: i === step ? 'pink' : 'blue', o: at(2) ? climb : 1 })); }
      if (at(2) && !end) { note(4, 130, 'yellow', at(2) * (1 - during(at(5), 0, 0.3))); hot.push([midi(4), 'yellow', at(2) * (1 - during(at(5), 0, 0.3))]); if (low) { note(-4, 130, 'pink', low * (1 - during(at(5), 0, 0.3))); hot.push([midi(-4), 'pink', low * (1 - during(at(5), 0, 0.3))]); } const m = at(4) * (1 - during(at(5), 0, 0.3)); if (m) { note(0, 200, 'green', m); word(g, 'middle C', 222, Y(0), { c: 'green', o: m }); hot.push([60, 'green', m]); } }
      if (at(5) && !end) { const s = during(at(5), 0.2, 0.55), q = during(at(5), 0.55, 1); note(3, 150, 'blue', s); word(g, 'F', 150, Y(0), { align: 'center', c: 'blue', o: s }); note(3, 236, 'pink', q); g.text('♯', [221, Y(3)], { size: 18, c: 'pink', o: q }); word(g, 'F♯', 236, Y(0), { align: 'center', c: 'pink', o: q }); hot.push([65, 'blue', s], [66, 'pink', q]); }
      if (end) { const d = v.d, e = d + v.i; hot = [[midi(d), 'blue', end]]; note(d, 170, 'blue', end); if (v.i) { note(e, 214, 'pink', end); hot.push([midi(e), 'pink', end]); } }
      keys(g, b, max(at(1), 0.001), (m) => { const f = hot.find(([k]) => k === m); return f ? [f[1], f[2]] : null; }); const ord = ['', '', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'octave']; if (end) { word(g, name(v.d), 340, 20, { c: 'blue', size: 17, o: end }); if (v.i) { word(g, name(v.d + v.i), 340, 42, { c: 'pink', size: 17, o: end }); word(g, ord[v.i + 1], 340, 104, { c: 'yellow', size: 13, o: end }); } }
    },
  },
  7: {
    title: 'A tune is a shape', ...pixels,
    beats: [
      { say: 'The opening of Ode to Joy, drawn as blocks: higher means higher in pitch, and wider means held for longer.', move: 5 },
      { say: 'Measure each move. Nearly all are to the next note of the scale or no move at all, which is why it is easy to sing.' },
      { say: 'Slide the whole tune up. Every note has a new name, but every move is the same, so it is the same tune.', move: 5 },
      { say: 'Now put chords underneath. Each chord contains the melody note it starts with, and two chords are enough for this line.', move: 5 },
      { say: 'Slide it all together. The letters change, but the numerals don’t: the chords keep their places in the key.', move: 5 },
      { say: 'Choose a key. What stays the same is what your ear calls the tune.' },
    ],
    controls: [slider('t', 'half steps up', -5, 7, 1, -2, (x) => minus(x))],
    draw(g, at, v) {
      const end = at(5), up = end ? mix(0, v.t, end) : at(4) ? 7 * (1 - at(4)) : 7 * at(2), final = end ? (end > 0.98 ? v.t : 99) : at(4) ? (at(4) > 0.98 ? 0 : 99) : at(2) ? (at(2) > 0.98 ? 7 : 99) : 0, tune = [[4, 1], [4, 1], [5, 1], [7, 1], [7, 1], [5, 1], [4, 1], [2, 1], [0, 1], [0, 1], [2, 1], [4, 1], [4, 1.5], [2, 0.5], [2, 2]], total = 16, x0 = 22, w = 356, px = (t) => x0 + (t * w) / total, Y = (p) => 150 - 7 * p, calm = final !== 99, key = calm ? mod(final, 12) : 0, names = [5, 10, 3, 8, 1].includes(key) ? FLAT : SHARP; let t = 0; const notes = tune.map(([p, len], i) => { const n = { p, len, t, i }; t += len; return n; });
      range(5, (i) => g.line([[px(i * 4), 26], [px(i * 4), 212]], { c: i % 4 ? 'faint' : 'soft', w: 1.5, o: min(1, 3 * at(0)) }));
      if (up || end) notes.forEach((n) => g.rect(px(n.t) + 1, Y(n.p) - 5, (n.len * w) / total - 2, 10, { c: 'soft', w: 1, fill: 0.05, o: 0.6 - 0.35 * end })); g.line(notes.map((n) => [px(n.t + n.len / 2), Y(n.p + up)]), { c: 'blue', w: 1.5, o: 0.7 * at(1) }); notes.forEach((n) => { const o = clamp(at(0) * 16 - n.t); g.rect(px(n.t) + 1, Y(n.p + up) - 5, (n.len * w) / total - 2, 10, { c: 'blue', w: 0, fill: 0.95, o }); g.text(names[mod(n.p + key, 12)], [px(n.t + n.len / 2), Y(n.p + up) - 14], { size: 12, c: 'ink', o: calm ? o : 0 }); });
      const o = at(1); notes.slice(1).forEach((n, i) => { const d = n.p - notes[i].p, q = during(o, i / 18, i / 18 + 0.25); g.text(d > 0 ? `+${d}` : minus(d), [px(n.t + n.len / 2), 176], { size: 12, c: d ? 'yellow' : 'soft', o: q }); }); word(g, 'moves, in half steps', 28, 196, { size: 12, c: 'yellow', o });
      const triads = [[0, 4, 0, 'I'], [4, 4, 7, 'V'], [8, 4, 0, 'I'], [12, 1.5, 0, 'I'], [13.5, 2.5, 7, 'V']], c = at(3); triads.forEach(([s, len, r, num], i) => { const q = during(c, i / 7, i / 7 + 0.4); g.rect(px(s) + 1.5, 216, (len * w) / total - 3, 44, { c: num === 'I' ? 'green' : 'pink', w: 1.5, fill: 0.22, o: q }); g.text(num, [px(s + len / 2), 228], { size: 15, c: 'ink', bold: true, o: q }); g.text(names[mod(r + key, 12)], [px(s + len / 2), 248], { size: 13, c: num === 'I' ? 'green' : 'pink', o: calm ? q : 0 }); });
      word(g, `key: ${names[key]} major`, 22, 14, { c: 'ink', size: 14, o: calm ? 1 : 0 }); word(g, 'four bars of four beats', 378, 14, { align: 'right', size: 12, o: at(0) }); word(g, 'the letters move, the numerals and the moves stay', 200, 282, { align: 'center', c: 'green', o: at(4) });
    },
  },
};
