// Checks for the third pass, chapter 21. A real van Emde Boas tree runs here, built by insertion as in the book, with counters; the questions keep plain sets instead.
import assert from 'node:assert/strict';
import { only, ordered } from './a-01.js';
import { hard } from './a-hard.js';
import { judgeFlaw, plain, rows, upto } from './kit.js';

const amount = (x) => Number(String(x).replace(/,/g, ''));
const nat = (s, re) => { const m = plain(s).match(re); assert.ok(m, `cannot read ${re} in ${s}`); return m.slice(1).map(amount); };
const listOf = (s) => s.split(/, | and /).map(Number);
/** The structure for numbers with b bits. Its parts come into being on first use. */
class Veb {
  constructor(b) { this.b = b; this.q = 2 ** (b / 2); this.min = this.max = null; this.c = new Map(); this.s = null; }
  part(h) { if (!this.c.has(h)) this.c.set(h, new Veb(this.b / 2)); return this.c.get(h); }
  get sum() { return (this.s ??= new Veb(this.b / 2)); }
  insert(x) { if (this.min === null) { this.min = this.max = x; return 'D'; } if (x === this.min || x === this.max) return '-'; if (x < this.min) [x, this.min] = [this.min, x]; let w = '-'; if (this.b > 1) { const h = Math.floor(x / this.q), p = this.part(h); if (p.min === null) { this.sum.insert(h); w = 'S'; } else w = 'C'; p.insert(x % this.q); } if (x > this.max) this.max = x; return w; }
  next(x, log = []) { log.push(1); if (this.b === 1) return x === 0 && this.max === 1 ? 1 : null; if (this.min !== null && x < this.min) { this.how = 'A'; return this.min; } const h = Math.floor(x / this.q), p = this.c.get(h); if (p && p.max !== null && x % this.q < p.max) { this.how = 'B'; return h * this.q + p.next(x % this.q, log); } this.how = 'C'; const g = this.sum.next(h, log); return g === null ? null : g * this.q + this.c.get(g).min; }
  remove(x) { if (this.min === this.max) { this.min = this.max = null; return; } if (this.b === 1) { this.min = this.max = 1 - x; return; } if (x === this.min) { const g = this.sum.min; x = this.min = g * this.q + this.c.get(g).min; } const h = Math.floor(x / this.q), p = this.c.get(h); p.remove(x % this.q); if (p.min === null) { this.sum.remove(h); if (x === this.max) { const g = this.sum.max; this.max = g === null ? this.min : g * this.q + this.c.get(g).max; } } else if (x === this.max) this.max = h * this.q + p.max; }
  keys() { if (this.min === null) return []; if (this.b === 1) return [...new Set([this.min, this.max])]; return [this.min, ...[...this.c].sort((a, b) => a[0] - b[0]).flatMap(([h, p]) => p.keys().map((l) => h * this.q + l))]; }
  used() { return [...this.c].filter(([, p]) => p.min !== null).map(([h]) => h).sort((a, b) => a - b); }
  parts() { if (this.b === 1 || this.min === null) return 0; return 1 + [...this.c.values()].reduce((t, p) => t + p.parts(), 0) + (this.s ? this.s.parts() : 0); }
}
const build = (b, K) => { const V = new Veb(b); K.forEach((k) => V.insert(k)); assert.deepEqual(V.keys(), [...K].sort((x, y) => x - y)); return V; };
const held = (q) => listOf(plain(q.ask).match(/ holds (.*?)\. The smallest/)[1]);

export default {
  'bit-rows': [
    (q) => { const [u] = nat(q.ask, /row of (\d+) bits/), K = listOf(plain(q.ask).match(/bits only (.*?) are 1/)[1]), [x] = nat(q.ask, /next key after (\d+)/); let T = [upto(u).map((i) => K.includes(i))]; while (T.at(-1).length > 1) T.push(upto(T.at(-1).length / 2).map((i) => T.at(-1)[2 * i] || T.at(-1)[2 * i + 1])); let y = x + 1, read = 1; while (!T[0][y]) { y++; read++; } let i = x, up = 0; while (i % 2 === 1 || !T[up][i + 1]) { i = Math.floor(i / 2); up++; } return [read, up]; },
    (q) => { const [u] = nat(q.ask, /row of (\d+) bits/), K = q.ask.match(/set \{(.*?)\}/)[1].split(', ').map(Number), [x] = nat(q.ask, /when (\d+) is inserted/), count = (L) => { let c = 0; for (let w = 1; w <= u; w *= 2) for (let a = 0; a < u; a += w) c += L.some((k) => k >= a && k < a + w) ? 1 : 0; return c; }; return [count(K), count([...K, x]) - count(K)]; }],
  'calls-per-level': [
    (q) => { const [b, c] = nat(q.ask, /with (\d+) bits does (\d+) step/), a = /calls itself once/.test(q.ask) ? 1 : nat(q.ask, /calls itself (\d+) times/)[0]; const [z] = nat(q.ask, /At 1 bit it does (\d+) step/); let leaves = 0, steps = 0; const run = (m) => { if (m === 1) { leaves++; steps += z; return; } steps += c; for (let i = 0; i < a; i++) run(m / 2); }; run(b); return [leaves, steps]; },
    (q) => { const [t] = nat(q.claim, /T\(2\) = (\d+)/), c = Number(q.claim.match(/\\sqrt u\)\+(\d+)\$/)[1]), [b, v] = nat(q.claim, /with (\d+) bits, T\(u\) = (\d+)/), T = (m) => (m === 1 ? t : T(m / 2) + c); assert.equal(T(b), v); return ordered(q, [q.needs[4].includes(3), 'the end needs the number of steps']); },
    (q) => { const [b] = nat(q.claim, /with (\d+) bits/), [w, all] = nat(q.claim, /With (\d+) steps per call, this takes at least (\d+)/), calls = (m) => (m === 1 ? 1 : 2 * calls(m / 2)); assert.equal(w * calls(b), all); return judgeFlaw(q, [[/^The summary and each cluster are for numbers with (\d+) bits/, (m) => Number(m[1]) === b / 2], [/^So each call makes (one|two) more/, (m) => m[1] === 'two', /both calls are real/], [/^From \d+ bits to 1 bit there are (\d+) levels/, (m) => 2 ** m[1] === b, /halved each time/], [/there are (\d+) calls with 1 bit/, (m) => Number(m[1]) === calls(b), /makes two new ones/], [/alone take (\d+) steps/, (m) => Number(m[1]) === all, /number of calls, not of levels/]]); }],
  'door-keys': [
    (q) => { const K = held(q), [x] = nat(q.ask, /Now (\d+) is inserted/), V = build(8, K), sizes = () => upto(16).map((h) => (V.c.get(h)?.keys() ?? []).length), a = sizes(); V.insert(x); const b = sizes(), h = upto(16).find((i) => a[i] !== b[i]); return [V.min, V.used().length, b[h]]; },
    (q) => { const K = listOf(plain(q.ask).match(/The keys (.*?) are inserted/)[1]), V = new Veb(4); return K.map((k) => V.insert(k)).join(' '); },
    (q) => { const [b, n] = nat(q.claim, /with (\d+) bits, inserting \d+ makes at most (\d+) calls/); assert.equal(2 ** (n - 1), b); return judgeFlaw(q, [[/^If the tree is empty/, true], [/smaller than min/, (m, l) => /Only the key that goes inside/.test(l), /stays in min alone/], [/^If its cluster is in use/, (m, l) => /only the cluster is called/.test(l), /this one is there/], [/^If its cluster is empty/, (m, l) => /only sets its min/.test(l), /in one step/], [/^So there is one real call per level.*That.s (\d+) calls/, (m) => Number(m[1]) === n, /half of the bits/]]); }],
  'next-key-exits': [
    (q) => { const V = build(8, held(q)), X = listOf(plain(q.ask).match(/next key after (.*?), one at a time/)[1]); return X.map((x) => { V.next(x); return V.how; }).join(' '); },
    (q) => { const K = held(q), V = build(8, K), [x] = nat(q.ask, /Successor\((\d+)\) runs/), log = [], y = V.next(x, log); assert.equal(y, Math.min(...K.filter((k) => k > x))); return [y, log.length]; },
    (q) => only(q, (o, i) => { const [, min, max, ...c] = rows(q)[i], set = (t) => (t === '–' ? [] : String(t).split(' ').map(Number)), C = c.slice(0, 4).map(set), sum = set(c[4]), all = [min, ...C.flatMap((L, h) => L.map((l) => 4 * h + l))]; if (new Set(all).size < all.length) return true; const V = build(4, all); return V.min !== min || V.max !== max || V.used().join() !== sum.join(); }),
    (q) => hard.nextFlaw(q)],
  'door-empties': [
    (q) => { const V = build(8, held(q)), [x] = nat(q.ask, /Now (\d+) is deleted/); V.remove(x); return [V.min, V.max, V.used().length]; },
    (q) => { const V = build(4, held(q)), k = ['two', 'three', 'four'].indexOf(q.ask.match(/deleted (\w+) times/)[1]) + 2, out = []; for (let i = 0; i < k; i++) { V.remove(V.min); out.push(Math.floor(V.min / 4)); } return [...out, ...V.used()].join(' '); },
    (q) => { const [b] = nat(q.claim, /with (\d+) bits/), [n] = nat(q.lines[4], /at most (\d+) levels/); assert.equal(2 ** (n - 1), b); return ordered(q, [q.needs[3].includes(1) && q.needs[3].includes(2), 'the cheap case needs both facts'], [q.needs[4].includes(3), 'the other case comes last']); }],
  'tree-room': [
    (q) => { const [c] = nat(q.ask, /and (\d+) words? of its own/), [a] = nat(q.ask, /below 2 it takes (\d+)/), P = (m) => { if (m === 1) return a; let t = c; for (let i = 0; i <= 2 ** (m / 2); i++) t += P(m / 2); return t; }; return [P(4), P(8)]; },
    (q) => build(8, held(q)).parts(),
    (q) => { const [b] = nat(q.claim, /with (\d+) bits/); let n = 1n; for (let m = b; m > 1; m /= 2) n *= 2n ** BigInt(m / 2); assert.equal(n, 2n ** BigInt(b - 1)); assert.ok(q.claim.includes(`2^{${b - 1}}`)); return ordered(q, [q.needs[4].includes(3), 'the number of parts needs the sum'], [q.needs[2].includes(1), 'the product needs the clusters']); }],
};
