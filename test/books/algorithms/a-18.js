// Checks for the third pass, chapter 18. Trees are read from the page and worked on as flat lists of nodes; bounds are found by counting level by level.
import assert from 'node:assert/strict';
import { only, ordered } from './a-01.js';
import { add, grab, ints, judgeFlaw, rows, sorted, upto } from './kit.js';

const nodes = (s) => [...s.matchAll(/\[([\d ]*)\]/g)].map((m) => ints(m[1]));
/** The tree drawn line by line, as { keys, kids, up }. */
const readTree = (q) => { const L = q.show.code.split('\n'), mk = (keys) => ({ keys, kids: [], up: null }), root = mk(nodes(L[0])[0]); root.kids = nodes(L[1]).map(mk); L.slice(2).forEach((l, i) => { const [own, ...kids] = nodes(l); assert.deepEqual(own, root.kids[i].keys); root.kids[i].kids = kids.map(mk); }); const link = (x) => x.kids.forEach((c) => { c.up = x; link(c); }); link(root);
  const flat = (x) => (x.kids.length ? x.kids.flatMap((c, i) => [...flat(c), ...(i < x.keys.length ? [x.keys[i]] : [])]) : x.keys), all = flat(root); assert.deepEqual(all, sorted(all)); const check = (x) => { assert.ok(x.keys.length >= 1 && x.keys.length <= 3); if (x.kids.length) assert.equal(x.kids.length, x.keys.length + 1); x.kids.forEach(check); }; check(root); return { root, all }; };
const toLeaf = (x, k) => { const way = [x]; while (x.kids.length && !x.keys.includes(k)) { let i = 0; while (i < x.keys.length && k > x.keys[i]) i++; x = x.kids[i]; way.push(x); } return way; };
const tex = (s) => s.replace(/\s/g, '');
const counted = (t, h) => { let n = 1, w = 2; for (let i = 1; i <= h; i++) { n += w * (t - 1); w *= t; } return n; };
const packed = (t, h) => { let n = 0, w = 1; for (let i = 0; i <= h; i++) { n += w * (2 * t - 1); w *= 2 * t; } return n; };
const amount = (s) => Number(String(s).replace(/,/g, ''));
const grabN = (s, re) => { const m = s.match(re); assert.ok(m, `cannot read ${re} in ${s}`); return m.slice(1).map(amount); };
const holds = (w, n) => { let have = 0, level = 1, h = 0; while (have < n) { have += level * (w - 1); level *= w; h++; } return h; };
const okTree = (s, t) => { const [root, ...leaf] = nodes(s); if (leaf.length !== root.length + 1 || root.length > 2 * t - 1 || !root.length) return false; if (leaf.some((l) => l.length < t - 1 || l.length > 2 * t - 1)) return false; const all = leaf.flatMap((l, i) => [...l, ...(i < root.length ? [root[i]] : [])]); return all.every((k, i) => !i || k > all[i - 1]); };
/** Deletion on a two-level tree, only as far as the number of levels goes. */
const levelsAfter = (s, k, t) => { const [root, ...leaf] = nodes(s), at = root.indexOf(k); let i = root.filter((x) => x < k).length; const thin = (j) => leaf[j] === undefined || leaf[j].length < t; if (at >= 0) return thin(at) && thin(at + 1) && root.length === 1 ? 1 : 2; if (!thin(i)) return 2; return thin(i - 1) && thin(i + 1) && root.length === 1 ? 1 : 2; };

export default {
  'page-trips': [
    (q) => { const [n, k, w, ms] = grabN(q.ask, /^([\d,]+) keys lie.*with (\d+) keys and (\d+) ways.*takes (\d+) ms/); assert.equal(k, w - 1); const h = holds(w, n); return [h, h * ms - ms]; },
    (q) => { const [P, h, k, p] = grabN(q.ask, /has ([\d,]+) bytes.*needs (\d+) bytes for its header, (\d+) for each key and (\d+) for each pointer/); let t = 2; const need = (x) => h + upto(2 * x - 1).length * k + upto(2 * x).length * p; while (need(t + 1) <= P) t++; assert.ok(need(t) <= P); return [t, 2 * t - 1]; },
    (q) => { const [a, b, n] = grabN(q.ask, /takes (\d+) ms, plus ([\d.]+) ms for each KB.*holds ([\d,]+) keys/), T = rows(q).map(([, kb, w]) => holds(Number(w), n) * (a + b * Number(kb))); return only(q, (o, i) => T.every((x, j) => i === j || T[i] < x)); }],
  'node-limits': [
    (q) => { const [t] = grab(q.ask, /t = (\d)/), L = q.show.code.split('\n'); return only(q, (o, i) => okTree(L[i], t)); },
    (q) => { const [t, k] = grab(q.ask, /t = (\d+) has height 2.*root holds (\d+) key/); let mid = 0, leaves = 0, most = k; for (let i = 0; i <= k; i++) { mid++; leaves += t; most += 2 * t - 1; for (let j = 0; j < 2 * t; j++) most += 2 * t - 1; } assert.equal(mid, k + 1); return [leaves, most]; },
    (q) => { const [t, k] = grab(q.ask, /t = (\d+), the nodes.*hold (\d+) keys/); /* Grow a tree: each inner node with some keys takes the place of one end and brings one end more than it has keys. */ const grown = (part) => { let left = k, ends = 1; while (left) { const m = Math.min(left, part); ends += m; left -= m; } return ends; }; const n = grown(1); [2, 3, 2 * t - 1, k].forEach((p) => assert.equal(grown(p), n)); return [n, k + n * (t - 1)]; }],
  'height-bounds': [
    (q) => { const [t, n] = grabN(q.ask, /t = (\d+) holds ([\d,]+) keys/); let lo = 0, hi = 0; while (packed(t, lo) < n) lo++; while (counted(t, hi + 1) <= n) hi++; return [lo, hi]; },
    (q) => { const [t, h] = grab(q.claim, /degree (\d+) and height (\d+)/); assert.ok(tex(q.claim).includes(`2\\cdot${t}^{${h}}-1`)); if (t ** h < 1e12) assert.equal(counted(t, h), 2 * t ** h - 1); assert.ok(tex(q.lines[2]).includes(`{${t - 1}}`)); return ordered(q, [q.needs[2].includes(1), 'the sum needs the levels'], [q.needs[4].includes(3), 'the end needs the count']); },
    (q) => { const [t, h] = grab(q.claim, /degree (\d+) and height (\d+)/); return judgeFlaw(q, [[/^The root holds at least (\d+) keys? and so has at least (\d+)/, (m) => Number(m[1]) === 1 && Number(m[2]) === 2, /one node that may hold fewer/], [/^Every other node.* at least (\d+) children/, (m) => Number(m[1]) === t, /one child more/], [/^So there are at least/, (m, l) => { const e = tex(l).match(/2\\cdot\d+\^\{([^}]*)\}/)[1], w = (i) => 2 * t ** (e === 'i-1' ? i - 1 : i); return w(1) === 2 && w(2) === 2 * t; }, /may be just 2/], [/^Each of them holds at least (\d+)/, (m) => Number(m[1]) === t - 1], [/^Adding up/, (m, l) => tex(l).includes(`2\\cdot${t}^{${h}}-1$`)]]); }],
  'page-search': [
    (q) => { const { root } = readTree(q), [k] = grab(q.ask, /searched for (\d+)/), way = toLeaf(root, k); let c = 0; way.forEach((x) => { for (const y of x.keys) { c++; if (y >= k) break; } }); return [way.length - 1, c]; },
    (q) => { const [t, h] = grab(q.ask, /t = (\d+) and height (\d+)/); let a = 0, b = 0; for (let i = 0; i <= h; i++) { let n = 2 * t - 1; a += n; while (n > 0) { b++; n = Math.floor(n / 2); } } return [a, b]; }],
  'split-first': [
    (q) => { const [t] = grab(q.ask, /t = (\d+)/), [K] = nodes(q.ask); assert.equal(K.length, 2 * t - 1); const m = K.find((x) => K.filter((y) => y < x).length === K.filter((y) => y > x).length), R = K.filter((x) => x > m); return [m, Math.min(...R), /It is a leaf/.test(q.ask) ? 0 : R.length + 1]; },
    (q) => { const [h] = grab(q.ask, /height (\d+)/), [many] = grab(q.ask, /(\d+) such insertions/), f = /no node is full/.test(q.ask) ? 0 : /lowest node is/.test(q.ask) ? 1 : grab(q.ask, /(?:lowest|all) (\d+) nodes/)[0]; let full = upto(h + 1).map((d) => d > h - f), reads = h + 1, d = h; while (d >= 0 && full[d]) { if (d > 0) reads++; d--; } return [(h + 1) * many, reads * many]; },
    (q) => { const { root } = readTree(q), [k] = grab(q.ask, /^(\d+) is inserted/); /* walk down: a full node on the way gives its middle key and is replaced by the half that is entered */ const out = []; let x = root; for (;;) { let K = x.keys, C = x.kids; if (K.length === 3) { out.push(K[1]); [K, C] = k < K[1] ? [[K[0]], C.slice(0, 2)] : [[K[2]], C.slice(2)]; } if (!C.length) break; x = C[K.filter((y) => y < k).length]; } return out.join(' '); },
    (q) => { const [t, m] = grab(q.claim, /t = (\d+) splits.*more than (\d+) keys/); assert.equal(m, 2 * t - 1); assert.ok(q.lines[2].includes(`${t - 1} key`)); return ordered(q, [q.needs[2].includes(1), 'which node is split'], [q.needs[4].includes(3), 'the leaf comes last']); },
    (q) => { const [t] = grab(q.claim, /t = (\d+) splits/); return judgeFlaw(q, [[/^If the root is full/, true], [/^Suppose .* with (\d+) keys each/, (m) => 2 * Number(m[1]) + 1 === 2 * t - 1, /one of them moves up/], [/^The key that moves up fits/, (m, l) => /node is not full\.$/.test(l), /the invariant/], [/^The half that we enter/, (m, l) => /not full/.test(l), /almost half/], [/^So (all|no)/, (m) => m[1] === 'all', /never touched/]]); }],
  'fill-first': [
    (q) => { const [t, p, c, a, b] = grab(q.ask, /t = (\d+), a deletion stands in a node with (\d+) keys.*child with (\d+)\. .*left neighbour has (\d+) keys, the right one (\d+)\./); if (c > t - 1) return [c, p]; const total = Math.max(a, b); return total > t - 1 ? [c + 1, p] : [c + 1 + a, p - 1]; },
    (q) => { const [t] = grab(q.ask, /t = (\d)/), L = q.show.code.split('\n').map((l) => l.match(/^\w: (.*), (\d+)$/)); L.forEach((m) => { assert.ok(okTree(m[1], t)); assert.ok(ints(m[1]).includes(Number(m[2]))); }); return only(q, (o, i) => levelsAfter(L[i][1], Number(L[i][2]), t) === 1); },
    (q) => { const [t, m] = grab(q.claim, /t = (\d+) fills.*still has (\d+) or more/); assert.equal(m, t - 1); assert.ok(q.lines[2].includes(`${2 * t - 1}`)); return ordered(q, [q.needs[3].includes(2), 'both cases come first'], [q.needs[4].includes(3), 'the leaf comes last']); },
    (q) => { const [t] = grab(q.claim, /t = (\d+) fills/); return judgeFlaw(q, [[/^Below the root, we enter a node only once it has (\d+)/, (m) => Number(m[1]) === t], [/^If it has \d+ and a neighbour/, (m, l) => /key above moves down/.test(l), /no longer lie between/], [/^The neighbour still has (\d+)/, (m) => Number(m[1]) === t - 1, /just enough/], [/^If both neighbours.*makes (\d+) keys/, (m) => Number(m[1]) === 2 * t - 1, /come along/], [/^The node above.* had (\d+) or more/, (m) => Number(m[1]) >= t, /nothing to take away/]]); }],
  'range-reads': [
    (q) => { const [m, h, n] = grabN(q.ask, /leaves, (\d+) in each.* (\d+) nodes lie on the way.*range with ([\d,]+) records/); const need = (first) => { let left = n - Math.min(first, n), c = 1; c += Math.ceil(left / m); left = 0; return c; }, all = upto(m + 1, 1).map(need); return [h + Math.min(...all), h + Math.max(...all)]; },
    (q) => { const [a, b, P, h] = grabN(q.ask, /takes (\d+) ms\. If.*only ([\d.]+) ms.*fills ([\d,]+) pages.*needs (\d+) fetches/); const all = a + b * (P - 1); let k = 0; while ((h + k) * a <= all + 1e-9) k++; return k; }],
};
