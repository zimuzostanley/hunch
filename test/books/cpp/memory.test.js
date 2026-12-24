// The memory model used for the keys of chapter 12, against the well-known small programs and against plain interleaving.
import test from 'node:test';
import assert from 'node:assert/strict';
import { interleave, outcomes } from '../../../site/books/cpp/memory.js';

const W = (loc, o = 'relaxed', v = 1) => ({ k: 'W', loc, v, o }), R = (loc, o = 'relaxed') => ({ k: 'R', loc, o }), F = { k: 'F' }, can = (t, res, yes) => assert.equal(outcomes(t).includes(res), yes, `${JSON.stringify(t)} gives ${res}`);

test('store buffering: both loads see 0 unless all four are seq_cst, or a fence stands in each thread', () => {
  can([[W('x'), R('y')], [W('y'), R('x')]], '0 0', true); can([[W('x', 'release'), R('y', 'acquire')], [W('y', 'release'), R('x', 'acquire')]], '0 0', true);
  can([[W('x', 'seq_cst'), R('y', 'seq_cst')], [W('y', 'seq_cst'), R('x', 'seq_cst')]], '0 0', false); can([[W('x', 'seq_cst'), R('y', 'acquire')], [W('y', 'seq_cst'), R('x', 'seq_cst')]], '0 0', true);
  can([[W('x'), F, R('y')], [W('y'), F, R('x')]], '0 0', false); can([[W('x'), F, R('y')], [W('y'), R('x')]], '0 0', true); can([[W('x'), F, R('y')], [W('y', 'seq_cst'), R('x', 'seq_cst')]], '0 0', false);
});
test('message passing needs release and acquire', () => {
  for (const [s, l, yes] of [['relaxed', 'relaxed', true], ['release', 'relaxed', true], ['relaxed', 'acquire', true], ['release', 'acquire', false], ['seq_cst', 'acquire', false], ['release', 'seq_cst', false]]) can([[W('x'), W('y', s)], [R('y', l), R('x')]], '1 0', yes);
  can([[W('x'), F, W('y')], [R('y'), F, R('x')]], '1 0', false); can([[W('x'), F, W('y')], [R('y', 'acquire'), R('x')]], '1 0', false); can([[W('x'), W('y')], [R('y'), F, R('x')]], '1 0', true);
});
test('load buffering is allowed for relaxed, and stopped by one release and acquire pair', () => { can([[R('x'), W('y')], [R('y'), W('x')]], '1 1', true); can([[R('x'), W('y', 'release')], [R('y', 'acquire'), W('x')]], '1 1', false); can([[R('x'), W('y', 'release')], [R('y'), W('x', 'release')]], '1 1', true); });
test('one variable never goes back, whatever the order', () => { can([[W('x')], [R('x'), R('x')]], '1 0', false); assert.deepEqual(outcomes([[W('x', 'relaxed', 1), W('x', 'relaxed', 2)], [R('x'), R('x')]]), ['0 0', '0 1', '0 2', '1 1', '1 2', '2 2']); can([[W('x'), R('x')]], '0', false); });
test('two readers may see two independent stores in different order, but not with seq_cst', () => { const t = (l, s) => [[W('x', s)], [W('y', s)], [R('x', l), R('y', l)], [R('y', l), R('x', l)]]; can(t('acquire', 'release'), '1 0 1 0', true); can(t('seq_cst', 'seq_cst'), '1 0 1 0', false); });
// The first store may stay relaxed: the load of x in the second thread happens before the load of x in the third, and that is enough (read-read coherence).
test('news goes on through a third thread, if y is stored with release and loaded with acquire', () => { const t = (s, l) => [[W('x')], [R('x'), W('y', s)], [R('y', l), R('x')]]; can(t('release', 'acquire'), '1 1 0', false); can(t('relaxed', 'acquire'), '1 1 0', true); can(t('release', 'relaxed'), '1 1 0', true); });
test('with seq_cst everywhere the model gives exactly what taking turns gives', () => {
  let n = 0; const ops = [W('x', 'seq_cst'), W('y', 'seq_cst', 2), R('x', 'seq_cst'), R('y', 'seq_cst'), W('x', 'seq_cst', 3)], pairs = ops.flatMap((a) => ops.map((b) => [a, b])), step = (e, id) => (e.k === 'W' ? (s) => { s.m[e.loc] = e.v; } : (s) => { s.r[id] = s.m[e.loc]; });
  for (const a of pairs) for (const b of pairs) { const t = [a, b, ...(n++ % 5 === 0 ? [[ops[n % 4]]] : [])]; let id = 0; const ts = t.map((l) => l.map((e) => step(e, e.k === 'R' ? id++ : -1))); assert.deepEqual(outcomes(t), interleave(ts, { m: { x: 0, y: 0 }, r: Array(id).fill(0) }, (s) => s.r.join(' ')).out.sort(), JSON.stringify(t)); }
});
test('taking turns: a lost update, and two locks taken crosswise', () => {
  const add = [(s, o) => { o.r = s.x; }, (s, o) => { s.x = o.r + 1; }]; assert.deepEqual(interleave([add, add], { x: 0 }, (s) => s.x).out.sort(), [1, 2]);
  const lock = (m) => ({ ready: (s) => !s[m], go: (s) => { s[m] = 1; } }), un = (m) => (s) => { s[m] = 0; }, seq = (a, b) => [lock(a), lock(b), un(b), un(a)]; assert.equal(interleave([seq('a', 'b'), seq('b', 'a')], { a: 0, b: 0 }).stuck, true); assert.equal(interleave([seq('a', 'b'), seq('a', 'b')], { a: 0, b: 0 }).stuck, false);
});
