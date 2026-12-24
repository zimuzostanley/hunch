// Chapter 34: answers that are provably close to the best, though nobody knows the best.
import { PUT, S, and, comma, connected, flawed, graph, int, lg, mark, names, nums, oneOf, pairs, pick, proof, range, round, s, sample, shuffle, sum, table, text, thin, word } from './b-lib.js';

const H = (n) => sum(range(1, n).map((i) => 1 / i)), f2 = (x) => String(round(x, 2)), pct = (x) => `${round(x, 1)}%`;

// ---------- What a factor promises
const promise = (r) => { const [p, q] = pick(r, [[2, 1], [3, 2], [4, 3], [5, 4], [3, 1], [5, 2]]), C = int(r, 13, 900), D = int(r, 13, 900), lo = Math.ceil((C * q) / p), hi = Math.floor((D * p) / q), rho = q === 1 ? `${p}` : `${p}/${q}`;
  return nums(`Two methods, each with the factor ${rho}. The first looks for a cover with few sets, and finds one with ${C}. The second looks for as many parcels as possible that fit, and finds ${D}. How few sets could the best cover have? How many parcels could the best choice have?`, [['Fewest sets', lo], ['Most parcels', hi]], [`When small is good, the result is at most ${rho} times the best: ${C} ≤ ${rho} · best.`, `So the best has at least ${f2((C * q) / p)}, that is ${lo} sets.`, `When large is good, the best is at most ${rho} times the result: ${rho} · ${D} = ${f2((D * p) / q)}, so at most ${hi} parcels.`, 'A factor says nothing about how close the result really is. It is a promise for the worst case.']); };
const sandwich = (r) => { const k = int(r, 2, 190), p = int(r, 4, 19) * 5, L = 20 * k, C = (L * (100 + p)) / 100, q = pick(r, [5, 10, 20, 25, 30, 40, 50].filter((x) => x < p)), L2 = (C * 100) / (100 + q); if (!Number.isInteger(C) || !Number.isInteger(L2) || L2 <= L) return null;
  return nums(`A route of ${comma(C)} km has been found. The best is unknown, but it can’t be below ${comma(L)} km. By how many per cent can the route be longer than the best, at most? Later somebody proves that no route is below ${comma(L2)} km. By how many per cent now?`, [['At first', p], ['Later', q]], [`${comma(C)} / ${comma(L)} = ${f2(C / L)}. So it is at most ${p}% above the best.`, `${comma(C)} / ${comma(L2)} = ${f2(C / L2)}. So at most ${q}%.`, 'The route is the same, and nobody knows the best. A better lower bound alone gives a better promise.']); };
const factorFacts = (r) => { const c = int(r, 2, 5), n = int(r, 20, 900);
  return mark(r, `A method for a hard problem always finds a tour of at most ${c} times the shortest length. Tap what is true.`, [
    [`For some maps it may find the shortest tour.`, true, 'The factor is only for the worst case.'], [`On a map where the shortest tour is ${n} km, it finds at most ${comma(c * n)} km.`, true, `${c} · ${n} = ${comma(c * n)}.`], ['The promise holds for each map, also for one that an enemy has chosen.', true, 'It is proved for all inputs.'], [`To prove it, one compares the result with something that no tour can be shorter than.`, true, 'That is how one gets round the unknown best length.'], [`If it finds ${comma(c * n)} km, no tour is shorter than ${n} km.`, true, `Otherwise ${comma(c * n)} would be more than ${c} times the best.`],
    [`On average it finds ${c} times the shortest length.`, false, 'Mostly it is much better. The factor is for the worst case.'], ['To prove it, one must work out the shortest tour of each map.', false, 'A lower bound for it is enough.'], [`A method with the factor ${c + 1} always finds a longer tour than this one.`, false, 'On a single map it may well be better.'], [`If it finds ${comma(c * n)} km, the shortest tour is ${n} km long.`, false, `It is at least ${n} km. It may be anything from there to ${comma(c * n)}.`], ['A factor below 1 would be even better.', false, 'Nothing is shorter than the shortest. The factor is at least 1.'],
  ], null); };

// ---------- Both ends of an edge
const pickedEdges = (r) => { const k = int(r, 4, 400), M = int(r, k, Math.min(2 * k, k + 60)); if (M === k) return null;
  return nums(`To cover all edges, a method takes both ends of an uncovered edge, over and over. It has done so for ${s(k, 'edge')}. In the same graph somebody finds ${M} edges without a common end. How large is the method’s cover? How large is a smallest cover, at least? How many times too large can the method’s cover be, at most? (Round to 2 decimal places.)`, [['Its cover', 2 * k], ['Smallest, at least', M], ['Times, at most', (2 * k) / M, 0.01]], [`Two vertices for each edge: 2 · ${k} = ${2 * k}.`, `${M} edges without a common end need ${M} different vertices, whatever the cover.`, `${2 * k} / ${M} ≈ ${f2((2 * k) / M)}.`, `The method’s own ${k} edges already give the factor 2. A larger set of such edges gives a better promise.`]); };
const matchings = (V, E) => { const out = []; const go = (i, used, k) => { if (i === E.length) { if (E.every(([a, b]) => used.includes(a) || used.includes(b))) out.push(k); return; } go(i + 1, used, k); const [a, b] = E[i]; if (!used.includes(a) && !used.includes(b)) go(i + 1, [...used, a, b], k + 1); }; go(0, [], 0); return out; };
const minCover = (V, E) => { let best = V.length; for (let m = 0; m < 1 << V.length; m++) { const c = V.filter((_, i) => m >> i & 1); if (c.length < best && E.every(([a, b]) => c.includes(a) || c.includes(b))) best = c.length; } return best; };
const luck = (r) => { const V = names(int(r, 6, 10)), E = connected(r, V, V.length + int(r, 0, 2)), M = matchings(V, E), lo = Math.min(...M), hi = Math.max(...M); if (lo === hi) return null; const best = minCover(V, E);
  return nums('A method covers all edges like this: take any uncovered edge, and put both of its ends into the cover, until nothing is left. With luck, how small does its cover get? With bad luck, how large? And how large is a smallest cover of all?', [['With luck', 2 * lo], ['With bad luck', 2 * hi], ['Smallest of all', best]], [`The chosen edges have no common ends. With luck ${lo} of them are enough, with bad luck there are ${hi}.`, `So its cover has ${2 * lo} to ${2 * hi} vertices.`, `A smallest cover has ${best}, found by trying.`, `Even the worst order stays within the factor 2: ${2 * hi} ≤ 2 · ${best}.`], graph(V, E)); };
const coverProof = (r) => { const k = int(r, 3, 900);
  return proof(PUT, `The method took both ends of an uncovered edge, ${k} times, until every edge was covered. Its cover has at most twice as many vertices as a smallest one.`, [
    ['When an edge has been chosen, all edges at its two ends are covered. So no later choice shares an end with it.', []],
    [`So the ${k} chosen edges have no ends in common, and the method’s cover has ${comma(2 * k)} vertices.`, [0]],
    ['A smallest cover must also contain an end of each chosen edge.', []],
    [`These ends are all different. So a smallest cover has at least ${k} vertices.`, [0, 2]],
    [`${comma(2 * k)} is twice ${k}. So the method’s cover is at most twice as large as a smallest one.`, [1, 3]],
  ], ['Find something that a smallest cover can’t do without.', 'The smallest cover never had to be found.'], { data: { k } }); };
const tightProof = (r) => { const k = int(r, 3, 900);
  return proof(PUT, `The factor 2 can’t be lowered in the analysis: on ${k} edges that touch nowhere, the method does exactly twice as badly as possible.`, [
    ['No edge covers another here, as they have no common ends.', []],
    [`So the method has to choose all ${k} edges, and takes ${comma(2 * k)} vertices.`, [0]],
    [`One end of each edge is enough: that is a cover with ${k} vertices.`, []],
    [`So a smallest cover has at most ${k} vertices, and the method has at least twice as many.`, [1, 2]],
    ['So no smaller factor than 2 is true for this method on all graphs.', [3]],
  ], ['One bad example is enough to show that a factor can’t be improved.', 'Another method might do better. For Vertex Cover, nobody knows one with a fixed factor below 2.'], { data: { k } }); };
const mostEdges = (r) => { const k = int(r, 12, 900), G = sum(range(2, k).map((i) => Math.floor(k / i)));
  return flawed(r, `Always taking the vertex with the most uncovered edges can be much worse than twice the smallest cover. (On the left there are ${k} vertices, on the right many more.)`, [
    [`For each i from 2 to ${k}, put a group of ⌊${k}/i⌋ vertices on the right. Each has i edges, and no two in a group share a neighbour.`],
    [`All edges go to the left side. So the ${k} vertices on the left are a cover.`, `All edges go to the left side. So the right side needs at least one more vertex than the left.`, 'Each edge has one end on the left. So the left side alone covers everything.'],
    [`A left vertex has at most one edge into each group. So at first it has fewer edges than the one vertex with ${k}.`, `A left vertex has edges into all groups. So it has the most edges, and is taken first.`, `There are only ${k - 1} groups. So a left vertex has at most ${k - 1} edges, and one on the right has ${k}.`],
    ['So the method takes the group with the most edges first. After that the same holds for the next group, and so on.'],
    [`So it can take the whole right side, ${comma(G)} vertices. That is ${f2(G / k)} times ${k}, and the factor grows like ln k.`, `So it takes the whole right side, and that has at most 2 · ${k} vertices.`, `The groups have about ${k}/2 + ${k}/3 + ${k}/4 + … vertices, and this sum grows without a limit.`],
  ], ['A vertex with many edges is always in a smallest cover.', 'On the left there are more edges than on the right.'], { data: { k } }); };

// ---------- Tours
const spokes = (r) => { const n = int(r, 4, 60), d = int(r, 5, 40), e = int(r, d + 1, 2 * d);
  return nums(`${n} villages lie ${d} km from the town in the middle. Any two villages are ${e} km apart. The shortest tree joins each village to the town. How long is the walk that goes along each edge of the tree twice? And how long is the tour with the shortcuts, straight from one village to the next?`, [['Walk', 2 * n * d], ['Tour', 2 * d + (n - 1) * e]], [`The tree has ${n} edges of ${d} km: ${n * d} km. The walk is twice as long: ${comma(2 * n * d)} km.`, `The tour goes out and back once, 2 · ${d} km, and has ${n - 1} legs of ${e} km: ${comma(2 * d + (n - 1) * e)} km.`, `Each shortcut replaces ${d} + ${d} km by ${e} km. The triangle rule makes sure that this is never more.`]); };
const mst = (n, D) => { const inn = [0], par = {}, E = []; while (inn.length < n) { let b = null; for (const i of inn) for (let j = 0; j < n; j++) if (!inn.includes(j) && (!b || D[i][j] < b[0])) b = [D[i][j], i, j]; inn.push(b[2]); par[b[2]] = b[1]; E.push([b[1], b[2], b[0]]); } return { par, E, w: sum(E.map((e) => e[2])) }; };
const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
const tourLen = (D, t) => sum(t.map((a, i) => D[a][t[(i + 1) % t.length]]));
const noTriangle = (r) => { const n = 4, w = sample(r, range(1, 9), 5), big = int(r, 5, 40) * 10, D = range(0, 3).map(() => Array(4).fill(0)); shuffle(r, pairs(range(0, 3))).forEach(([a, b], i) => { D[a][b] = D[b][a] = i === 5 ? big : w[i]; }); const T = mst(n, D), order = []; const go = (i) => { order.push(i); range(0, 3).filter((j) => T.par[j] === i).forEach(go); }; go(0); const mine = tourLen(D, order), all = perms([1, 2, 3]).map((p) => tourLen(D, [0, ...p])), best = Math.min(...all); if (mine <= 3 * best) return null; const V = names(4);
  const ws = T.E.map((e) => e[2]); if (new Set(ws).size < 3) return null;
  return nums('These costs don’t obey the triangle rule. A method builds the cheapest tree, visits the vertices from A in the order of the tree (parents first, children by the alphabet, each branch to its end), and returns to A. What does its tour cost, and what does the cheapest tour cost?', [['Its tour', mine], ['Cheapest tour', best]], [`The tree: ${T.E.map(([a, b, c]) => `${V[a]}${V[b]} (${c})`).join(', ')}, in all ${T.w}.`, `Its order is ${order.map((i) => V[i]).join(', ')}, and back to A: ${mine}.`, `The cheapest tour costs ${best}. So the factor here is ${f2(mine / best)}, far more than 2.`, `The proof needs that a shortcut costs no more than the detour. Here one shortcut costs ${big}.`], table(['', ...V], V.map((v, i) => [v, ...D[i]]))); };
const treeBelow = (r) => { const n = int(r, 5, 900);
  return proof(PUT, `The shortest tree that joins ${n} towns is no longer than the shortest tour through them.`, [
    ['Take a shortest tour, and remove one of its legs.', []],
    [`What is left is a path through all ${n} towns.`, [0]],
    ['It joins all towns and has no cycle. So it is a tree.', [1]],
    ['The shortest tree is no longer than this one.', [2]],
    ['The tour is at least as long as what is left of it. So the shortest tree is no longer than the tour.', [0, 3]],
  ], ['How do you get a tree out of a tour?', 'The tree is easy to find. So this gives a lower bound for something that is hard to find.'], { data: { n } }); };
const twiceTree = (r) => { const w = int(r, 20, 4000);
  return proof(PUT, `The shortest tree has the length ${comma(w)}, and the triangle rule holds. Then the method finds a tour of at most ${comma(2 * w)}.`, [
    ['Walk round the tree, down each branch and back again.', []],
    [`Each edge is used twice. So the walk has the length ${comma(2 * w)}.`, [0]],
    ['List the vertices in the order in which the walk first comes to them. That is our tour.', [0]],
    ['Between two neighbours in the list, the walk makes a detour or goes straight. By the triangle rule, the direct way is no longer.', [2]],
    [`So the tour is no longer than the walk, at most ${comma(2 * w)}.`, [1, 3]],
  ], ['First a walk that goes to some places twice, then shortcuts.', `No tour is shorter than ${comma(w)}. So this one is at most twice as long as the shortest.`], { data: { w } }); };
const noFactor = (r) => { const n = int(r, 6, 400), c = int(r, 2, 60), big = c * n + 1;
  return flawed(r, `Without the triangle rule, a quick method that always finds a tour of at most ${c} times the cheapest would lead to P = NP. (Take a graph with ${n} vertices.)`, [
    [`Make each vertex a city. Edges of the graph cost 1, all other pairs cost ${comma(big)}.`],
    [`If the graph has a Hamiltonian cycle, the cheapest tour costs ${n}. So the method finds one for at most ${comma(c * n)}.`, `If the graph has a Hamiltonian cycle, the method finds a tour that costs exactly ${n}.`, `The method only promises at most ${c} times the best.`],
    [`If it has none, each tour uses a pair that costs ${comma(big)}. So each tour costs more than ${comma(c * n)}.`, `If it has none, each tour costs at least ${n + 1}, and nothing more is known.`, `A tour that isn’t made of edges alone must use a pair of the expensive kind.`],
    [`So the result is at most ${comma(c * n)} exactly if there is a Hamiltonian cycle.`],
    ['So the method would decide an NP-complete problem quickly, and P = NP would follow.', 'So it is proved that there is no such method.', 'That would only follow if P and NP were known to be different.'],
  ], ['The costs of a tour may not depend on the graph.', `The method might find a tour that is better than the cheapest.`], { data: { n, c } }); };

// ---------- Christofides
const oddBound = (r) => { const T = int(r, 40, 900), M = int(r, Math.ceil(T / 6), Math.floor(T * 0.62)), low = Math.max(T, 2 * M);
  return nums(`The shortest tree through some towns has the length ${T}. The towns with an odd number of tree edges are paired up as cheaply as possible. That costs ${M}. How long is the tour at most that comes from tree and pairs? And how long is the shortest tour at least?`, [['Tour at most', T + M], ['Shortest at least', low]], [`Each vertex now has an even number of edges. So there is a round trip that uses each edge once: ${T} + ${M} = ${T + M}. Shortcuts only make it shorter.`, `The shortest tour is no shorter than the tree: ${T}. It is also at least twice the pairs: 2 · ${M} = ${2 * M}.`, `The larger bound counts: ${low}. So here the tour is at most ${f2((T + M) / low)} times the best.`, 'Tree at most the best, pairs at most half of it: that always gives the factor 1.5.']); };
const pairUp = (r) => { const n = 5, P = names(5).map(() => [int(r, 0, 12), int(r, 0, 12)]), D = P.map((a) => P.map((b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]))); const flat = pairs(range(0, 4)).map(([a, b]) => D[a][b]); if (flat.includes(0)) return null; const T = mst(n, D), ws = [...flat].sort((a, b) => a - b); const deg = range(0, 4).map((i) => T.E.filter((e) => e[0] === i || e[1] === i).length), odd = range(0, 4).filter((i) => deg[i] % 2), V = names(5);
  // The tree has to be the only cheapest one, so that every way to build it gives the same.
  const alt = pairs(pairs(range(0, 4))).length ? pairs(range(0, 4)).filter(([a, b]) => !T.E.some((e) => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a))) : []; const way = (a, b) => { const up = (x) => { const o = [x]; while (T.par[o.at(-1)] !== undefined) o.push(T.par[o.at(-1)]); return o; }, A = up(a), B = up(b), m = A.find((x) => B.includes(x)), chain = (L) => L.slice(0, L.indexOf(m)).map((x) => D[x][T.par[x]]); return [...chain(A), ...chain(B)]; }; if (alt.some(([a, b]) => Math.max(...way(a, b)) >= D[a][b])) return null; if (ws.length !== 10) return null;
  let M, how; if (odd.length === 2) { M = D[odd[0]][odd[1]]; how = [[odd[0], odd[1]]]; } else { const [a, b, c, d] = odd, W = [[[a, b], [c, d]], [[a, c], [b, d]], [[a, d], [b, c]]].map((x) => [sum(x.map(([p, q]) => D[p][q])), x]).sort((x, y) => x[0] - y[0]); [M, how] = W[0]; }
  if (odd.length === 2 && r() < 0.6) return null;
  return nums('Build the shortest tree through these towns. How many towns have an odd number of tree edges? What does it cost to pair these up as cheaply as possible? And how long are tree and pairs together?', [['Odd towns', odd.length], ['Pairs', M], ['Together', T.w + M]], [`The tree: ${T.E.map(([a, b, c]) => `${V[a]}${V[b]} (${c})`).join(', ')}. Its length is ${T.w}.`, `Tree edges at each town: ${V.map((v, i) => `${v} ${deg[i]}`).join(', ')}. Odd: ${and(odd.map((i) => V[i]))}.`, `Cheapest pairs: ${how.map(([a, b]) => V[a] + V[b]).join(' and ')}, cost ${M}.`, `Together ${T.w} + ${M} = ${T.w + M}. With twice the tree it would be ${2 * T.w}.`], table(['', ...V], V.map((v, i) => [v, ...D[i]]))); };
const halfBest = (r) => { const k = 2 * int(r, 2, 300), C = 2 * int(r, 100, 4000);
  return proof(PUT, `A shortest tour has the length ${comma(C)}, and the triangle rule holds. Then ${k} of the towns can be paired up for at most ${comma(C / 2)}.`, [
    [`Go along the shortest tour, but skip all towns that aren’t among the ${k}.`, []],
    [`By the triangle rule, this shorter round is at most ${comma(C)} long.`, [0]],
    [`It has ${k} legs, an even number. Colour them red and blue in turn.`, [0]],
    [`The red legs pair up all ${k} towns, and so do the blue ones.`, [2]],
    [`Red and blue together cost at most ${comma(C)}. So one of the colours costs at most ${comma(C / 2)}.`, [1, 3]],
  ], ['Where can pairs come from, if all we have is a tour?', 'So tree and pairs cost at most 1 + 1/2 times the shortest tour. That is the factor 1.5 of Christofides.'], { data: { k, C } }); };
const evenOdd = (r) => { const n = int(r, 5, 900);
  return proof(PUT, `In a tree with ${n} vertices, the number of vertices with an odd number of edges is even.`, [
    ['Count the edges at each vertex, and add up these counts.', []],
    [`Each of the ${n - 1} edges is counted twice, once at each end. So the sum is ${comma(2 * (n - 1))}, an even number.`, [0]],
    ['The vertices with an even count add an even number to this.', [0]],
    ['So the odd counts must add up to an even number as well.', [1, 2]],
    ['A sum of odd numbers is only even if there is an even number of them.', [3]],
  ], ['Count something in two ways.', 'So the vertices with an odd count can always be paired up.'], { data: { n } }); };

// ---------- Set cover
const setBound = (r) => { const d = int(r, 3, 12), n = int(r, 3 * d, 40 * d), h = H(d), b = Math.ceil(n / d), g = int(r, b, Math.floor(1.8 * h * b)), a = Math.ceil(g / h - 1e-9);
  return nums(`${n} elements are to be covered by sets, and the largest set has ${d} elements. The greedy method took ${g} sets. That is at most H(${d}) = 1 + 1/2 + … + 1/${d} times the fewest. What is H(${d}), to 2 decimal places? How many sets does each cover need, by this rule? And how many simply because no set has more than ${d} elements?`, [[`H(${d})`, h, 0.01], ['Sets, by the rule', a], ['Sets, by their size', b]], [`H(${d}) ≈ ${f2(h)}.`, `${g} / ${f2(h)} ≈ ${f2(g / h)}. So at least ${a} sets.`, `${n} / ${d} ≈ ${f2(n / d)}. So at least ${b} sets.`, 'Both are lower bounds for the unknown best. One may use the larger one.']); };
const greedySets = (n, F) => { let U = range(1, n); const out = [], pay = {}; while (U.length) { let b = -1, c = 0; F.forEach((x, i) => { const k = x.filter((e) => U.includes(e)).length; if (k > c) { c = k; b = i; } }); out.push([b, c]); F[b].filter((e) => U.includes(e)).forEach((e) => { pay[e] = 1 / c; }); U = U.filter((e) => !F[b].includes(e)); } return { out, pay }; };
const charges = (r) => { const n = int(r, 8, 10), F = range(1, 5).map(() => sample(r, range(1, n), int(r, 2, 6)).sort((a, b) => a - b)); if (new Set(F.flat()).size < n || new Set(F.map(String)).size < 5) return null; const { out, pay } = greedySets(n, F); if (out.length < 3) return null; const j = int(r, 0, 4), e = pick(r, range(1, n).filter((x) => pay[x] < 1)); if (!e) return null; const total = sum(F[j].map((x) => pay[x]));
  return nums(`The greedy method takes the set with the most new elements, and of equally good ones the first. Each set costs 1, and its new elements share this cost. How many sets does it take? What does element ${e} pay? And what do all elements of set ${j + 1} pay together? (Round to 2 decimal places.)`, [['Sets taken', out.length], [`Element ${e} pays`, pay[e], 0.01], [`Set ${j + 1} pays in all`, total, 0.01]], [`It takes sets ${and(out.map((x) => x[0] + 1))}, with ${and(out.map((x) => x[1]))} new elements.`, `Element ${e} came with ${Math.round(1 / pay[e])} new ones, so it pays 1/${Math.round(1 / pay[e])}.`, `Set ${j + 1}: ${F[j].map((x) => `1/${Math.round(1 / pay[x])}`).join(' + ')} ≈ ${f2(total)}.`, `No set pays more than H(${F[j].length}) ≈ ${f2(H(F[j].length))}, if it has ${F[j].length} elements. This gives the factor.`], table(['Set', 'Elements'], F.map((x, i) => [i + 1, x.join(', ')]))); };
const trap = (r) => { const k = int(r, 3, 12), p = int(r, 2, 400), row = 2 ** k - 1;
  return nums(`${p} separate boards each have 2 rows of ${comma(row)} squares. Each row is a set. So are the blocks across both rows, side by side: ${range(0, 1).map((i) => comma(2 ** (k - 1 - i))).join(', ')}, … and at last 1 column wide. The greedy method always takes the set with the most new squares. How many sets does it take in all? How many would be enough?`, [['Greedy method', p * k], ['Enough', 2 * p]], [`The widest block has 2 · ${comma(2 ** (k - 1))} = ${comma(2 ** k)} squares, one more than a row.`, `After that each row has ${comma(2 ** (k - 1) - 1)} left, and the next block has ${comma(2 ** (k - 1))}. It always wins by one.`, `So it takes all ${k} blocks on each board: ${p} · ${k} = ${comma(p * k)}. The 2 rows of each board are enough: ${2 * p}.`, 'k grows like lg n. So the greedy method has no fixed factor.']); };
const setPays = (r) => { const d = int(r, 3, 60), n = int(r, 2 * d, 20 * d);
  return proof(PUT, `The greedy method covers ${comma(n)} elements. Each set taken costs 1, shared by its new elements. The ${d} elements of any given set S pay together at most 1/${d} + 1/${d - 1} + … + 1/2 + 1.`, [
    ['List the elements of S in the order in which they get covered.', []],
    [`Just before the k-th of them is covered, at least ${d + 1} − k elements of S are still uncovered.`, [0]],
    [`So S itself would have brought at least ${d + 1} − k new elements at that moment.`, [1]],
    [`The greedy method took the best set. So the set taken brought at least ${d + 1} − k as well, and the k-th element pays at most 1/(${d + 1} − k).`, [2]],
    [`Add this up for k from 1 to ${d}.`, [3]],
  ], ['What else could the method have taken at that moment?', 'S needn’t be a set that the method takes. That is why this works for the sets of the best cover.'], { data: { d, n } }); };
const allPay = (r) => { const d = int(r, 3, 30), b = int(r, 2, 90), h = f2(H(d));
  return proof(PUT, `The best cover has ${b} sets, each with at most ${d} elements. Shared costs show that the elements of one set pay at most H(${d}) ≈ ${h} together. So the greedy method takes at most ${b} · ${h} sets.`, [
    ['Each set that the method takes costs 1, and its new elements share this. So the number of sets is what all elements pay together.', []],
    [`Each element lies in at least one of the ${b} sets of the best cover.`, []],
    ['So all elements together pay at most as much as these sets pay, one after another.', [1]],
    [`Each of them pays at most ${h}. That is at most ${b} · ${h}.`, [2]],
    [`So the method takes at most ${b} · ${h} sets.`, [0, 3]],
  ], ['The cost is counted once over the method’s own sets, and once over those of the best cover.', 'This is called charging: spread the cost over the elements, and collect it again in another way.'], { data: { d, b } }); };

// ---------- Coins
const coinMix = (r) => { const a = int(r, 0, 20), b = int(r, 1, 40), c = int(r, 1, 60), E = a / 2 + (3 * b) / 4 + (7 * c) / 8;
  return nums(`A formula has ${a ? `${s(a, 'bracket')} with one entry, ` : ''}${b} with two and ${c} with three, always of different variables. Each variable is set by a fair coin. How many brackets are true on average? And how many can be made true at least, by some choice?`, [['On average', E], ['Some choice, at least', Math.ceil(E)]], [`A bracket with k entries is false only if all k are false: with probability $1/2^k$.`, `So ${a ? `${a} · 1/2 + ` : ''}${b} · 3/4 + ${c} · 7/8 = ${E}.`, `Not all choices can lie below the average. So one gives at least ${Math.ceil(E)}.`, 'The brackets share variables, but averages can be added all the same.']); };
const L3 = ([v, ok]) => `${ok ? '' : '¬'}${v}`;
const steer = (r) => { const V = ['a', 'b', 'c', 'd'], F = range(1, 4).map(() => sample(r, V, 3).sort().map((v) => [v, r() < 0.5])); const E = (set) => sum(F.map((c) => (c.some(([v, ok]) => set[v] === ok) ? 1 : 1 - 0.5 ** c.filter(([v]) => set[v] === undefined).length))); const set = {}, log = []; for (const v of V) { const t = E({ ...set, [v]: true }), f = E({ ...set, [v]: false }); set[v] = t >= f; log.push(`${v}: T gives ${round(t, 3)}, F gives ${round(f, 3)}. Take ${set[v] ? 'T' : 'F'}.`); }
  if (new Set(Object.values(set)).size < 2) return null;
  return word(`${F.map((c) => `(${c.map(L3).join(' ∨ ')})`).join(' ∧ ')}. Set a, b, c, d in this order. Each time take the value with the larger average number of true brackets, if the rest were set by coins. If both are equal, take T. Which values come out?`, V.map((v) => (set[v] ? 'T' : 'F')).join(''), 'four letters, like TFFT', [`At first the average is 4 · 7/8 = 3.5.`, ...log, 'The average never goes down. So at the end at least 3.5, that is all 4, are true, without any luck.']); };
const fewBrackets = (r) => { const k = int(r, 3, 12), m = int(r, Math.max(2, 2 ** (k - 1)), 2 ** k - 1);
  return proof(PUT, `A formula has ${comma(m)} brackets, each with ${k} entries of different variables. Then some choice of values makes all of them true.`, [
    [`Set each variable by a fair coin. A bracket is false only if all ${k} entries are false, with probability 1/${comma(2 ** k)}.`, []],
    [`So on average ${comma(m)}/${comma(2 ** k)} brackets are false, and that is less than 1.`, [0]],
    ['The number of false brackets is a whole number. If it were at least 1 for every choice, the average would be at least 1 as well.', []],
    ['So for some choice no bracket is false.', [1, 2]],
  ], ['How many false brackets are there on average?', 'So such a formula is never a hard case. Hard ones need many brackets for each variable.'], { data: { k, m } }); };
const oneOfTwo = (r) => { const n = int(r, 4, 900), m = int(r, 10, 4000), a = Math.floor((7 * m) / 8);
  return proof(PUT, `With coins, ${comma(m)} brackets of three are true 7/8 of the time on average. The coins can be replaced: ${n} variables can be set one by one, so that at least ${comma(a)} brackets are true.`, [
    [`At first the average is 7/8 of ${comma(m)}, and that is at least ${comma(a)}.`, []],
    ['The average is half the average with x true, plus half the average with x false. Here x is the next variable.', []],
    ['So one of the two is at least as large as the average before. Set x like that.', [1]],
    ['So the average never goes down, from one variable to the next.', [2]],
    [`When all are set, the average is simply the number of true brackets. So this is at least ${comma(a)}.`, [0, 3]],
  ], ['What does one coin do to the average?', 'This is called the method of conditional expectations: it turns a good average into a sure result.'], { data: { n, m } }); };
const coinFlaw = (r) => { const m = 8 * int(r, 3, 900), e = (7 * m) / 8;
  return flawed(r, `A formula has ${comma(m)} brackets, each with three different variables. Coins give at least 7/8 of the best possible number of true brackets, on average.`, [
    ['A bracket is false only if all three entries are false. That has the probability 1/8.', 'A bracket is true if at least one entry is true. That has the probability 3 · 1/2.', 'Such probabilities can’t simply be added: more than one entry may be true.'],
    ['So each bracket is true with probability 7/8.'],
    [`So on average ${comma(e)} brackets are true. It doesn’t matter that brackets share variables.`, `As the brackets don’t depend on each other, always ${comma(e)} of them are true.`, 'It is an average. A single run may give more or fewer.'],
    [`The best possible number is at most ${comma(m)}. So the average is at least 7/8 of it.`, `The best possible number is ${comma(m)}. So the factor is exactly 7/8.`, 'It may be impossible to make all brackets true at once. Then the best number is smaller.'],
    ['If we repeat it and keep the best run, we soon reach at least the average.'],
  ], ['Averages can only be added for events that don’t depend on each other.', 'Coins can only be used if the formula is read first.'], { data: { m } }); };

// ---------- Trimming
const trimOne = (L, d) => { const out = [L[0]]; for (const y of L.slice(1)) if (y > out.at(-1) * (1 + d) + 1e-9) out.push(y); return out; };
const trim = (r) => { const d = pick(r, [0.1, 0.2, 0.25, 0.5]), L = sample(r, range(10, 99), int(r, 8, 10)).sort((a, b) => a - b), out = trimOne(L, d); if (out.length < 3 || out.length > L.length - 2) return null; const drop = L.filter((x) => !out.includes(x));
  return text(`Trim this list with δ = ${d}: keep the first number, and then each number that is more than ${1 + d} times the last one kept. ${L.join(', ')}. Which numbers are kept?`, out, 'in order, like 10 14 20', [`${out[0]} is kept. After it, the next kept number has to be above a limit: ${out.slice(0, -1).map((x, i) => `${x} · ${1 + d} = ${round(x * (1 + d), 2)}, so ${out[i + 1]}`).join('; ')}.`, `Dropped are ${and(drop)}.`, `Each dropped number has a kept one below it that is at most ${round(d * 100, 0)}% smaller, counted from the kept one.`, 'So the list gets short, and each sum still has a stand-in.']); };
const trimCost = (r) => { const d = pick(r, [0.01, 0.02, 0.05, 0.1, 0.2]), t = int(r, 20, 900) * 10, n = int(r, 3, 20), len = Math.floor(Math.log(t) / Math.log(1 + d)) + 1, loss = (1 + d) ** n; if (Math.abs(Math.log(t) / Math.log(1 + d) - Math.round(Math.log(t) / Math.log(1 + d))) < 1e-6) return null;
  return nums(`In a trimmed list each positive number is more than ${1 + d} times the one before. All lie from 1 to ${comma(t)}. How many can there be at most? And after ${n} rounds of trimming, a sum y still has a stand-in of at least y / f. How large can f get? (Round f to 3 decimal places.)`, [['Numbers at most', len], ['f', loss, 0.001]], [`k numbers need ${1 + d} to the power k − 1 below ${comma(t)}. So k − 1 is below ln ${comma(t)} / ln ${1 + d} ≈ ${f2(Math.log(t) / Math.log(1 + d))}.`, `That gives at most ${len} numbers.`, `Each round can lose a factor ${1 + d}: after ${n} rounds $${1 + d}^{${n}}$ ≈ ${round(loss, 3)}.`, 'A larger δ makes the lists shorter and the result worse. Without trimming the list could double in each round.']); };
const careless = (r) => { const n = int(r, 30, 400), e = pick(r, [0.05, 0.1, 0.2]), g = (1 + e) ** n;
  return flawed(r, `Subset Sum with ${n} numbers is to be solved up to ${round(e * 100, 0)}%. Trimming with δ = ${e} isn’t good enough. One needs about δ = ${e} / ${2 * n}.`, [
    [`In one round of trimming, a sum can be replaced by one that is smaller by a factor of up to 1 + δ.`],
    [`This happens in each of the ${n} rounds. So the factors multiply, up to $(1 + δ)^{${n}}$.`.replace('(1 + δ)', '(1+\\delta)'), `This happens in each round, but a sum is only ever trimmed once. So the factor stays 1 + δ.`, 'A stand-in can be replaced by another stand-in in the next round, again and again.'],
    [`With δ = ${e} this can ${g > 1e5 ? 'grow to more than 100,000' : `get as large as ${g > 100 ? comma(g) : f2(g)}`}. So the guarantee is worthless.`, `With δ = ${e} this is at most 1 + ${n} · ${e} = ${round(1 + n * e, 2)}. So the guarantee is still of some use.`, 'Factors are multiplied, not added. That gives much more.'],
    [`With δ = ${e} / ${2 * n} the factor is at most $e^{${e}/2}$, and that is below 1 + ${e}.`],
    [`The lists get about ${2 * n} times as long by this. That is still polynomial.`, 'The lists get twice as long with each number then. That is exponential.', `Their length is about ln t / δ. With δ divided by ${2 * n} it grows by this factor only.`],
  ], ['Trimming can also make a sum larger.', 'A shorter list always gives a better result.'], { data: { n, e } }); };
const standIn = (r) => { const i = int(r, 2, 90), d = pick(r, [0.01, 0.02, 0.05, 0.1]);
  return proof(PUT, `Trimming with δ = ${d}. Suppose that after ${i - 1} rounds each possible sum y has a stand-in z in the list, with z ≤ y ≤ $${1 + d}^{${i - 1}}$ · z. Then the same holds after round ${i}, with the power ${i}.`, [
    [`Let y be a sum of some of the first ${i} numbers. Let x be number ${i}.`, []],
    [`If x is not in it, y has a stand-in z from the round before. If x is in it, take the stand-in of y − x and add x. In both cases y is at most $${1 + d}^{${i - 1}}$ times as large.`, [0]],
    [`So before the trimming in round ${i}, the list has a number z like that.`, [1]],
    [`Trimming keeps z, or a smaller number z′ with z ≤ ${1 + d} · z′.`, [2]],
    [`So y ≤ $${1 + d}^{${i - 1}}$ · ${1 + d} · z′. The power has grown by one, to ${i}.`, [3]],
  ], ['Two things happen in a round: merging and trimming. What does each do to a stand-in?', 'So the error of all rounds is under control, though the list has forgotten most sums.'], { data: { i, d } }); };
const scaling = (r) => { const n = 5 * int(r, 2, 80), K = int(r, 2, 90), v = n * K * pick(r, [5, 10, 20]), e = (n * K) / v;
  return proof(PUT, `A knapsack problem has ${n} things, and the largest value is ${comma(v)}, for a thing that fits. Divide all values by ${K} and round down. An exact solution of the rounded problem loses at most ${round(e * 100, 0)}% of the best value.`, [
    [`Rounding down loses less than 1 for each thing, that is less than ${K} in the old values.`, []],
    [`So the best choice loses less than ${n} · ${K} = ${comma(n * K)} by the rounding.`, [0]],
    ['The exact solution of the rounded problem is at least as good there as this choice. In the old values it is worth no less than its rounded value says.', []],
    [`So in the old values it is less than ${comma(n * K)} below the best.`, [1, 2]],
    [`The best is worth at least ${comma(v)}. So this is at most ${round(e * 100, 0)}% of it.`, [3]],
  ], ['How much can be lost with each thing?', 'The rounded values are small, so the table is small as well. It is the same bargain as trimming: forget small differences.'], { data: { n, K, v } }); };

// ---------- The landscape
const schemes = (r) => { const a = int(r, 2, 6), b = int(r, 2, 6), c = int(r, 2, 9), up = (e) => `$(1/\\varepsilon)^{${e}}$`;
  return mark(r, `A method finds an answer within a factor 1 + ε, for each ε that you choose. n is the length of the input. Tap the running times that are polynomial in n and in 1/ε.`, [
    [`$n^{${a}}$ · ${up(b)}`, true, 'Both powers are fixed.'], [`$(n/\\varepsilon)^{${b}}$`, true, 'That is a fixed power of n and of 1/ε.'], [`$n^{${a}}$ + ${up(c)}`, true, 'A sum of two fixed powers.'], [`${c}n · lg n · ${up(a)}`, true, 'lg n is less than n, and the power of 1/ε is fixed.'],
    [`$n^{${c}/\\varepsilon}$`, false, 'For a fixed ε it is a polynomial in n, but 1/ε stands in the exponent.'], [`$2^{${b}/\\varepsilon}$ · $n^{${a}}$`, false, 'It is exponential in 1/ε.'], [`$n^{${a}}$ · $n^{1/\\varepsilon}$`, false, 'With a smaller ε the power of n itself grows.'], [`$(1/\\varepsilon)^n$ · ${c}`, false, 'Here n stands in the exponent. It isn’t even polynomial for fixed ε.'],
  ], 'If the time is polynomial in both, it is a fully polynomial approximation scheme. One digit more in the accuracy then costs a fixed factor.'); };
const landscape = (r) => { const n = int(r, 2, 90) * 1000;
  return mark(r, `Suppose P and NP are different. A firm has hard problems of size ${comma(n)}, and wants quick methods with a promise. Tap what is true.`, [
    ['For tours with the triangle rule there is a method with the factor 1.5.', true, 'Christofides: the shortest tree, and pairs for the odd vertices.'], ['For Vertex Cover, both ends of uncovered edges give the factor 2.', true, 'The chosen edges are a lower bound for each cover.'], ['For Subset Sum one can come as close to the best as one likes.', true, 'Trimming gives 1 + ε in time polynomial in n and 1/ε.'], ['For Set Cover the factor of the greedy method grows with the size of the sets.', true, 'It is about ln of the largest set, and essentially nothing better is possible.'], ['With brackets of three, coins reach 7/8 on average, and no quick method can promise clearly more.', true, 'Håstad proved this, if P and NP are different.'],
    ['Without the triangle rule, tours can be found within a fixed large factor.', false, 'Any such factor would decide whether there is a Hamiltonian cycle.'], ['Always going to the nearest town gives a tour within a fixed factor.', false, 'The factor grows with the number of towns, like its logarithm.'], ['A method with the factor 2 for covers also gives the factor 2 for the vertices left over.', false, 'It may take all vertices, and then nothing is left over.'], ['If one NP-complete problem has a method with the factor 2, all have one.', false, 'A translation keeps yes and no, but it needn’t keep factors.'], ['On one-way roads the method with the tree still has the factor 2.', false, 'It uses that both directions are equally long.'],
  ], null); };
const lpCover = (r) => { const z = int(r, 20, 1800) / 2;
  return proof(PUT, `For a graph, give each vertex a number from 0 to 1, so that the two ends of each edge add up to at least 1. The smallest possible sum is ${comma(z)}. Then there is a cover with at most ${comma(2 * z)} vertices, and that is at most twice a smallest one.`, [
    ['At each edge, one of the two ends has a number of at least 1/2.', []],
    ['So the vertices with at least 1/2 are a cover. Take these.', [0]],
    [`Each of them has at least 1/2 of the sum ${comma(z)}. So there are at most ${comma(2 * z)}.`, [1]],
    [`Write 1 for the vertices of a smallest cover and 0 for the others. That is allowed as well, so it has at least ${comma(z)} vertices.`, []],
    [`So the cover we took, with at most 2 · ${comma(z)}, is at most twice as large as a smallest one.`, [2, 3]],
  ], ['Broken numbers are easy to find: that is a linear programme. How do you round them?', 'Again there is a lower bound that is easy to compute, here the best sum of broken numbers.'], { data: { z } }); };
const leftOver = (r) => { const k = int(r, 3, 900), n = 2 * k;
  return proof(PUT, `A method with the factor 2 for the smallest cover needn’t be of any use for the largest set of vertices without an edge between them. ${k} separate edges show this.`, [
    [`One end of each edge covers all. So a smallest cover has ${k} vertices.`, []],
    [`The method may take all ${comma(n)} vertices: that is twice ${k}, so it keeps its promise.`, [0]],
    ['Then no vertex is left over, and the set without edges is empty.', [1]],
    [`But the largest such set has ${k} vertices, one end of each edge.`, []],
    ['So no factor at all holds for what is left over.', [2, 3]],
  ], ['For exact answers, cover and rest are the same problem. For factors they aren’t.', 'So a translation that proves hardness needn’t carry an approximation with it.'], { data: { k } }); };

export default [34, 'Approximation',
  S('promised-factor', 'Read what a factor promises', 34.1, [1300, 80, promise], [1400, 80, sandwich], [1550, 90, factorFacts]),
  S('both-ends', 'Cover edges within a factor 2', 34.2, [1450, 90, pickedEdges], [1650, 130, thin(luck, { '4 6 3': 0.65 })], [1750, 120, oneOf(coverProof, tightProof)], [1950, 150, mostEdges]),
  S('tree-to-tour', 'Turn a tree into a tour', 34.3, [1400, 80, spokes], [1650, 140, noTriangle], [1750, 120, oneOf(treeBelow, twiceTree)], [1950, 140, noFactor]),
  S('odd-towns', 'Pair up the odd towns', 34.4, [1500, 90, oddBound], [1700, 170, pairUp], [1850, 130, oneOf(halfBest, evenOdd)]),
  S('shared-costs', 'Share out what a set costs', 34.5, [1450, 100, setBound], [1650, 100, trap], [1750, 160, charges], [1950, 140, oneOf(setPays, allPay)]),
  S('fair-coins', 'Turn luck into a guarantee', 34.6, [1400, 90, coinMix], [1700, 160, steer], [1800, 120, oneOf(fewBrackets, oneOfTwo)], [1850, 130, coinFlaw]),
  S('trim-the-list', 'Forget small differences', 34.7, [1400, 90, trim], [1650, 120, trimCost], [1850, 140, careless], [2000, 150, oneOf(standIn, scaling)]),
  S('how-close', 'Know how close one can get', 34.8, [1550, 90, schemes], [1700, 110, landscape], [1850, 130, oneOf(lpCover, leftOver)]),
];
