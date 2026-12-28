// Handwriting as strokes: what the eraser touches, and where a long page is cut into pictures.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bounds, cuts, touches } from '../site/ask/ink.js';
const line = (x, y, a, b) => [x, y, 2, a, b, 2];
test('the eraser takes what it passes over, and nothing else', () => {
  const s = line(0, 0, 100, 0); assert.ok(touches(s, [50, -30], [50, 30], 1), 'crossed between two points, fast'); assert.ok(touches(s, [50, 5], [50, 5], 6)); assert.ok(!touches(s, [50, 20], [80, 20], 10)); assert.ok(!touches(s, [130, 0], [150, 0], 10)); assert.ok(touches([5, 5, 3], [0, 5], [10, 5], 2), 'a dot'); assert.ok(touches(s, [100, 0], [100, 0], 1));
});
test('a long page is cut between its lines of writing', () => {
  const ink = Array.from({ length: 60 }, (_, i) => line(0, i * 60, 300, i * 60 + 30)), all = cuts(ink, 1000), [, top, , bottom] = bounds(ink); assert.ok(all.length >= 4 && all.length <= 6); assert.equal(all[0][0], top); assert.equal(all.at(-1)[1], bottom);
  all.forEach(([a, b], i) => { assert.ok(b - a <= 1000); if (i) assert.equal(a, all[i - 1][1]); if (i) assert.ok(ink.every((s) => !(s[1] < a && s[4] > a)), 'no line is cut through'); }); assert.equal(cuts(ink.slice(0, 3), 1000).length, 1);
  assert.ok(cuts([line(0, 0, 0, 5000)], 1000).length >= 5, 'a line all the way down is cut where it must be');
});
