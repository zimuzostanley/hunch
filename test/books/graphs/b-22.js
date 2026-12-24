// Checks for chapter 22, link-cut trees.
import { add, assert, count, grab, graphOf, hung, ints, judged, judgeFlaw, lightest, plain, proved, subsetsOf, treeWay } from './b-kit.js';

/** The real tree behind a table of pointers: parent of each vertex, and the auxiliary trees as paths. */
function decode(q) {
  const P = Object.fromEntries(q.show.table.rows.map(([v, l, r, u]) => [v, { l, r, u }])), V = Object.keys(P), top = V.filter((v) => { const u = P[v].u; return u === '·' || (P[u].l !== v && P[u].r !== v); });
  const read = (v) => (v === '·' ? [] : [...read(P[v].l), v, ...read(P[v].r)]), paths = top.map((t) => ({ way: read(t), hangs: P[t].u })), up = {}; paths.forEach(({ way, hangs }) => way.forEach((v, i) => { up[v] = i ? way[i - 1] : hangs === '·' ? null : hangs; }));
  const pref = (v) => paths.some(({ way }) => way.indexOf(v) > 0), rise = (v) => (up[v] ? [...rise(up[v]), v] : [v]); return { V, paths, up, pref, rise };
}
/** Splaying written as a walk back up a list of ancestors, on nested triples [left, key, right]. */
function splayed(t, x, before) {
  const trail = []; for (let c = t; c[1] !== x;) { const left = before(x, c[1]); trail.push([left, c]); c = left ? c[0] : c[2]; if (!c) throw new Error('not there'); }
  let c = t; trail.forEach(([left]) => { c = left ? c[0] : c[2]; }); let [a, , b] = c, n = 0;
  while (trail.length) { const [l1, p] = trail.pop(); if (!trail.length) { if (l1) b = [b, p[1], p[2]]; else a = [p[0], p[1], a]; n += 1; continue; } const [l2, g] = trail.pop(); n += 2;
    if (l1 && l2) b = [b, p[1], [p[2], g[1], g[2]]]; else if (!l1 && !l2) a = [[g[0], g[1], p[0]], p[1], a]; else if (l1) { a = [g[0], g[1], a]; b = [b, p[1], p[2]]; } else { a = [p[0], p[1], a]; b = [b, g[1], g[2]]; } }
  return [[a, x, b], n];
}
const drawn = (q) => { const T = hung(q), before = (a, b) => T.at[a].x < T.at[b].x, make = (v) => [T.kids[v].find((c) => before(c, v)) ?? null, v, T.kids[v].find((c) => before(v, c)) ?? null].map((x, i) => (i === 1 || !x ? x : make(x))); return { T, before, t: make(T.root) }; };
const deep = (t, x, d = 0) => (!t ? -1 : t[1] === x ? d : Math.max(deep(t[0], x, d + 1), deep(t[2], x, d + 1))), size = (t) => (t ? 1 + size(t[0]) + size(t[2]) : 0), phi = (t) => (t ? Math.log2(size(t)) + phi(t[0]) + phi(t[2]) : 0);

const light = (T, v) => 2 * T.under(v).length <= T.under(T.up[v]).length;
/** Edges that turn preferred at each access: the last visit below the upper end was not below the lower end. */
const turned = (T, xs) => xs.map((x, i) => T.way(x).slice(1).filter((v) => { const last = xs.slice(0, i).filter((y) => T.under(T.up[v]).includes(y)).at(-1); return !last || !T.under(v).includes(last); }));
const seen = {};
/** Runs the rounds on the complete tree, a bit pattern per inner vertex. */
function rounds(k, how) {
  return (seen[`${k} ${how}`] ??= (() => {
    const N = 2 ** k, h = N / 2, all = Array.from({ length: N }, (_, i) => i), ord = how.startsWith('from left') ? all : how.startsWith('in bit') ? all.map((i) => parseInt(i.toString(2).padStart(k, '0').split('').reverse().join(''), 2)) : how.startsWith('alternating') ? all.map((i) => (i % 2 ? h + (i - 1) / 2 : i / 2)) : all.map((i) => (i < h ? 2 * i : 2 * (i - h) + 1));
    const pref = new Int8Array(2 * N).fill(-1); let n = 0; for (let t = 0; t < 2; t++) { n = 0; for (const x of ord) for (let v = N + x; v > 1; v >>= 1) if (pref[v >> 1] !== (v & 1)) { pref[v >> 1] = v & 1; n++; } } return n;
  })());
}
const rootOf = (q) => grab(q.ask, /Root (\w)/)[0], weights = (q) => Object.fromEntries([...plain(q.ask).matchAll(/\b([A-J]) (-?\d+)/g)].map((m) => [m[1], Number(m[2])])), prefix = (a) => { let s = 0, b = 0; for (const x of a) { s += x; b = Math.max(b, s); } return b; };

export default {
  'aux-tree': [(q) => { const D = decode(q), x = grab(q.ask, /holds (\w)\?/)[0]; return [D.paths.length, D.paths.find((p) => p.way.includes(x)).way.length]; },
    (q) => decode(q).rise(grab(q.ask, /down to (\w)\./)[0]).join(' '),
    (q) => { const D = decode(q), x = grab(q.ask, /Access\((\w)\)/)[0], way = D.rise(x), was = D.V.filter(D.pref), now = [...was.filter((v) => !way.includes(D.up[v])), ...way.slice(1)]; return [way.slice(1).filter((v) => !D.pref(v)).length, 9 - now.length]; }],
  'splay-moves': [(q) => { const { t, before } = drawn(q), [x] = grab(q.ask, /Splay (\w)/), [y] = grab(q.ask, /top is (\w)\?/), [s] = splayed(t, x, before); return [size(s[0]), deep(s, y)]; },
    (q) => { const { t, before } = drawn(q), [x, y] = grab(q.ask, /Splay (\w) to the top, then splay (\w)/), [s] = splayed(t, x, before), [u, n] = splayed(s, y, before); return [n, deep(u, x)]; },
    (q) => { const { t, before } = drawn(q), [x] = grab(q.ask, /Splay (\w)/), [s, n] = splayed(t, x, before), d = phi(s) - phi(t); assert.ok(n + d <= 3 * Math.log2(7 / size(find(t, x))) + 1 + 1e-9); return [d, n + d]; }],
  'preferred-changes': [(q) => { const T = hung(q), [x] = grab(q.ask, / to (\w), and/), w = T.way(x); return [w.slice(1).filter((v) => light(T, v)).length, T.under(w[1]).length]; },
    (q) => { const T = hung(q), xs = [...q.ask.matchAll(/Access\((\w)\)/g)].map((m) => m[1]), all = turned(T, xs).flat(); assert.equal(T.root, rootOf(q)); return [all.filter((v) => light(T, v)).length, all.filter((v) => !light(T, v)).length]; },
    (q) => { const [n, how, s] = grab(q.ask.replace(/,(?=\d{3})/g, ''), /has (\d+) leaves\. Each round accesses every leaf once, (.*)\. All rounds.*during (\d+) rounds/); return rounds(Math.log2(n), how) * s; }],
  'path-by-access': [(q) => { const { E } = graphOf(q), w = weights(q), [u, v] = grab(q.ask, /Evert\((\w)\), then Access\((\w)\)/), p = treeWay(E, u, v); return [p.length, add(p.map((x) => w[x]))]; },
    (q) => { const { E } = graphOf(q), w = weights(q), [u, v] = grab(q.ask, /stored with (\w) on the left.*so (\w) is now on the left/).reverse(), a = treeWay(E, u, v).map((x) => w[x]); return [prefix(a), prefix(a.reverse())]; },
    (q) => { const T = hung(q), xs = [...q.ask.matchAll(/Access\((\w)\)/g)].map((m) => m[1]), [u, v] = xs, jump = turned(T, xs)[1], a = T.way(u), b = T.way(v), together = (x, y) => { const last = (c) => xs.filter((z) => T.under(T.up[c]).includes(z)).at(-1), solid = (c) => { const z = last(c); return z !== undefined && T.under(c).includes(z); }; const p = treeWay(T.E, x, y), low = p.filter((c) => T.way(x).includes(c) && T.way(y).includes(c)).at(0); if (low !== x && low !== y) return false; return p.filter((c) => c !== low).every(solid); };
      return judged(q, [[/jumps between paths (\d+) time/, (m) => Number(m[1]) === jump.length], [/last jump of Access\(\w\) lands on (\w)$/, (m) => jump.length > 0 && T.up[jump[0]] === m[1]], [/^(\w) and (\w) (?:end up in|are still in) the same auxiliary tree/, (m) => together(m[1], m[2])]]); }],
  'lct-proof': [(q) => { if (q.claim.startsWith('Edges')) { const [R] = grab(q.claim, /After edge (\d+)/); return proved(q, [[/edge (\d+), the ends/, (m) => Number(m[1]) === R]]); }
    const [n, m, top] = grab(q.claim.replace(/,(?=\d{3})/g, ''), /has (\d+) vertices.*Then (\d+) accesses.*at most (\d+) times/), k = Math.floor(Math.log2(n)); assert.equal(top, 2 * m * k + m + n - 1); return proved(q, [[/at most (\d+) light edges, because/, (x) => Number(x[1]) === k && 2 ** (k + 1) > n]]); },
  (q) => { const [e, k, c] = grab(q.claim, /n = 2\^\{(\d+)\}\$ vertices, an access with (\d+) splays costs at most (\d+)/); assert.equal(c, 3 * e + k);
    return judgeFlaw(q, [[/at most \$3\(r\(t\) - r\(x\)\) \+ 1/, true], [/at most \$3\(r\(x\) - r\(t\)\) \+ 1/, false, /larger rank/], [/so \$r\(t\) \\le r\(w\)/, true], [/so \$r\(w\) \\le r\(t\)/, false, /at least as much/], [/no mass changes/, true], [/loses its mass/, false, /still counts/], [/cancels the/, true], [/Each costs at most 3/, false, /multiplies the logarithm/], [/last root has mass at most \$2\^\{(\d+)\}.*= (\d+)\./, (m) => Number(m[1]) === e && Number(m[2]) === c]]); }],
  'lct-models': [(q) => { const { V, E } = graphOf(q), list = grab(q.ask, /order: ([A-Z, ]+)\./)[0].split(', ').map((s) => E.find((e) => e[0] === s[0] && e[1] === s[1])); let was = [], cuts = 0; list.forEach((_, i) => { const now = lightest(V, list.slice(0, i + 1)); cuts += was.filter((e) => !now.includes(e)).length; was = now; }); return [cuts, add(was.map((e) => e[2]))]; },
    (q) => { const { V, E } = graphOf(q), gap = (F) => Math.max(...F.map((e) => e[2])) - Math.min(...F.map((e) => e[2])), all = subsetsOf(E, 5).filter((F) => count(V, F) === 1); return [Math.min(...all.map(gap)), gap(lightest(V, E))]; },
    (q) => { const E = [...q.ask.matchAll(/(\d+) ([A-G])([A-G])/g)].map((m) => [m[2], m[3], Number(m[1])]); return q.fields.map((f) => { const [a, b] = ints(f.label); return count([...'ABCDEFG'], E.filter((e) => e[2] >= a && e[2] <= b)); }); }],
};
function find(t, x) { return !t ? null : t[1] === x ? t : find(t[0], x) ?? find(t[2], x); }
