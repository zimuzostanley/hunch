// Chapter 1: one message down a stack and up another, and why the last check belongs at the ends.
import { clamp, during, mix } from '../stage.js';
import { lesson, slide, box, words, cross } from './lib.js';

const LAYERS = ['App', 'TCP', 'IP', 'Link', 'Wire'], PARTS = [['Eth', 14, 'pink'], ['IP', 20, 'green'], ['TCP', 20, 'blue'], ['data', 6, 'yellow'], ['FCS', 4, 'pink']];
lesson('1.1', 'Down one stack, across, and up the other', [
  'A program on A hands six bytes to TCP. They have to reach a program on B.',
  ['Each layer wraps what it is given in a header of its own and passes it down. 6 bytes become 26, then 46, then 64.', 4],
  'Only the bottom is a real path. The 64 bytes cross the wire once.',
  ['On B each layer reads the header meant for it, removes it, and passes the rest up. Six bytes come out.', 4],
  'So every layer behaves as if it spoke straight across to its twin. Those dashed lines are the protocols.',
  'The wrapping is 58 bytes whatever is inside. Slide the payload from six bytes, the least that fills a frame, to a full packet.',
], [slide('p', 'payload bytes', 6, 1460, 6)], (g, at, v) => {
  const end = at(5), y = (i) => 34 + i * 34, down = at(1), over = at(2), up = at(3), peers = at(4) * (1 - end);
  for (const [x, name] of [[110, 'A'], [290, 'B']]) { g.text(name, [x, 14], { c: 'soft', size: 13, bold: true, o: 1 - end }); LAYERS.forEach((s, i) => box(g, [x, y(i)], 76, 24, s, { c: 'soft', o: 1 - end, size: 12 })); }
  g.line([[148, y(4)], [252, y(4)]], { c: 'soft', w: 2, o: 1 - end });
  for (let i = 1; i < 4; i++) { g.line([[150, y(i)], [250, y(i)]], { c: 'blue', dash: true, w: 1.5, o: peers }); }
  g.text('protocols', [200, y(2) - 12], { c: 'blue', size: 12, o: peers });
  // The message, wherever it is: 0..4 going down A, then across, then 4..0 going up B.
  const depth = up > 0 ? 4 * (1 - up) : 4 * down, x = up > 0 ? 352 : mix(48, 352, over), wraps = clamp(Math.floor(depth + 0.25), 0, 3), here = [x, y(depth) + (over > 0 && over < 1 ? -4 * Math.sin(over * Math.PI) : 0)];
  if (!end) { const w = 12 + wraps * 12; g.rect(here[0] - w / 2, here[1] - 8, w, 16, { c: 'yellow', fill: 0.9, w: 0, o: at(0) }); for (let k = 0; k < wraps; k++) { const c = ['blue', 'green', 'pink'][k]; g.rect(here[0] - w / 2 + (wraps - 1 - k) * 6, here[1] - 8, 6, 16, { c, fill: 0.95, w: 0 }); if (k === 2) g.rect(here[0] + w / 2 - 6, here[1] - 8, 6, 16, { c, fill: 0.95, w: 0 }); } }
  // The frame, drawn to scale underneath.
  const p = end ? v.p : 6, sizes = PARTS.map(([s, b]) => (s === 'data' ? p : b)), all = sizes.reduce((a, b) => a + b, 0), shown = (i) => (end ? 1 : [wraps >= 3, wraps >= 2, wraps >= 1, at(0) > 0.5, wraps >= 3][i] ? 1 : 0), px = 340 / (end ? all : 64); let left = 30;
  const top = mix(214, 120, end);
  PARTS.forEach(([s, , c], i) => { const w = sizes[i] * px; if (shown(i)) { g.rect(left, top, w, mix(28, 44, end), { c, fill: 0.8, w: 0 }); if (!end) g.text(['Eth 14', 'IP 20', 'TCP 20', '6', '4'][i], [left + w / 2, top + 14], { size: 11, c: 'back', bold: true }); } left += w; });
  const have = sizes.reduce((a, b, i) => a + (shown(i) ? b : 0), 0);
  g.text(`${have} bytes`, [200, 262], { c: 'ink', size: 14, bold: true, o: at(0) * (1 - end) });
  g.text('Ethernet 14,  IP 20,  TCP 20,  check 4', [200, 284], { c: 'soft', size: 12, o: during(down, 0.8, 1) * (1 - end) });
  g.text(`${all} bytes on the wire`, [200, 84], { c: 'ink', size: 15, bold: true, o: end });
  g.text(`${Math.round((5800 / all) * 10) / 10}% of it is wrapping`, [200, 196], { c: 'pink', size: 15, bold: true, o: end });
  g.text('yellow is the payload', [200, 222], { c: 'yellow', size: 12, o: end });
});

const SPOTS = ['A’s driver', 'link 1', 'inside R1', 'link 2', 'inside R2', 'link 3', 'B’s disk'];
lesson('1.2', 'Why the last check belongs at the ends', [
  'A file goes from A to B through two routers. Every link has its own error check, and a damaged frame is sent again.',
  'Noise flips a bit on the second link. The check at R2 fails, R1 sends the frame again, and nothing is lost.',
  ['Now a bit flips inside R2, in memory. R2 builds the next frame from the damaged bytes, with a correct check over them.', 4],
  'Every link reports success. B stores a file that is wrong, and nobody knows.',
  'So A sends a checksum of the whole file, and B compares it with what it stored. This check sees damage done anywhere on the way.',
  'The end check is the one correctness rests on. Link checks only make repairs cheaper. Move the damage and see who notices.',
], [slide('w', 'where the damage is', 0, 6, 4, 1, (x) => SPOTS[x])], (g, at, v) => {
  const end = at(5), X = [50, 150, 250, 350], names = ['A', 'R1', 'R2', 'B'], y = 96, w = end ? v.w : at(2) > 0 ? 4 : 3, onLink = w % 2 === 1, hurt = end ? 1 : at(2) > 0 ? during(at(2), 0.2, 0.5) : during(at(1), 0.2, 0.5), spot = w % 2 ? (X[(w - 1) / 2] + X[(w + 1) / 2]) / 2 : X[w / 2];
  for (let i = 0; i < 3; i++) g.line([[X[i] + 20, y], [X[i + 1] - 20, y]], { c: 'soft', w: 2 });
  names.forEach((s, i) => box(g, [X[i], y], 40, 30, s, { c: 'soft', size: 13 }));
  // The file's journey: it stops at each node in turn.
  const go = end ? 1 : at(3) > 0 ? 1 : at(2) > 0 ? at(2) : at(1) > 0 ? at(1) : at(0), px = mix(X[0], X[3], go), wrongNow = hurt > 0 && px >= spot - 1 && !(onLink && !end && at(2) === 0) && !(end && onLink);
  if (at(0) > 0) box(g, [px, y - 34], 34, 16, 'file', { c: wrongNow ? 'red' : 'yellow', fill: 0.85, textc: 'back', w: 0 });
  if (at(0) > 0 && (at(1) > 0 || end)) cross(g, [spot, y - (onLink ? 0 : 26)], 7, { c: 'red', w: 3, o: hurt });
  // Link checks: a link catches the damage only when it was done on that link.
  for (let i = 0; i < 3; i++) { const mid = (X[i] + X[i + 1]) / 2, seen = clamp((go * 3 - i) * 2), caught = onLink && (w - 1) / 2 === i && (end || at(1) > 0);
    g.text(caught ? 'resend' : 'ok', [mid, y + 24], { c: caught ? 'yellow' : 'green', size: 12, bold: true, o: seen }); }
  g.text('link checks', [200, y + 46], { c: 'soft', size: 12, o: at(0) });
  const silent = !onLink && w < 6 || w === 6, fileBad = end ? !onLink : at(2) >= 1;
  box(g, [X[3], 178], 76, 24, fileBad ? 'file wrong' : 'file right', { c: fileBad ? 'red' : 'green', size: 12, o: end ? 1 : Math.max(during(at(1), 0.9, 1) * (1 - at(2)), at(3)) });
  // The end-to-end check.
  const e = Math.max(at(4), end); g.line([[X[0], 222], [X[3], 222]], { c: 'blue', w: 2, dash: true, upto: e }); g.text('checksum of the whole file', [200, 238], { c: 'blue', size: 12, o: e });
  g.text(fileBad ? 'mismatch: send it again' : 'match', [200, 262], { c: fileBad ? 'yellow' : 'green', size: 14, bold: true, o: during(e, 0.6, 1) });
  words(g, silent && end ? 'no link check saw it' : '', 14, 286, { c: 'red', size: 12, o: end });
  g.text(end ? SPOTS[w] : '', [spot, 40], { c: 'red', size: 12, o: end, dx: spot < 70 ? 16 : spot > 330 ? -16 : 0 });
});
