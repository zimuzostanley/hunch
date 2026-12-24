// Chapter 2: gradients by machine, and chance.
import { F, K, N, bars, box, chart, code, during, film, gauss, left, mix, noise, range, slide, step, words } from './lib.js';
const L = {}, add = film(L); export default L;

add(2, 'Slopes flow backwards', [
  'A small calculation: u = a + b, then f = u times b. Values run from left to right.',
  'We ask how f reacts to each input. Start at the end: f reacts to itself with slope 1.',
  'A product passes the slope on times the other factor. So u gets the value of b, and b gets the value of u.',
  'A sum passes the slope on unchanged. Both a and b receive what u had.',
  'b was used twice, so two slopes arrive there. They add: moving b moves f along both ways at once.',
  'Change a and b. The blue numbers are values, the yellow ones slopes. Try to make the slope of b zero.',
], [slide('a', '$a$', -5, 5, 2), slide('b', '$b$', -5, 5, 3)], (g, at, v, { hand }) => {
  const a = hand ? v.a : 2, b = hand ? v.b : 3, u = a + b, f = u * b, P = { a: [55, 80], b: [55, 215], u: [185, 110], f: [330, 165] };
  const edge = (p, q, s, d) => { g.line([P[p], P[q]], { c: 'faint', w: 2.5, upto: during(at(0), d, d + 0.4) }); if (s) g.arrow(mix(P[q], P[p], 0.2), mix(P[q], P[p], 0.78), { c: 'yellow', w: 2.5, upto: s }); };
  edge('u', 'f', at(2), 0.5); edge('b', 'f', at(2), 0.5); edge('a', 'u', at(3), 0.2); edge('b', 'u', at(3), 0.2);
  const node = (n, val, slope, on, d) => { g.node(n, P[n], { c: n === 'f' ? 'green' : n === 'u' ? 'pink' : 'blue', r: 17, size: 16 }); words(g, `= ${N(val)}`, P[n][0], P[n][1] - 28, { c: 'blue', size: 15, o: during(at(0), d, d + 0.3) }); words(g, `slope ${N(slope)}`, P[n][0], P[n][1] + 30, { c: 'yellow', size: 14, o: on }); };
  node('a', a, b, at(3), 0); node('b', b, at(4) > 0.5 ? u + b : u, at(2), 0); node('u', u, b, at(2), 0.3); node('f', f, 1, at(1), 0.6);
  words(g, `${N(u)} straight, ${N(b)} through u`, 125, 272, { c: 'soft', o: at(4) }); words(g, 'plus', 128, 58, { o: at(0) }); words(g, 'times', 268, 105, { o: at(0) });
});

add('2.1', 'From which end to multiply', [
  'Three layers one after the other: many inputs, then fewer numbers, then one loss. Each has a table of slopes.',
  'The slope of the loss in every input is the product of the three tables. The order of multiplying is ours to choose.',
  'Starting from the input side, a big table is carried along: every input, against every number of the next layer.',
  'Starting from the loss, only one row is carried. That is reverse mode, or backpropagation.',
  'The price is memory: the values of every layer must wait until the backward run reaches it. Keeping only some, and computing the rest again, saves room.',
  'Add inputs. The red cost runs away from the green one.',
], [slide('n', 'inputs', 10, 200, 60, 10)], (g, at, v, { hand }) => {
  const n = hand ? v.n : 60, a = 40, b = 20, fwd = b * a * n + b * n, back = b * a + a * n, w = 16 + n * 0.55;
  const T = [[95, 10, b, 'yellow', '1 x 20', 0], [40 + 95, b * 1.2, a * 1.2, 'pink', '20 x 40', 0.25], [200 + 25, a * 1.2, w, 'blue', `40 x ${n}`, 0.5]];
  T.forEach(([x, h, ww, c, s, d]) => { const o = during(at(0), d, d + 0.5), x1 = x === 95 ? 60 : x === 135 ? 115 : 195; g.rect(x1, 90 - h / 2, x === 95 ? 24 : ww, h, { c, fill: 0.35, o }); words(g, s, x1 + (x === 95 ? 12 : ww / 2), 90 + 38, { c, o, size: 12 }); });
  const inn = hand ? 1 : at(2), out = hand ? 1 : at(3); g.arrow([330, 42], [120, 42], { c: 'red', upto: hand ? 0 : at(2) * (1 - at(3)) }); g.arrow([60, 42], [270, 42], { c: 'green', upto: hand ? 1 : at(3) });
  words(g, 'loss side', 60, 22, { o: at(1) }); words(g, 'input side', 320, 22, { o: at(1) });
  const s = 230 / (b * a * 200 + b * 200); [[fwd, 'red', inn, 'from the input', 170], [back, 'green', out, 'from the loss', 205]].forEach(([c, col, o, name, y]) => { words(g, name, 20, y, { o, ...left }); g.rect(118, y - 9, Math.max(2, c * s * o), 18, { c: col, fill: 0.7, w: 0, o: o ? 1 : 0 }); words(g, K(c * o), 126 + Math.max(2, c * s * o), y, { c: 'ink', o, ...left }); });
  range(8, (i) => box(g, '', 60 + i * 34, 238, 28, 22, { c: 'pink', o: hand ? 0 : during(at(4), i / 10, i / 10 + 0.2), fill: i % 3 === 2 || at(4) < 0.8 ? 0.5 : 0.05 })); words(g, 'stored values of the layers: keep a few, rebuild the rest', 196, 276, { o: hand ? 0 : at(4), size: 12 });
});

add('2.2', 'The gradient record', [
  'While y = x times x is computed, a recorder notes each step and what it needs for the way back.',
  'Calling backward reads the record from its end. At x = 3 the slope 6 is written into x.grad.',
  'Compute y again, call backward again, and the new slope is added to what was there: 12. That is meant for shared weights, and a trap in a training loop.',
  'So a loop clears the slot before each step. Then only the newest slope counts.',
  'detach cuts the record. The number goes on into z, but no slope comes back through the cut: y counts as a constant, and x.grad stays empty.',
  'Compute y and call backward several times without clearing, and see how far off the slope gets.',
], [slide('n', 'calls', 0, 6, 2)], (g, at, v, { hand }) => {
  const grad = hand ? 6 * v.n : at(4) ? '' : at(3) > 0.5 ? 6 * (at(3) > 0.9 ? 1 : 0) : at(2) > 0.7 ? 12 : at(1) > 0.8 ? 6 : 0, cut = hand ? 0 : at(4);
  ['x = 3', 'y = x * x', 'z = 2 * y'].forEach((s, i) => { const x = 25 + i * 125, o = during(at(0), i / 4, i / 4 + 0.4); box(g, s, x, 50, 100, 40, { c: ['blue', 'pink', 'green'][i], o: i === 2 ? cut : o }); if (i === 1) g.arrow([125, 70], [150, 70], { c: 'soft', w: 2, o }); });
  g.arrow([250, 70], [275, 70], { c: 'soft', w: 2, o: cut }); g.line([[262, 40], [262, 100]], { c: 'red', w: 4, upto: cut }); words(g, 'detach', 262, 116, { c: 'red', o: cut });
  box(g, 'record: slope is x + x', 25, 135, 225, 34, { c: 'soft', o: during(at(0), 0.6, 1) }); const run = hand ? 0 : at(3) ? at(3) : at(2) || at(1); g.arrow([200, 190], [90, 190], { c: 'yellow', upto: run * (cut ? 0 : 1) }); words(g, 'backward', 240, 190, { c: 'yellow', o: hand ? 1 : at(1) }); g.arrow([385, 190], [297, 190], { c: 'yellow', upto: cut }); g.line([[288, 176], [288, 204]], { c: 'red', w: 4, o: cut });
  code(g, 'x.grad', 95, 232, { o: at(1) }); box(g, String(grad), 140, 214, 60, 36, { c: grad === 6 ? 'green' : !grad ? 'soft' : 'red', size: 18, o: at(1) }); words(g, grad === '' ? 'nothing arrives' : grad === 6 ? 'the true slope' : grad === 0 ? 'cleared' : `${grad / 6} slopes added up`, 215, 232, { ...left, c: grad === 6 ? 'green' : 'soft', o: at(1) });
});

const PEOPLE = 1000;
add('2.3', 'What a positive test means', [
  'A thousand people, one dot each. Ten of them are ill: the red ones.',
  'A test finds nine of the ten. So far so good.',
  'It also flags one healthy person in ten. Of 990, that makes 99 yellow dots.',
  'Now look only at the flagged. Nine are ill among 108: the chance is about one in twelve.',
  'A second test helps if its mistakes fall on other people. Then only about ten of the healthy are flagged twice.',
  'Change how common the illness is. The test stays the same; what a positive result means does not.',
], [slide('p', 'ill of 1000', 5, 300, 10, 5)], (g, at, v, { hand }) => {
  const ill = hand ? v.p : 10, tp = Math.round(ill * 0.9), fp = Math.round((PEOPLE - ill) * 0.1), two = hand ? 0 : at(4), tp2 = 8, fp2 = 10, only = hand ? 1 : at(3);
  range(PEOPLE, (k) => { const i = k % 40, j = Math.floor(k / 40), sick = k < ill, pos = sick ? k < tp : (k - ill) < fp, still = sick ? k < tp2 : k - ill < fp2; const seen = during(at(0), j / 40, j / 40 + 0.4) * (1 - only * (pos ? 0 : 0.85)) * (pos && !still ? 1 - 0.8 * two : 1), flagged = sick ? at(1) : at(2);
    const c = sick ? 'red' : pos && flagged > during(i / 40, 0, 1) * 0.5 + 0.1 ? 'yellow' : 'soft', p = [24 + i * 9, 24 + j * 8]; g.dot(p, { c, r: sick ? 3.2 : 2.6, o: seen * (c === 'soft' ? 0.55 : 1) }); if (sick && pos && flagged > 0.5) g.dot(p, { c: 'red', r: 5, ring: true, w: 1.5, o: seen }); });
  words(g, `${tp} ill found`, 24, 238, { c: 'red', o: at(1), ...left }); words(g, `${fp} healthy flagged`, 130, 238, { c: 'yellow', o: at(2), ...left });
  words(g, two > 0.5 ? 'flagged twice: about 8 ill and 10 healthy' : `ill among the flagged: ${tp} of ${tp + fp}, or ${F((100 * tp) / (tp + fp), 0)}%`, 200, 268, { c: 'ink', size: 15, o: only });
});

const U = noise(5), DOTS = range(200, (i) => [i, gauss(U)]);
add('2.4', 'What more data cannot cure', [
  'Readings of one quantity scatter about its true value. Each dot is one reading.',
  'The average of the first few is a poor guess: the inner band shows how far it may be off.',
  'More readings narrow the band, but slowly: four times the data for half the width.',
  'The next single reading is another matter. It scatters as widely as ever: the outer band.',
  'The first kind of doubt is ours, and data removes it. The second belongs to the world, and stays.',
  'Slide the number of readings. Watch which band moves.',
], [slide('n', 'readings', 4, 200, 25)], (g, at, v, { hand }) => {
  const n = hand ? v.n : at(2) ? step(4, 200, at(2)) : 4, m = DOTS.slice(0, n).reduce((a, d) => a + d[1], 0) / n, e = 1 / Math.sqrt(n);
  chart(g, [30, 35, 340, 190], [-2, 202, -3.4, 3.4], (p) => {
    const o3 = at(3); p.rect(-2, m - Math.sqrt(1 + e * e), 204, 2 * Math.sqrt(1 + e * e), { c: 'pink', fill: 0.18, w: 1.5, o: o3 }); p.rect(-2, m - e, 204, 2 * e, { c: 'blue', fill: 0.45, w: 1.5, o: at(1) });
    DOTS.forEach(([x, y], i) => { const q = i < n ? 1 : at(2) || hand ? 0 : 0.25; p.dot([x, y], { c: 'ink', r: 2.6, o: q * during(at(0), i / 400, i / 400 + 0.4) }); });
  }, { zero: true, yname: 'reading', xname: 'number of the reading' });
  words(g, `our guess: off by about ${F(e)}`, 30, 284, { c: 'blue', o: at(1), ...left }); words(g, `one new reading: ${F(Math.sqrt(1 + e * e))}`, 370, 284, { c: 'pink', o: at(3), align: 'right' }); words(g, 'ours', 340, 14, { c: 'blue', o: hand ? 0 : at(4) }); words(g, "the world's", 270, 14, { c: 'pink', o: hand ? 0 : at(4) });
});
void bars; void mix;
