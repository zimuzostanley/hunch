// Two small models that answer the questions of chapter 12, so that no key rests on a lucky run.
// outcomes() is the memory model of C++20 ([intro.races], [atomics.order]) for short programs without loops: it tries every way in which
// the loads can take their values, every order of the stores to one variable, and keeps what the rules allow.
// interleave() tries every order in which whole steps of several threads can follow each other.
const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
const product = (ls) => ls.reduce((a, l) => a.flatMap((x) => l.map((y) => [...x, y])), [[]]);
/** Which pairs are linked, over any number of steps. */
const closure = (n, link) => { const m = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Boolean(link(i, j)))); for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) if (m[i][k]) for (let j = 0; j < n; j++) if (m[k][j]) m[i][j] = true; return m; };
/**
 * threads: lists of { k: 'W', loc, v, o }, { k: 'R', loc, o } or { k: 'F' }, a seq_cst fence. o: relaxed, release, acquire, seq_cst.
 * Returns the possible results as a sorted list; one result is what the loads got, in the order of the program, joined by blanks.
 */
export function outcomes(threads) {
  const locs = [...new Set(threads.flat().filter((e) => e.loc).map((e) => e.loc))], ev = [...locs.map((loc) => ({ k: 'W', loc, v: 0, o: 'relaxed', t: -1 })), ...threads.flatMap((es, t) => es.map((e, at) => ({ ...e, t, at })))], N = ev.length, ids = [...ev.keys()];
  const sb = (i, j) => (ev[i].t < 0 ? ev[j].t >= 0 : ev[i].t === ev[j].t && ev[i].at < ev[j].at), sc = (i) => ev[i].o === 'seq_cst' || ev[i].k === 'F', R = ids.filter((i) => ev[i].k === 'R'), writes = (loc) => ids.filter((i) => ev[i].k === 'W' && ev[i].loc === loc), F = ids.filter((i) => ev[i].k === 'F'), found = new Set();
  const orders = product(locs.map((loc) => perms(writes(loc).filter((i) => ev[i].t >= 0)).map((p) => [locs.indexOf(loc), ...p])));
  for (const from of product(R.map((r) => writes(ev[r].loc)))) {
    const rf = new Map(R.map((r, i) => [r, from[i]])), res = R.map((r) => ev[rf.get(r)].v).join(' '); if (found.has(res)) continue;
    // A release store, or a fence before a store, goes before an acquire load that took its value, or before a fence after that load.
    const sync = new Set(); for (const [r, w] of rf) { if (ev[w].t < 0) continue; const a = [...(['release', 'seq_cst'].includes(ev[w].o) ? [w] : []), ...F.filter((f) => sb(f, w))], b = [...(['acquire', 'seq_cst'].includes(ev[r].o) ? [r] : []), ...F.filter((f) => sb(r, f))]; for (const i of a) for (const j of b) sync.add(i * N + j); }
    const hb = closure(N, (i, j) => sb(i, j) || sync.has(i * N + j)); if (ids.some((i) => hb[i][i])) continue;
    const strong = closure(N, (i, j) => sb(i, j) || (sync.has(i * N + j) && sc(i) && sc(j)) || ids.some((d) => sb(i, d) && ids.some((e) => hb[d][e] && sb(e, j))));
    for (const mo of orders) {
      const pos = new Map(mo.flatMap((l) => l.map((w, i) => [w, i]))), same = (i, j) => i !== j && ev[i].loc && ev[i].loc === ev[j].loc, at = (i) => pos.get(ev[i].k === 'R' ? rf.get(i) : i);
      // Coherence: what happens before may not see, or stand, later in the order of the stores.
      if (ids.some((i) => ids.some((j) => hb[i][j] && same(i, j) && (at(i) > at(j) || (ev[i].k === 'R' && ev[j].k === 'W' && at(i) >= at(j)))))) continue;
      const eco = closure(N, (i, j) => same(i, j) && (ev[i].k === 'W' ? (ev[j].k === 'W' ? at(i) < at(j) : rf.get(j) === i) : ev[j].k === 'W' && at(i) < at(j)));
      // One single order of all seq_cst operations and fences must exist. It follows "strongly happens before", not every "happens before".
      const hbe = (i, j) => i === j || hb[i][j], S = ids.filter(sc), must = (a, b) => a !== b && (strong[a][b] || ids.some((i) => (i === a || (ev[a].k === 'F' && hbe(a, i))) && ids.some((j) => eco[i][j] && (j === b || (ev[b].k === 'F' && hbe(j, b))))));
      const s = closure(N, (a, b) => S.includes(a) && S.includes(b) && must(a, b)); if (S.some((i) => s[i][i])) continue; found.add(res); break;
    }
  }
  return [...found].sort();
}
/** threads: lists of steps (state, own) => void, or with a test `ready(state)`; end: state => what is asked. stuck: true if some order ends with nobody able to go on. */
export function interleave(threads, start, end = JSON.stringify) {
  const seen = new Set(), out = new Set(); let stuck = false; const todo = [[start, threads.map(() => 0), threads.map(() => ({}))]];
  while (todo.length) { const cur = todo.pop(), key = JSON.stringify(cur); if (seen.has(key)) continue; seen.add(key); const [s, pc] = cur; let moved = false; if (pc.every((p, i) => p === threads[i].length)) { out.add(end(s)); continue; }
    threads.forEach((t, i) => { const f = t[pc[i]]; if (!f || (f.ready && !f.ready(s))) return; moved = true; const [s2, pc2, own2] = structuredClone(cur); (f.go ?? f)(s2, own2[i]); pc2[i]++; todo.push([s2, pc2, own2]); }); if (!moved) stuck = true; }
  return { out: [...out], stuck };
}
